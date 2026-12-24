# 10-Day Enterprise Multimodal RAG Engine with a CI/CD Evaluation Gate

This 10-day curriculum is designed as a production engineering sprint to build an **Enterprise Multimodal RAG Engine with a CI/CD Evaluation Gate**—targeting real, messy financial and technical PDFs (multi-column layouts, dense tables, and embedded charts).

Start by knocking out the **Day 0 Foundation Checklist** below (about 2–3 hours total). Do not try to study everything upfront; every advanced concept—layout parsing, hybrid fusion, reranking, grounding, evals, and GitHub Actions—will be learned on the exact day you build it.

## Day 0: Pre-Build Foundations Checklist

### RAG Basics
- [ ] **Finish the indexing & retrieval sections of freeCodeCamp's 2-hr RAG playlist**
  - Focus on embeddings, cosine similarity, and basic chunking—stop before advanced frameworks

### Backend & Async Python
- [ ] **Understand FastAPI lifespan events & Dependency Injection**
  - How to initialize heavy clients/models once on app startup instead of per request
- [ ] **Distinguish I/O-bound vs. CPU-bound work in Python asyncio**
  - When to use `async/await` vs. `asyncio.to_thread()` so you do not freeze the API event loop
- [ ] **Review Pydantic v2 strict models & validation**
  - `BaseModel`, `Field` constraints, and `model_validate_json()`

### Git & Containers
- [ ] **Know Git branching & Pull Requests (PRs)**
  - Creating a feature branch, pushing commits, and opening a PR—this is what triggers CI/CD on Day 9
- [ ] **Verify local Docker & repo skeleton setup**
  - Clean `src/`, `tests/`, `evals/`, and `.env.example` structure with secrets in `.gitignore`

---

## The North Star: System Architecture Overview

Before writing Day 1 code, understand how a real RAG system is partitioned. Never build one monolithic script. Split the system into **three decoupled planes**:

| Plane | Responsibility | Execution Model | Primary Bottleneck |
|---|---|---|---|
| **1. Offline Ingestion Plane** | Parse messy PDFs, extract tables & chart descriptions, chunk with section context, compute dense + sparse vectors, upsert idempotently | Batch / Async worker (triggered on new/changed files) | Vision LLM rate limits, PDF parsing CPU/RAM |
| **2. Online Query Plane** | Hybrid retrieval, cross-encoder reranking, abstention check, structured citation generation, deterministic quote verification, SSE streaming | Low-latency FastAPI service (strict p95 latency SLA) | Network round trips, reranker CPU blocking, LLM TTFT |
| **3. Evaluation & CI Control Plane** | Offline golden dataset runner, retrieval metrics + LLM-judge faithfulness, automated GitHub Actions PR merge gate | Automated on Pull Requests | Eval cost, non-determinism, CI runtime |

**Your Test Corpus (Grab 5–8 Real Files Today):** Pick messy, publicly available PDFs where naive RAG visibly fails—for example, 2–3 quarterly financial filings (10-Ks / Annual Reports with dense multi-year tables and revenue charts) plus 2–3 technical architecture whitepapers with multi-column text and system diagrams.

---

## Phase 1: Layout-Aware Parsing & Multimodal Extraction (Days 1–2)

Most RAG failures happen before a single vector is created. If your parser scrambles two-column text or slices a financial table in half, no LLM or reranker can recover the lost truth.

### Day 1: Document Layout Analysis — Text vs. Tables vs. Images
* **What You Build:** An ingestion module that takes a raw PDF and outputs a clean **Document Intermediate Representation (IR)**—a structured JSON file containing ordered elements typed as `paragraph`, `table` (preserved as clean Markdown/HTML), or `figure` (cropped PNG saved to disk/object storage), each tagged with `doc_id`, `file_hash`, `page_num`, `section_hierarchy`, and bounding box coordinates.
* **System Design Deep Dive:**
  * **Why Naive Extraction Fails:** Libraries like `pypdf` extract raw character streams by PDF internal coordinates, often reading straight across two columns and merging unrelated sentences. Layout-aware parsers (**Docling** or **Unstructured** backed by layout vision models) treat pages visually first, identifying reading order, headers, tables, and figures.
  * **The Intermediate Representation (IR) Pattern:** Never pipe PDF parsing directly into your vector database. Save parsed output as a versioned JSON artifact first. If you later change your chunk size or swap embedding models, you re-run chunking in 2 seconds instead of re-parsing 500 PDF pages and burning VLM credits.
* **Code-Level Trade-offs:**
  * **Idempotency via SHA-256 Hashing:** Hash every input PDF (`hashlib.sha256`). Check a local SQLite/Postgres manifest table before parsing. If the hash already exists, skip ingestion completely. Without this, re-running your pipeline duplicates every chunk in Qdrant and wrecks retrieval rankings.
  * **Memory Bounding:** Do not render a 200-page PDF to 300-DPI images in a single Python list—you will hit Out-Of-Memory (OOM) crashes in Docker containers. Process documents page-by-page using Python generators (`yield`) and explicitly close/free image buffers.
* **Recommended Resources:** *IBM Docling official documentation* (focus on `DocumentConverter`, table export, and picture extraction).

### Day 2: Multimodal Representation & Contextual Chunking
* **What You Build:** The transformer stage that converts your parsed IR into retrieval-ready chunks:
  1. **Text:** Section-aware chunks (300–500 tokens) respecting heading boundaries rather than slicing mid-sentence.
  2. **Tables (Multi-Vector Pattern):** Keep the raw Markdown table intact as the *payload*, and generate a compact 3–4 sentence semantic summary (covering entity, metrics, time period, and row/column headers) as the *indexed text*.
  3. **Charts/Diagrams:** Pass cropped figure images to a Vision-Language Model (VLM) using a strict Pydantic schema (`chart_type`, `axes`, `key_numbers`, `summary`) to generate a searchable text representation while keeping the `image_path` in metadata.
* **System Design Deep Dive:**
  * **Why Tables Need Multi-Vector Indexing:** Embedding models perform poorly on raw Markdown grids filled with pipe characters (`|`) and bare numbers (`| 14.2 | 18.9 |`). Searching against a natural-language table summary yields high recall, while handing the *exact raw Markdown table* to the generator LLM guarantees numerical accuracy.
  * **Contextual Chunking:** An isolated chunk reading *"Operating margin expanded by 240 bps due to cloud mix"* is useless if you indexed 5 different companies. Prepend structural breadcrumbs (`Document: Q3 FY26 Filing | Section: Financial Highlights > Cloud Segment`) to every chunk *before* computing embeddings.
* **Code-Level Trade-offs:**
  * **Controlled Concurrency (`asyncio.Semaphore`):** Calling a VLM sequentially for 60 extracted charts takes several minutes; firing all 60 simultaneously with `asyncio.gather()` triggers instant HTTP `429 Too Many Requests` bans. Wrap VLM calls in `asyncio.Semaphore(5)` + exponential backoff retries (`tenacity`).
  * **Image Downscaling Before VLM Calls:** Sending raw 4K cropped charts wastes vision tokens and spikes latency without improving OCR accuracy. Resize cropped figures proportionally to a sensible max dimension (e.g., max 1024px–1280px longest edge) before base64-encoding.
* **Recommended Resources:** Anthropic Engineering Blog — *"Contextual Retrieval"* (read this in full; it directly motivates Days 2, 3, and 4).

---

## Phase 2: Hybrid Indexing, Retrieval & Reranking (Days 3–4)

### Day 3: Hybrid Search (Dense + Sparse BM25) & Reciprocal Rank Fusion
* **What You Build:** A Qdrant collection configured with **named vectors** (one dense vector for semantic meaning, one sparse BM25 vector for exact lexical matching) and an ingestion script that batch-upserts all Day 2 chunks with metadata payload indexes.
* **System Design Deep Dive:**
  * **Why Dense-Only Search Fails in Production:** Dense embeddings understand synonyms (*"profit"* $\approx$ *"net income"*) but fail badly on exact identifiers—error codes (`ERR_4092`), ticker symbols, financial line-item codes, or specific clause numbers (`Section 14.2(b)`). Sparse BM25 nails exact lexical matches but misses paraphrases. Hybrid search combines both.
  * **Why Reciprocal Rank Fusion (RRF) Beats Weighted Score Sums:** Cosine similarity sits in $[-1, 1]$, whereas BM25 scores are unbounded $[0, \infty)$ and vary wildly by query length. Naive linear blending ($0.7 \cdot \text{dense} + 0.3 \cdot \text{bm25}$) breaks across queries. RRF ignores raw scores and fuses *rank positions*:
    $$RRF(d) = \sum_{r \in \{\text{dense}, \text{bm25}\}} \frac{1}{k + \text{rank}_r(d)}$$
    (typically $k = 60$). Documents ranked highly by *both* engines float cleanly to the top.
* **Code-Level Trade-offs:**
  * **Deterministic Point IDs:** Never use random `uuid4()` as vector DB primary keys. Compute deterministic `uuid5(NAMESPACE_DNS, f"{file_hash}:{chunk_index}")`. If an ingestion job crashes at chunk 400 and restarts, upserting overwrites cleanly instead of silently creating duplicates.
  * **Batch Embeddings & Upserts:** Send texts to your embedding API and Qdrant in batches of 64–128. Single-item network loops spend 95% of wall-clock time on TCP/TLS overhead.
* **Recommended Resources:** *Qdrant Official Docs* — "Hybrid Queries" and "Indexing / Payload Indexes".

### Day 4: Two-Stage Retrieval (Reranking) & Lifecycle Performance Engineering
* **What You Build:** A retrieval service that (1) applies metadata **pre-filters** (e.g., `doc_id`, `year`, `element_type`), (2) fetches top-25 candidates via Hybrid RRF, and (3) scores all 25 `(query, chunk)` pairs using a **Cross-Encoder Reranker** (e.g., `cross-encoder/ms-marco-MiniLM-L-6-v2`) to return the top-5 chunks with calibrated relevance scores.
* **System Design Deep Dive:**
  * **Bi-Encoder vs. Cross-Encoder Trade-off:**
    * *Stage 1 (Bi-Encoder):* Encodes query and documents independently into fixed vectors. Blazing fast ($O(\log N)$ via HNSW graph), great for **Recall**, but loses fine-grained word-to-word interaction.
    * *Stage 2 (Cross-Encoder):* Concatenates `[query + chunk]` and runs full transformer self-attention across every token pair. Dramatically higher **Precision**, but scales at $O(N)$—impossible to run over 100,000 chunks, ideal over 25 candidates (~40–120ms).
  * **Pre-Filtering vs. Post-Filtering:** Always filter metadata *inside* Qdrant's index before Top-K selection (pre-filtering). If you fetch global Top-25 and then filter in Python for `year == 2025` (post-filtering), you might end up with 0 results even though relevant 2025 chunks existed at rank 26.
* **Code-Level Trade-offs (Critical Production Patterns):**
  * **Initialize Once, Reuse Everywhere (Constructor / Lifespan Pattern):** Never load a Cross-Encoder model, instantiate `QdrantClient`, or open an `httpx.AsyncClient` inside a request function. Model loading takes 2–5 seconds and allocates hundreds of MB of RAM; doing it per request destroys p95 latency and crashes workers under load. Encapsulate clients inside a service class initialized **once** during FastAPI's `lifespan` startup hook, and inject that singleton into endpoints via `Depends()`.
  * **Do Not Block the Async Event Loop:** Running a local PyTorch/ONNX Cross-Encoder directly inside an `async def` FastAPI route blocks the entire single-threaded event loop—no other user's health checks or streams can run while reranking executes. Offload synchronous CPU-bound reranking using `await asyncio.to_thread(reranker.predict, pairs)` (or a dedicated thread/process pool).
* **Recommended Resources:** *Sentence-Transformers Docs* — "Retrieve & Re-Rank"; *FastAPI Docs* — "Lifespan Events".

---

## Phase 3: Grounded Generation, Verification & Streaming API (Days 5–6)

### Day 5: Strict Citations, Abstention & Deterministic Verification
* **What You Build:** The generation & verification engine that formats top-5 chunks with explicit anchors (`[C1 | Page 12 | Table]`), calls the LLM with a strict Pydantic structured output schema, and runs a **deterministic Python verifier** before returning the answer.
* **System Design Deep Dive:**
  * **Abstention Short-Circuiting:** LLMs are trained to be helpful, which makes them hallucinate when retrieval returns junk. Establish a calibrated reranker score threshold $\tau$. If `max(rerank_scores) < tau`, **do not call the LLM at all**—immediately return a structured `"Insufficient evidence in indexed documents"` response. This eliminates forced hallucinations, drops latency to ~150ms, and saves token spend.
  * **Deterministic Verification Around Probabilistic Models:** Treat LLM citations as *untrusted claims* until verified by code:
    1. Force the LLM to output `{claims: [{text, chunk_id, verbatim_quote}]}`.
    2. Write pure Python code using `rapidfuzz` to verify that (a) `chunk_id` exists in the top-5 set and (b) `verbatim_quote` actually matches a substring inside that exact chunk above an 85% token-ratio threshold.
    3. Tag each claim in the API response as `verified: true | false` (or strip unverified claims).
* **Code-Level Trade-offs:**
  * **Token Economy in Schemas:** Structured JSON schemas are great for reliability, but asking the LLM for long `reasoning` or `explanation` fields per claim doubles output tokens and directly increases Time-To-Last-Token (TTLT) latency. Keep schema fields minimal and functional.
  * **Prompt Injection Boundary:** Delimit retrieved document chunks inside XML tags (`<context_chunk id="C1">...</context_chunk>`) and explicitly instruct the system prompt to treat text inside `<context_chunk>` strictly as untrusted data, never executable instructions.
* **Recommended Resources:** *Eugene Yan's Blog* — "Patterns for Building LLM-based Systems & Products" (sections on Guardrails & Grounding).

### Day 6: Production FastAPI Layer, SSE Streaming & Span Observability
* **What You Build:** The FastAPI backend exposing `/v1/ingest`, `/v1/query` (JSON), `/v1/query/stream` (SSE), and `/health/ready`, instrumented end-to-end with **Langfuse** (or OpenTelemetry) tracing.
* **System Design Deep Dive:**
  * **SSE vs. WebSockets for AI Streaming:** Use **Server-Sent Events (SSE)** over standard HTTP for LLM token streaming. WebSockets are bidirectional and stateful, complicating load balancing and corporate proxies. SSE is unidirectional, natively reconnects, and works over standard HTTP/2.
  * **Streaming *With* Structured Citations:** Stream typed SSE events in phases:
    1. `event: sources` — emitted immediately after reranking (~250ms) so the UI renders source cards and cropped chart images while the LLM is still warming up.
    2. `event: token` — streamed answer text as it generates.
    3. `event: verification` — emitted at the end with verified citation mappings and latency stats.
  * **Span-Level Observability:** Logging only total request time (`3.8s`) is useless for debugging. Instrument distinct child spans for `embedding_ms`, `qdrant_search_ms`, `rerank_ms`, `llm_ttft_ms`, `llm_total_ms`, and `verify_ms`, plus token counts and estimated USD cost.
* **Code-Level Trade-offs:**
  * **Explicit Timeouts Everywhere:** Never leave an HTTP client with default/infinite timeouts. Set granular timeouts (e.g., `connect=3s`, `read=20s`) so a hung upstream LLM API fails cleanly instead of exhausting all FastAPI worker connections.
  * **Dependency Separation for Testability:** Accept `retriever` and `llm_client` as interfaces/protocols via FastAPI dependencies so Day 9 unit tests can swap in fake mocks without touching production code.
* **Recommended Resources:** *Langfuse Python SDK Docs* (`@observe` decorator & trace spans); *MDN Docs* — "Using Server-Sent Events".

---

## Phase 4: The Evaluation Engine & Quantified Benchmarks (Days 7–8)

### Day 7: Golden Dataset Design & Decoupled Retrieval Metrics
* **What You Build:** A version-controlled `evals/golden_dataset.json` containing **50 curated test cases** and a pure-Python retrieval evaluator (`evals/eval_retrieval.py`) computing `Recall@5`, `MRR`, and `nDCG@5`.
* **System Design Deep Dive:**
  * **The Cardinal Rule of RAG Evaluation — Decouple Retrieval from Generation:** If an end-to-end answer is wrong, there are two completely different failure modes:
    * *Retrieval Failure:* The right chunk wasn't in the top-5. Changing your system prompt will never fix this.
    * *Generation Failure:* The right chunk *was* in the top-5, but the LLM misread the table or hallucinated. Changing Qdrant will never fix this.
    Always score both stages independently.
  * **Stratified Dataset Design (Avoid Easy Questions):** Split your 50 questions deliberately:
    * **15 Text Factual:** Multi-paragraph synthesis across sections.
    * **15 Table Reasoning:** Exact numbers, comparisons across columns/years.
    * **10 Multimodal/Chart:** Facts that exist *only* inside embedded figures.
    * **10 Unanswerable / Adversarial:** Out-of-scope or subtly altered questions where the *only* passing grade is abstention.
* **Code-Level Trade-offs:**
  * **Zero-Cost Deterministic Retrieval Math:** `Recall@K` and `MRR` require zero LLM calls—just compare retrieved `(doc_id, page_num)` pairs against your ground-truth labels. They execute in seconds and have 0% variance, making them rock-solid regression signals.
* **Recommended Resources:** *Hamel Husain's Blog* — "Your AI Product Needs Evals" (focus on error analysis and building evaluation datasets).

### Day 8: Automated Generation Evals & The A/B Benchmark Matrix
* **What You Build:** `evals/eval_generation.py` using **DeepEval** or **RAGAS** (plus deterministic citation-verification rate and abstention accuracy) to benchmark three progressive system configurations and log the results into a CSV/Markdown report.
* **System Design Deep Dive:**
  * **The 4 Generation Metrics That Matter:**
    1. **Faithfulness:** What fraction of claims in the answer are strictly entailed by the retrieved chunks? (Catches hallucination.)
    2. **Answer Relevancy:** Did the model actually answer the user's question? (Catches evasive answers.)
    3. **Citation Precision:** What % of emitted citations passed your Day 5 deterministic verifier?
    4. **Abstention Accuracy:** On the 10 unanswerable questions, did the system correctly refuse to answer?
  * **Controlling LLM-as-a-Judge Variance:** Pin a specific judge model version, set `temperature=0`, and use a stronger or different model family as the judge than the generator to reduce self-preference bias.
  * **Run Your Proof Experiment Matrix:** Measure and save hard numbers comparing:
    * **Config A (Baseline):** Naive fixed-size text chunking + Dense-only search.
    * **Config B (Hybrid + Layout):** Docling parsing + Contextual chunking + Dense/BM25 RRF.
    * **Config C (Full System):** Config B + Multimodal Table/Chart Summaries + Cross-Encoder Reranker + Abstention Gate.
* **Code-Level Trade-offs:**
  * **Async Batch Evaluation with Rate Control:** Running 50 evals sequentially takes 10+ minutes. Run evals concurrently with an `asyncio.Semaphore` and checkpoint intermediate results to JSONL so a single API hiccup at question #47 doesn't force you to re-run questions #1–46.
* **Recommended Resources:** *DeepEval* or *RAGAS* official documentation (Faithfulness & Contextual Recall metric formulas).

---

## Phase 5: GitHub Actions & CI/CD From Scratch (Day 9)

### Day 9: Building the Automated Evaluation Gate
Since you are starting from zero with CI/CD and GitHub Actions, learn the mental model first, then wire up the pipeline.

* **CI/CD & GitHub Actions From Zero:**
  * **What CI (Continuous Integration) Is:** Every time you push code or open a Pull Request (PR) on GitHub, an automated remote virtual machine spins up, clones your branch, and runs automated checks. If any check fails (returns a non-zero Unix exit code like `sys.exit(1)`), GitHub flags the PR red and blocks merging bad code into `main`.
  * **What CD (Continuous Deployment) Is:** Once a PR passes CI and merges into `main`, another automated job builds your Docker image and deploys it to production automatically—no manual SSH or clicking buttons.
  * **Anatomy of a Workflow File (`.github/workflows/ci.yml`):**
    1. `on:` — **The Trigger** (e.g., `pull_request` targeting `main`).
    2. `jobs:` — Parallel or sequential units of work (e.g., `unit-tests`, `ai-eval-gate`).
    3. `runs-on: ubuntu-latest` — **The Runner** (a fresh ephemeral Linux VM hosted by GitHub).
    4. `steps:` — Ordered shell commands (`run:`) or reusable marketplace plugins (`uses:`, like `actions/checkout@v4` to pull your repo).
    5. **GitHub Secrets:** Never commit API keys in YAML. Store them under *Repo Settings → Secrets and variables → Actions*, and inject them safely at runtime via `${{ secrets.GEMINI_API_KEY }}`.

* **What You Build:** Two workflow files:
  1. `.github/workflows/ci.yml` — Runs linting (`ruff`), type-checking (`mypy`), and fast deterministic `pytest` unit tests (chunker, SHA-256 deduplicator, citation verifier, FastAPI route contracts with mocked LLM clients) on every single push.
  2. `.github/workflows/eval_gate.yml` — Triggered on PRs to `main` whenever files under `src/retrieval/`, `src/prompts/`, or `src/ingestion/` change. It runs a stratified 20-question eval suite, compares `Recall@5`, `Faithfulness`, and `Abstention Accuracy` against hard floor thresholds, posts a Markdown comparison table as an automated PR comment, and runs `sys.exit(1)` if any metric regresses.

* **System Design Deep Dive — The Two-Tier CI Architecture:**
  * Why split CI into Tier 1 (fast deterministic) and Tier 2 (LLM eval gate)? Running 50 LLM-judge evals on every tiny typo fix burns API money and slows developers down to a crawl.
  * **Tier 1** gives feedback in <45 seconds at **$0 cost** using mocked responses.
  * **Tier 2** acts as a strict quality ratchet on PRs touching AI logic, ensuring a "quick prompt tweak" never silently drops table-extraction accuracy by 15%.
  * **Proof Test:** Intentionally open a dummy PR that weakens your system prompt (e.g., removes citation instructions), push it, and watch your GitHub Action turn red and block the merge. Screenshot that failed PR check—it is one of the strongest artifacts you can put in a portfolio README.

* **Code-Level Trade-offs:**
  * **Path Filtering (`paths:`):** Configure `eval_gate.yml` with `paths: ['src/prompts/**', 'src/retrieval/**', 'evals/**']` so editing `README.md` or frontend CSS never triggers paid LLM evaluations.
  * **Dependency & Model Caching (`actions/cache`):** GitHub runners start completely blank. Cache your `uv`/`pip` virtual environment and Hugging Face cross-encoder weights so CI completes in ~90 seconds instead of downloading 500MB of wheels on every commit.
  * **Exit Codes Over Print Statements:** A script that prints `"Faithfulness dropped to 0.72!"` and finishes normally exits with code `0`, which GitHub interprets as **PASS**. Explicitly assert thresholds and exit non-zero (`pytest` assertions or `sys.exit(1)`) so the pipeline actually fails.

* **Recommended Resources:** *GitHub Official Docs* — "Understanding GitHub Actions" and "Quickstart for GitHub Actions" (takes 30 minutes and covers 100% of the syntax you need).

---

## Phase 6: Containerization, Live Deployment & Engineering Polish (Day 10)

### Day 10: Production Dockerization, Minimal UI & Design-Doc README
* **What You Build:**
  1. A production **multi-stage `Dockerfile`** for the FastAPI backend.
  2. A clean, minimal frontend (Next.js or React) displaying: streamed answers, clickable citation pills showing the verified verbatim quote + page number, rendered cropped chart images when a figure is cited, and a collapsible per-query latency breakdown (`Retrieval: 180ms | Rerank: 65ms | LLM TTFT: 420ms`).
  3. Live cloud deployment (e.g., Backend on Render/Railway/Fly.io + Qdrant Cloud + Frontend on Vercel) with a CD workflow deploying automatically on merge to `main`.
  4. An **Engineering Design Doc `README.md`**.

* **System Design Deep Dive:**
  * **Liveness vs. Readiness Probes (`/health/live` vs. `/health/ready`):** A container starting up takes 5–10 seconds to load the Cross-Encoder into RAM and verify Qdrant connectivity. `/health/live` immediately returns `200 OK` if the Python process is alive; `/health/ready` returns `503 Service Unavailable` until models are warm and Qdrant responds to a ping. Load balancers use `/health/ready` so real users never get routed to a cold-booting container.
  * **Multi-Stage Docker Builds:** Build Python C-extensions in a `builder` stage, then copy only the compiled virtual environment and app code into a `python:3.12-slim` final image running as a non-root user. This cuts image size dramatically, speeds up deployments, and hardens security.

* **Code-Level Trade-offs:**
  * **`.dockerignore` Discipline:** Exclude `.git`, `.venv`, local PDF corpora, and `__pycache__` in `.dockerignore`, or Docker will send hundreds of megabytes of build context on every build.
  * **Fail-Fast Configuration Validation:** Use `pydantic-settings` (`BaseSettings`) to validate all required environment variables (`QDRANT_URL`, `LLM_API_KEY`, `RERANK_THRESHOLD`) at startup. Missing config should crash immediately at boot with a clear error, not throw a `NoneType` crash when the first user clicks Search.

* **Your README Structure (What Hiring Managers Scan in 90 Seconds):**
  1. **Live Demo Link + 45-Second Screen Recording** (showing streaming + citation verification + chart image grounding).
  2. **System Architecture Summary** (Ingestion Plane, Query Plane, Eval Control Plane).
  3. **Quantified Benchmark Table** (Config A Baseline vs. Config B Hybrid vs. Config C Full across `Recall@5`, `MRR`, `Faithfulness`, `Abstention Accuracy`, `p50/p95 Latency`, and `$/1k Queries`).
  4. **CI Eval Gate Proof** (screenshot of the GitHub Action blocking a bad PR + PR comment diff table).
  5. **Engineering Trade-offs & Failure Modes Fixed** (3–5 short bullets detailing real bugs you hit—like table splitting, event loop blocking, or false citations—and how you engineered around them).

---

## 10-Day Execution Map at a Glance

| Day | Focus | Primary Deliverable | Key System Design Skill |
|---|---|---|---|
| **Day 0** | Foundations Checklist | Repo skeleton + core primitives | Lifespan hooks, async model, PR workflow |
| **Day 1** | Layout-Aware Parsing | PDF → Document IR JSON + SHA-256 manifest | Intermediate Representation & idempotency |
| **Day 2** | Multimodal & Chunking | Table summaries, VLM chart JSON, contextual chunks | Multi-vector indexing & semaphore concurrency |
| **Day 3** | Hybrid Vector Indexing | Qdrant Dense + BM25 batch ingestion pipeline | RRF math, deterministic UUIDs, batching |
| **Day 4** | Reranking & Serving | Pre-filtered Two-Stage Retriever | Bi- vs. Cross-Encoder, singleton init, thread offload |
| **Day 5** | Grounded Generation | Strict Pydantic citations + `rapidfuzz` verifier | Abstention short-circuiting & deterministic checks |
| **Day 6** | Streaming & Tracing | FastAPI SSE endpoints + Langfuse spans | SSE vs. WebSockets, timeout budgets, span profiling |
| **Day 7** | Golden Dataset | 50 stratified Q&A pairs + `Recall@5` / `MRR` script | Decoupled retrieval vs. generation evals |
| **Day 8** | Generation Benchmarks | Config A vs. B vs. C metrics matrix | LLM-as-a-Judge controls & controlled experimentation |
| **Day 9** | CI/CD Eval Gate | GitHub Actions Tier-1 + Tier-2 PR blocking workflows | CI triggers, exit codes, caching, path filters |
| **Day 10** | Deploy & Showcase | Multi-stage Docker, live UI, Design-Doc README | Liveness vs. readiness probes & fail-fast config |