window.PORTFOLIO_DATA = {
  hubTitle: "ai_eng_4months",
  hubSubtitle: "5 production AI engineering sprints · curriculum & system design hub",
  projects: [
    {
      id: "multimodal-rag",
      index: "01",
      title: "Enterprise Multimodal RAG Engine with CI/CD Eval Gate",
      shortTitle: "Multimodal RAG Engine",
      status: "in_progress",
      duration: "10-day sprint",
      summary:
        "Production multimodal RAG engine for messy financial filings and technical PDFs—combining layout-aware Docling parsing, multi-vector table/chart indexing, hybrid Qdrant RRF + Cross-Encoder reranking, deterministic rapidfuzz citation verification, SSE streaming, Langfuse spans, and a two-tier GitHub Actions eval gate.",
      knowledgeFile: "./system_design_knowledge.md",
      knowledgeFallback: "../system_design_knowledge.md",
      phases: [
        {
          id: "phase-0",
          title: "Day 0 · Foundations",
          days: [
            {
              id: "day-0",
              label: "Day 0",
              title: "Pre-Build Foundations Checklist",
              deliverable: "Repo skeleton + core primitives + 5–8 messy real-world test PDFs",
              keySkill: "Lifespan hooks, async model, PR workflow",
              tasks: [
                {
                  id: "d0-t1",
                  text: "Finish the indexing & retrieval sections of freeCodeCamp's 2-hr RAG playlist",
                  detail:
                    "Focus on embeddings, cosine similarity, and basic chunking—stop before advanced frameworks."
                },
                {
                  id: "d0-t2",
                  text: "Understand FastAPI lifespan events & Dependency Injection",
                  detail:
                    "Learn how to initialize heavy clients and ML models once on app startup instead of per request."
                },
                {
                  id: "d0-t3",
                  text: "Distinguish I/O-bound vs. CPU-bound work in Python asyncio",
                  detail:
                    "Know when to use async/await vs. asyncio.to_thread() so synchronous work never freezes the API event loop."
                },
                {
                  id: "d0-t4",
                  text: "Review Pydantic v2 strict models & validation",
                  detail:
                    "Practice BaseModel, Field constraints, and model_validate_json() for strict data boundaries."
                },
                {
                  id: "d0-t5",
                  text: "Know Git branching & Pull Requests (PRs)",
                  detail:
                    "Practice creating a feature branch, pushing commits, and opening a PR—this triggers CI/CD on Day 9."
                },
                {
                  id: "d0-t6",
                  text: "Verify local Docker & repo skeleton setup",
                  detail:
                    "Set up a clean src/, tests/, evals/, and .env.example layout with secrets excluded in .gitignore."
                },
                {
                  id: "d0-t7",
                  text: "Collect your 5–8 file messy real-world PDF test corpus",
                  detail:
                    "Grab 2–3 quarterly financial filings (10-Ks / Annual Reports with dense multi-year tables and charts) plus 2–3 multi-column technical architecture whitepapers."
                }
              ],
              systemDesign: [
                {
                  heading: "The North Star: Three Decoupled Planes",
                  body:
                    "Never build one monolithic RAG script. Partition the system into (1) Offline Ingestion Plane (batch/async PDF parsing, multimodal extraction, idempotent vector upserts), (2) Online Query Plane (low-latency FastAPI hybrid retrieval, reranking, verification, SSE streaming), and (3) Evaluation & CI Control Plane (offline golden dataset runner and automated GitHub Actions PR gate)."
                },
                {
                  heading: "Bottleneck Awareness From Day 0",
                  body:
                    "Each plane hits a different wall: Ingestion is bound by VLM rate limits and PDF parsing CPU/RAM; Online Query is bound by network round trips, reranker CPU blocking, and LLM TTFT; Eval/CI is bound by eval cost, judge variance, and CI runtime."
                }
              ],
              tradeoffs: [
                {
                  heading: "Just-in-Time Learning vs. Upfront Theory",
                  body:
                    "Knock out only the 2–3 hour core foundation on Day 0. Learn layout parsing, RRF math, cross-encoders, grounding, evals, and GitHub Actions on the exact day you build and verify each piece."
                },
                {
                  heading: "Messy Real PDFs vs. Clean Toy Docs",
                  body:
                    "Clean Markdown tutorials hide every real RAG failure mode. Picking real 10-Ks and two-column whitepapers exposes table splitting, column scrambling, and chart-only facts immediately."
                }
              ],
              resources: [
                "freeCodeCamp 2-hr RAG Playlist (indexing & retrieval sections)",
                "FastAPI Docs — Lifespan Events & Dependency Injection",
                "Python asyncio & Pydantic v2 BaseModel / Field Validation Docs"
              ]
            }
          ]
        },
        {
          id: "phase-1",
          title: "Phase 1 · Layout-Aware Parsing & Multimodal Extraction",
          days: [
            {
              id: "day-1",
              label: "Day 1",
              title: "Document Layout Analysis — Text vs. Tables vs. Images",
              deliverable: "PDF -> Document IR JSON + SHA-256 manifest",
              keySkill: "Intermediate Representation & idempotency",
              tasks: [
                {
                  id: "d1-t1",
                  text: "Define Pydantic v2 Document Intermediate Representation (IR) schemas",
                  detail:
                    "Model ordered elements typed as paragraph, table (Markdown/HTML), or figure (cropped PNG path) tagged with doc_id, file_hash, page_num, section_hierarchy, and bounding box coordinates."
                },
                {
                  id: "d1-t2",
                  text: "Implement SHA-256 file hashing & ingestion manifest table",
                  detail:
                    "Hash every input PDF with hashlib.sha256 and check a local SQLite/Postgres manifest before parsing so unchanged files are skipped idempotently."
                },
                {
                  id: "d1-t3",
                  text: "Build the layout-aware Docling PDF parser module",
                  detail:
                    "Use Docling DocumentConverter to preserve two-column reading order, export intact tables as Markdown/HTML, and save cropped figures as PNGs."
                },
                {
                  id: "d1-t4",
                  text: "Stream pages via Python generators to bound container RAM",
                  detail:
                    "Process large PDFs page-by-page using yield and explicitly close/free image buffers instead of rendering all pages into a single in-memory list."
                },
                {
                  id: "d1-t5",
                  text: "Verify IR outputs on your real multi-column & financial test PDFs",
                  detail:
                    "Confirm two-column text is unscrambled, financial tables keep row/column alignment, and re-running the same PDF hits the SHA-256 cache."
                }
              ],
              systemDesign: [
                {
                  heading: "Why Naive Extraction Fails",
                  body:
                    "Libraries like pypdf read raw character streams by internal PDF coordinates, often sweeping horizontally across two columns and merging unrelated sentences. Layout-aware parsers (Docling or Unstructured) analyze page visuals first to detect reading order, headers, tables, and figures."
                },
                {
                  heading: "The Intermediate Representation (IR) Pattern",
                  body:
                    "Never pipe PDF parsing directly into your vector database. Persist parsed output as a versioned JSON artifact first so changing chunk sizes or embedding models re-runs in 2 seconds instead of re-parsing 500 pages and burning VLM credits."
                }
              ],
              tradeoffs: [
                {
                  heading: "Idempotency via SHA-256 Hashing",
                  body:
                    "Checking a file-hash manifest before parsing prevents re-ingestion runs from silently duplicating every chunk in Qdrant and corrupting retrieval rankings."
                },
                {
                  heading: "Memory Bounding With Generators",
                  body:
                    "Rendering a 200-page PDF at 300 DPI into a Python list triggers Docker OOM kills. Page-by-page generators with explicit buffer cleanup keep peak memory flat."
                }
              ],
              resources: [
                "IBM Docling Official Documentation (DocumentConverter, table export, and picture extraction)"
              ]
            },
            {
              id: "day-2",
              label: "Day 2",
              title: "Multimodal Representation & Contextual Chunking",
              deliverable: "Table summaries, VLM chart JSON, contextual chunks",
              keySkill: "Multi-vector indexing & semaphore concurrency",
              tasks: [
                {
                  id: "d2-t1",
                  text: "Build section-aware text chunking (300–500 tokens)",
                  detail:
                    "Split IR paragraphs while respecting section/heading boundaries rather than slicing mid-sentence or across unrelated headings."
                },
                {
                  id: "d2-t2",
                  text: "Prepend contextual breadcrumbs to every chunk before embedding",
                  detail:
                    "Attach Document title and Section Hierarchy (e.g., Document: Q3 FY26 Filing | Section: Financial Highlights > Cloud Segment) so isolated chunks remain unambiguous."
                },
                {
                  id: "d2-t3",
                  text: "Implement the Multi-Vector Pattern for extracted tables",
                  detail:
                    "Keep the exact raw Markdown table intact in the chunk payload for LLM numerical accuracy, while generating a 3–4 sentence semantic summary (entity, metrics, time period, headers) as the indexed text."
                },
                {
                  id: "d2-t4",
                  text: "Extract searchable structured JSON from cropped charts via VLM",
                  detail:
                    "Pass figure PNGs to a Vision-Language Model with a strict Pydantic schema (chart_type, axes, key_numbers, summary) and store image_path in metadata."
                },
                {
                  id: "d2-t5",
                  text: "Add proportional image downscaling & bounded VLM concurrency",
                  detail:
                    "Resize cropped charts to max 1024px–1280px longest edge before base64 encoding, and wrap async VLM calls in asyncio.Semaphore(5) with tenacity exponential backoff."
                },
                {
                  id: "d2-t6",
                  text: "Verify transformed multimodal chunks across your test corpus",
                  detail:
                    "Inspect sample text, table, and chart chunks to verify breadcrumbs, intact Markdown payloads, valid chart JSON, and zero HTTP 429 failures."
                }
              ],
              systemDesign: [
                {
                  heading: "Why Tables Need Multi-Vector Indexing",
                  body:
                    "Embedding models perform poorly on raw Markdown grids packed with pipe characters and bare numbers. Indexing a natural-language summary maximizes recall, while passing the intact raw Markdown table to the generator LLM guarantees exact arithmetic."
                },
                {
                  heading: "Contextual Chunking",
                  body:
                    "An isolated sentence like 'Operating margin expanded by 240 bps due to cloud mix' is ambiguous across 5 indexed filings. Structural breadcrumbs anchor every vector to its parent document and section."
                }
              ],
              tradeoffs: [
                {
                  heading: "Controlled Concurrency (asyncio.Semaphore)",
                  body:
                    "Sequential VLM calls across 60 charts take minutes, while unbounded asyncio.gather() triggers instant HTTP 429 rate-limit bans. asyncio.Semaphore(5) plus tenacity exponential backoff balances speed and stability."
                },
                {
                  heading: "Image Downscaling Before VLM Calls",
                  body:
                    "Uploading raw 4K figure crops wastes vision tokens and spikes latency without improving OCR accuracy. Downscaling proportionally to 1024px–1280px cuts token cost and runtime cleanly."
                }
              ],
              resources: [
                "Anthropic Engineering Blog — Contextual Retrieval (read in full; motivates Days 2, 3, and 4)"
              ]
            }
          ]
        },
        {
          id: "phase-2",
          title: "Phase 2 · Hybrid Indexing, Retrieval & Reranking",
          days: [
            {
              id: "day-3",
              label: "Day 3",
              title: "Hybrid Search (Dense + Sparse BM25) & Reciprocal Rank Fusion",
              deliverable: "Qdrant Dense + BM25 batch ingestion pipeline",
              keySkill: "RRF math, deterministic UUIDs, batching",
              tasks: [
                {
                  id: "d3-t1",
                  text: "Configure Qdrant collection with named dense & sparse BM25 vectors",
                  detail:
                    "Create one dense semantic vector space, one sparse BM25 lexical vector space, and payload indexes for doc_id, year, and element_type."
                },
                {
                  id: "d3-t2",
                  text: "Generate deterministic point IDs using UUIDv5",
                  detail:
                    "Compute uuid5(NAMESPACE_DNS, f'{file_hash}:{chunk_index}') so crashed ingestion jobs overwrite cleanly on retry instead of creating duplicate points."
                },
                {
                  id: "d3-t3",
                  text: "Implement batched embedding generation & Qdrant upserts",
                  detail:
                    "Process chunks in batches of 64–128 items rather than single-item network loops to eliminate TCP/TLS round-trip overhead."
                },
                {
                  id: "d3-t4",
                  text: "Wire Hybrid Search with Reciprocal Rank Fusion (k = 60)",
                  detail:
                    "Execute dense and sparse queries in Qdrant and fuse candidate ranks with RRF so documents ranked highly by both engines float to the top."
                },
                {
                  id: "d3-t5",
                  text: "Verify lexical + semantic recall and idempotent re-upserts",
                  detail:
                    "Test exact identifier queries (error codes, tickers, clause numbers) alongside conceptual queries, and confirm re-running ingestion leaves point count unchanged."
                }
              ],
              systemDesign: [
                {
                  heading: "Why Dense-Only Search Fails in Production",
                  body:
                    "Dense embeddings capture semantic synonyms ('profit' vs. 'net income') but struggle on exact identifiers like error codes (ERR_4092), ticker symbols, line-item codes, or clause numbers (Section 14.2(b)). Sparse BM25 nails exact lexical matches."
                },
                {
                  heading: "Why RRF Beats Weighted Score Sums",
                  body:
                    "Cosine similarity lies in [-1, 1] while BM25 scores are unbounded [0, inf) and vary by query length. Linear score blending breaks across queries; Reciprocal Rank Fusion ignores raw scales and combines ranks via sum(1 / (k + rank_r(d))) with k = 60."
                }
              ],
              tradeoffs: [
                {
                  heading: "Deterministic Point IDs vs. Random UUIDv4",
                  body:
                    "Random uuid4() keys turn partial ingestion crashes into silent vector duplicates on retry. Deterministic uuid5 keys make every upsert strictly idempotent."
                },
                {
                  heading: "Batch Embeddings & Upserts (64–128)",
                  body:
                    "Single-item API/DB loops spend ~95% of wall-clock time on TCP/TLS overhead. Batching 64–128 items saturates throughput cleanly within payload limits."
                }
              ],
              resources: [
                "Qdrant Official Docs — Hybrid Queries",
                "Qdrant Official Docs — Indexing & Payload Indexes"
              ]
            },
            {
              id: "day-4",
              label: "Day 4",
              title: "Two-Stage Retrieval (Reranking) & Lifecycle Performance Engineering",
              deliverable: "Pre-filtered Two-Stage Retriever",
              keySkill: "Bi- vs. Cross-Encoder, singleton init, thread offload",
              tasks: [
                {
                  id: "d4-t1",
                  text: "Add metadata pre-filtering inside Qdrant hybrid queries",
                  detail:
                    "Filter by doc_id, year, or element_type inside Qdrant's payload index before Top-25 selection so relevant filtered matches are never truncated."
                },
                {
                  id: "d4-t2",
                  text: "Integrate Cross-Encoder reranking over Top-25 candidates",
                  detail:
                    "Score all 25 (query, chunk) pairs with cross-encoder/ms-marco-MiniLM-L-6-v2 and return the Top-5 chunks with calibrated relevance scores."
                },
                {
                  id: "d4-t3",
                  text: "Initialize clients & Cross-Encoder once in FastAPI lifespan",
                  detail:
                    "Instantiate QdrantClient, httpx.AsyncClient, and the Cross-Encoder singleton once at app startup and inject the retrieval service via Depends()."
                },
                {
                  id: "d4-t4",
                  text: "Offload synchronous CPU reranking with asyncio.to_thread()",
                  detail:
                    "Run reranker.predict(pairs) via await asyncio.to_thread(...) so PyTorch/ONNX inference never blocks the single-threaded asyncio event loop."
                },
                {
                  id: "d4-t5",
                  text: "Benchmark two-stage latency & non-blocking concurrency",
                  detail:
                    "Verify rerank latency sits around ~40–120ms for 25 candidates and confirm concurrent health checks remain responsive during active reranking."
                }
              ],
              systemDesign: [
                {
                  heading: "Bi-Encoder vs. Cross-Encoder Trade-off",
                  body:
                    "Stage 1 (Bi-Encoder + HNSW) encodes queries and chunks independently in O(log N) for high recall. Stage 2 (Cross-Encoder) runs full cross-attention over [query + chunk] in O(N)—too slow for 100k chunks, ideal for high precision over 25 candidates (~40–120ms)."
                },
                {
                  heading: "Pre-Filtering vs. Post-Filtering",
                  body:
                    "Filtering in Python after fetching global Top-25 (post-filtering) can return 0 results even when valid year==2025 chunks sit at rank 26. Always pre-filter inside Qdrant's indexed search."
                }
              ],
              tradeoffs: [
                {
                  heading: "Singleton Lifespan Initialization vs. Per-Request Loading",
                  body:
                    "Loading a Cross-Encoder per request adds 2–5s latency and hundreds of MB of RAM churn, crashing workers under load. Initialize heavy clients once in FastAPI lifespan and reuse everywhere."
                },
                {
                  heading: "Non-Blocking Event Loop Offload",
                  body:
                    "Calling synchronous CPU-bound model inference directly inside async def stalls every concurrent user stream and health probe. Offload CPU inference with asyncio.to_thread()."
                }
              ],
              resources: [
                "Sentence-Transformers Docs — Retrieve & Re-Rank",
                "FastAPI Docs — Lifespan Events"
              ]
            }
          ]
        },
        {
          id: "phase-3",
          title: "Phase 3 · Grounded Generation, Verification & Streaming API",
          days: [
            {
              id: "day-5",
              label: "Day 5",
              title: "Strict Citations, Abstention & Deterministic Verification",
              deliverable: "Strict Pydantic citations + rapidfuzz verifier",
              keySkill: "Abstention short-circuiting & deterministic checks",
              tasks: [
                {
                  id: "d5-t1",
                  text: "Implement calibrated reranker abstention gate (threshold tau)",
                  detail:
                    "If max(rerank_scores) < tau, skip the LLM call entirely and return a structured 'Insufficient evidence in indexed documents' response in ~150ms."
                },
                {
                  id: "d5-t2",
                  text: "Format Top-5 chunks with explicit anchors & XML prompt-injection delimiters",
                  detail:
                    "Wrap chunks inside <context_chunk id='C1'> ([C1 | Page 12 | Table]) and instruct the system prompt to treat chunk content strictly as untrusted data."
                },
                {
                  id: "d5-t3",
                  text: "Enforce compact Pydantic structured citation output",
                  detail:
                    "Require the LLM to emit {claims: [{text, chunk_id, verbatim_quote}]} without bloated per-claim reasoning fields that inflate TTLT latency."
                },
                {
                  id: "d5-t4",
                  text: "Build deterministic Python quote verifier with rapidfuzz",
                  detail:
                    "Verify chunk_id exists in the Top-5 retrieved set and verbatim_quote matches a substring of that chunk above an 85% token-ratio threshold, tagging verified: true | false."
                },
                {
                  id: "d5-t5",
                  text: "Test grounding, abstention short-circuiting & prompt-injection defense",
                  detail:
                    "Validate accurate quotes on in-corpus queries, fast abstention on out-of-scope queries, and immunity to injected instructions inside document text."
                }
              ],
              systemDesign: [
                {
                  heading: "Abstention Short-Circuiting",
                  body:
                    "LLMs are trained to be helpful and will hallucinate when retrieval returns weak matches. Checking max(rerank_scores) < tau short-circuits before generation—eliminating forced hallucinations, cutting latency to ~150ms, and saving LLM spend."
                },
                {
                  heading: "Deterministic Verification Around Probabilistic Models",
                  body:
                    "Treat LLM-generated citations as untrusted claims until verified by pure Python code. Checking chunk membership and rapidfuzz >= 85% token-ratio substring alignment catches fabricated quotes deterministically."
                }
              ],
              tradeoffs: [
                {
                  heading: "Token Economy in Structured Schemas",
                  body:
                    "Adding verbose explanation or chain-of-thought fields per claim doubles output tokens and directly increases Time-To-Last-Token (TTLT). Keep JSON schemas minimal and functional."
                },
                {
                  heading: "Prompt Injection Boundary",
                  body:
                    "Untrusted PDFs can contain adversarial directives. Delimiting chunks with XML tags (<context_chunk>) plus explicit data-only system instructions establishes a clear trust boundary."
                }
              ],
              resources: [
                "Eugene Yan's Blog — Patterns for Building LLM-based Systems & Products (Guardrails & Grounding)"
              ]
            },
            {
              id: "day-6",
              label: "Day 6",
              title: "Production FastAPI Layer, SSE Streaming & Span Observability",
              deliverable: "FastAPI SSE endpoints + Langfuse spans",
              keySkill: "SSE vs. WebSockets, timeout budgets, span profiling",
              tasks: [
                {
                  id: "d6-t1",
                  text: "Build FastAPI routes /v1/ingest, /v1/query, /v1/query/stream & /health/ready",
                  detail:
                    "Inject retriever and llm_client through Protocol/interface FastAPI dependencies so Day 9 unit tests can swap in fake mocks cleanly."
                },
                {
                  id: "d6-t2",
                  text: "Implement phased typed Server-Sent Events (SSE) streaming",
                  detail:
                    "Emit event: sources immediately after reranking (~250ms), event: token as answer tokens stream, and event: verification at the end with verified citations and latency stats."
                },
                {
                  id: "d6-t3",
                  text: "Configure explicit granular timeouts on all upstream HTTP clients",
                  detail:
                    "Set strict connect=3s and read=20s timeouts so hung LLM or DB calls fail cleanly instead of exhausting FastAPI worker connections."
                },
                {
                  id: "d6-t4",
                  text: "Instrument span-level observability with Langfuse (or OpenTelemetry)",
                  detail:
                    "Record child spans for embedding_ms, qdrant_search_ms, rerank_ms, llm_ttft_ms, llm_total_ms, and verify_ms alongside token counts and estimated USD cost."
                },
                {
                  id: "d6-t5",
                  text: "Verify phased SSE events & end-to-end trace waterfall",
                  detail:
                    "Stream a live query with curl -N to verify sources -> token -> verification ordering and inspect per-stage latency spans in Langfuse."
                }
              ],
              systemDesign: [
                {
                  heading: "SSE vs. WebSockets for AI Streaming",
                  body:
                    "Server-Sent Events run unidirectionally over standard HTTP/2, reconnect natively, and traverse corporate proxies and load balancers far more cleanly than stateful bidirectional WebSockets."
                },
                {
                  heading: "Streaming With Structured Citations",
                  body:
                    "Emitting typed SSE phases lets the frontend display source cards and cropped chart images at ~250ms while the LLM warms up, stream answer tokens smoothly, and attach verified citation badges on completion."
                },
                {
                  heading: "Span-Level Observability",
                  body:
                    "A single total latency number (3.8s) hides root causes. Child spans isolate whether slowdown came from embeddings, Qdrant search, CPU reranking, LLM TTFT, or verification."
                }
              ],
              tradeoffs: [
                {
                  heading: "Explicit Timeouts Everywhere",
                  body:
                    "Default or infinite HTTP client timeouts allow one stalled upstream API to pin worker pools until the whole service locks up. Granular connect/read budgets enforce fail-fast recovery."
                },
                {
                  heading: "Dependency Separation for Testability",
                  body:
                    "Coding routes against concrete Qdrant/LLM SDKs forces real network calls in tests. Protocol-based DI makes Day 9 mocked contract tests fast and deterministic."
                }
              ],
              resources: [
                "Langfuse Python SDK Docs (@observe decorator & trace spans)",
                "MDN Docs — Using Server-Sent Events"
              ]
            }
          ]
        },
        {
          id: "phase-4",
          title: "Phase 4 · The Evaluation Engine & Quantified Benchmarks",
          days: [
            {
              id: "day-7",
              label: "Day 7",
              title: "Golden Dataset Design & Decoupled Retrieval Metrics",
              deliverable: "50 stratified Q&A pairs + Recall@5 / MRR script",
              keySkill: "Decoupled retrieval vs. generation evals",
              tasks: [
                {
                  id: "d7-t1",
                  text: "Author evals/golden_dataset.json with 50 stratified test cases",
                  detail:
                    "Include 15 Text Factual (multi-paragraph synthesis), 15 Table Reasoning (exact cross-column numbers), 10 Multimodal/Chart-only facts, and 10 Unanswerable/Adversarial questions."
                },
                {
                  id: "d7-t2",
                  text: "Implement pure-Python retrieval evaluator (evals/eval_retrieval.py)",
                  detail:
                    "Compute Recall@5, MRR, and nDCG@5 deterministically by comparing retrieved (doc_id, page_num) pairs against ground-truth labels with zero LLM calls."
                },
                {
                  id: "d7-t3",
                  text: "Break down retrieval scores by question stratum",
                  detail:
                    "Report Recall@5 and MRR separately for text, table, and chart slices to pinpoint whether misses originate in layout parsing, chunking, or ranking."
                },
                {
                  id: "d7-t4",
                  text: "Run baseline error analysis & log concrete retrieval failure modes",
                  detail:
                    "Inspect missed queries to verify ground-truth labels are clean and document real parser/retrieval fixes."
                }
              ],
              systemDesign: [
                {
                  heading: "Decouple Retrieval From Generation",
                  body:
                    "An incorrect final answer comes from two orthogonal failure modes: Retrieval Failure (right chunk never reached Top-5; prompt tweaks cannot fix it) or Generation Failure (right chunk was in Top-5, LLM misread/hallucinated; Qdrant tuning cannot fix it). Always score both independently."
                },
                {
                  heading: "Stratified Golden Dataset Design",
                  body:
                    "Avoid easy single-sentence trivia. Deliberately balancing Text Factual (15), Table Reasoning (15), Multimodal/Chart (10), and Unanswerable/Adversarial (10) exposes regressions in every pipeline stage."
                }
              ],
              tradeoffs: [
                {
                  heading: "Zero-Cost Deterministic Retrieval Math",
                  body:
                    "Recall@K, MRR, and nDCG@5 require zero LLM tokens, execute in seconds, and have 0% variance—making them fast, trustworthy regression signals."
                }
              ],
              resources: [
                "Hamel Husain's Blog — Your AI Product Needs Evals (error analysis & dataset curation)"
              ]
            },
            {
              id: "day-8",
              label: "Day 8",
              title: "Automated Generation Evals & The A/B Benchmark Matrix",
              deliverable: "Config A vs. B vs. C metrics matrix",
              keySkill: "LLM-as-a-Judge controls & controlled experimentation",
              tasks: [
                {
                  id: "d8-t1",
                  text: "Build evals/eval_generation.py using DeepEval or RAGAS",
                  detail:
                    "Measure Faithfulness, Answer Relevancy, deterministic Citation Precision (Day 5 verifier pass rate), and Abstention Accuracy across all 50 golden questions."
                },
                {
                  id: "d8-t2",
                  text: "Control LLM-as-a-Judge variance & self-preference bias",
                  detail:
                    "Pin a specific judge model version, set temperature=0, and prefer a stronger or different model family than the generator."
                },
                {
                  id: "d8-t3",
                  text: "Add asyncio.Semaphore concurrency & JSONL checkpointing",
                  detail:
                    "Run evaluations concurrently without tripping rate limits and checkpoint each completed question to JSONL so an API error at #47 never wastes #1–46."
                },
                {
                  id: "d8-t4",
                  text: "Run the Config A vs. Config B vs. Config C Proof Experiment Matrix",
                  detail:
                    "Benchmark Config A (naive fixed-size chunking + dense-only), Config B (Docling + contextual chunking + hybrid RRF), and Config C (Config B + multimodal table/chart summaries + Cross-Encoder + abstention gate)."
                },
                {
                  id: "d8-t5",
                  text: "Export quantified benchmark report (CSV & Markdown table)",
                  detail:
                    "Capture Recall@5, MRR, Faithfulness, Citation Precision, Abstention Accuracy, p50/p95 latency, and estimated $/1k queries for README proof."
                }
              ],
              systemDesign: [
                {
                  heading: "The 4 Generation Metrics That Matter",
                  body:
                    "(1) Faithfulness (claims entailed by retrieved chunks), (2) Answer Relevancy (directly answers the prompt), (3) Citation Precision (% passing deterministic rapidfuzz verification), and (4) Abstention Accuracy (refusing the 10 unanswerable questions)."
                },
                {
                  heading: "Controlling LLM-as-a-Judge Variance",
                  body:
                    "Unpinned judge aliases and non-zero temperatures introduce noisy swings that mask real regressions. Pinning exact versions at temperature=0 with an independent judge family keeps evaluations repeatable."
                },
                {
                  heading: "Controlled A/B/C Proof Matrix",
                  body:
                    "Evaluating progressive configurations on the identical 50-question corpus proves with hard numbers why layout parsing, hybrid RRF, multimodal indexing, and reranking justify their complexity."
                }
              ],
              tradeoffs: [
                {
                  heading: "Async Batch Evals With Checkpointing",
                  body:
                    "Serial 50-question LLM-judge runs take 10+ minutes and fail catastrophically on transient timeouts. Bounded asyncio.Semaphore concurrency plus per-item JSONL checkpoints makes evals fast and resumable."
                }
              ],
              resources: [
                "DeepEval Official Documentation (Faithfulness & Contextual Recall metrics)",
                "RAGAS Official Documentation (RAG evaluation metric formulas)"
              ]
            }
          ]
        },
        {
          id: "phase-5",
          title: "Phase 5 · GitHub Actions & CI/CD From Scratch",
          days: [
            {
              id: "day-9",
              label: "Day 9",
              title: "Building the Automated Evaluation Gate",
              deliverable: "GitHub Actions Tier-1 + Tier-2 PR blocking workflows",
              keySkill: "CI triggers, exit codes, caching, path filters",
              tasks: [
                {
                  id: "d9-t1",
                  text: "Configure GitHub Actions Secrets securely",
                  detail:
                    "Store API keys and Qdrant credentials under Repo Settings -> Secrets and variables -> Actions and inject them via ${{ secrets.* }}—never commit keys in YAML."
                },
                {
                  id: "d9-t2",
                  text: "Create Tier-1 fast CI workflow (.github/workflows/ci.yml)",
                  detail:
                    "Run ruff linting, mypy type-checking, and fast deterministic pytest unit tests (chunker, SHA-256 deduplicator, citation verifier, mocked FastAPI contracts) on every push (<45s, $0)."
                },
                {
                  id: "d9-t3",
                  text: "Create Tier-2 PR Eval Gate (.github/workflows/eval_gate.yml)",
                  detail:
                    "Trigger on pull_request to main with paths: filters (src/retrieval/**, src/prompts/**, src/ingestion/**, evals/**) running a stratified 20-question eval suite."
                },
                {
                  id: "d9-t4",
                  text: "Add dependency/model caching, PR Markdown comment & hard exit-code gates",
                  detail:
                    "Cache uv/pip environments and Hugging Face reranker weights via actions/cache, post a Markdown metric diff table as a PR comment, and call sys.exit(1) if Recall@5, Faithfulness, or Abstention regresses."
                },
                {
                  id: "d9-t5",
                  text: "Execute the Red-PR Proof Test & capture screenshot",
                  detail:
                    "Open a dummy PR that weakens the system prompt (e.g., drops citation rules), watch GitHub Actions turn red and block merge, and save the screenshot for your portfolio README."
                }
              ],
              systemDesign: [
                {
                  heading: "CI/CD & GitHub Actions Mental Model",
                  body:
                    "Workflows define triggers (on: pull_request), jobs on ephemeral ubuntu-latest VMs, ordered steps (uses: actions/checkout@v4 and run: commands), and secret injection. Any non-zero Unix exit code marks the PR red and blocks merge."
                },
                {
                  heading: "Two-Tier CI Architecture",
                  body:
                    "Tier 1 delivers <45s $0 feedback on every commit using mocked responses; Tier 2 runs paid LLM-judge evaluations only on PRs touching AI logic, acting as a quality ratchet against silent accuracy drops."
                }
              ],
              tradeoffs: [
                {
                  heading: "Path Filtering (paths:)",
                  body:
                    "Restricting eval_gate.yml to retrieval, prompt, ingestion, and eval paths ensures README or CSS edits never burn LLM evaluation credits."
                },
                {
                  heading: "Dependency & Model Caching (actions/cache)",
                  body:
                    "Ephemeral GitHub runners start empty. Caching Python environments and Cross-Encoder weights keeps CI around ~90s instead of downloading 500MB per commit."
                },
                {
                  heading: "Exit Codes Over Print Statements",
                  body:
                    "Printing 'Faithfulness dropped to 0.72!' still exits 0 (PASS). Explicitly assert floor thresholds or call sys.exit(1) so regressions actually fail the pipeline."
                }
              ],
              resources: [
                "GitHub Official Docs — Understanding GitHub Actions",
                "GitHub Official Docs — Quickstart for GitHub Actions"
              ]
            }
          ]
        },
        {
          id: "phase-6",
          title: "Phase 6 · Containerization, Live Deployment & Engineering Polish",
          days: [
            {
              id: "day-10",
              label: "Day 10",
              title: "Production Dockerization, Minimal UI & Design-Doc README",
              deliverable: "Multi-stage Docker, live UI, Design-Doc README",
              keySkill: "Liveness vs. readiness probes & fail-fast config",
              tasks: [
                {
                  id: "d10-t1",
                  text: "Add fail-fast BaseSettings config & split /health/live vs. /health/ready",
                  detail:
                    "Validate QDRANT_URL, LLM_API_KEY, and RERANK_THRESHOLD at boot via pydantic-settings; return 200 on /health/live and 503 on /health/ready until models are warm and Qdrant responds."
                },
                {
                  id: "d10-t2",
                  text: "Write a multi-stage production Dockerfile & strict .dockerignore",
                  detail:
                    "Compile extensions in a builder stage, copy only the venv and app into python:3.12-slim running as non-root, and exclude .git, .venv, local PDFs, and __pycache__."
                },
                {
                  id: "d10-t3",
                  text: "Build the minimal RAG frontend UI (Next.js or React)",
                  detail:
                    "Display streamed SSE answers, clickable citation pills with verified verbatim quotes + page numbers, cropped chart images when cited, and a collapsible per-query latency breakdown."
                },
                {
                  id: "d10-t4",
                  text: "Deploy live stack with automated CD on merge to main",
                  detail:
                    "Deploy FastAPI backend (Render/Railway/Fly.io), Qdrant Cloud, and frontend (Vercel), wire auto-deploy on main merges, and record the live URL in this hub."
                },
                {
                  id: "d10-t5",
                  text: "Publish the Engineering Design-Doc README.md",
                  detail:
                    "Include live demo link + 45-second screen recording, 3-plane architecture summary, Config A/B/C benchmark table, red CI PR gate screenshot, and 3–5 real failure modes fixed."
                }
              ],
              systemDesign: [
                {
                  heading: "Liveness vs. Readiness Probes",
                  body:
                    "Loading a Cross-Encoder into RAM and verifying Qdrant takes 5–10s on boot. /health/live confirms the Python process is alive (200 OK), while /health/ready returns 503 until dependencies are warm so load balancers never route live traffic to cold containers."
                },
                {
                  heading: "Multi-Stage Docker Builds",
                  body:
                    "Separating build toolchains from the final python:3.12-slim non-root runtime image cuts image size dramatically, speeds up deployments, and reduces security surface area."
                },
                {
                  heading: "90-Second Engineering Design-Doc README",
                  body:
                    "Hiring managers scan for proof of systems rigor: live demo + short recording, crisp architecture diagram, quantified A/B/C benchmark table, CI eval gate screenshot, and concrete failure modes engineered around."
                }
              ],
              tradeoffs: [
                {
                  heading: ".dockerignore Discipline",
                  body:
                    "Omitting .dockerignore ships hundreds of MB of .git history, .venv packages, and local PDF corpora into Docker's build context on every build."
                },
                {
                  heading: "Fail-Fast Configuration Validation",
                  body:
                    "Validating all required environment variables via pydantic-settings at startup crashes loudly on misconfiguration at boot instead of throwing NoneType errors on the first user query."
                }
              ],
              resources: [
                "Docker Official Docs — Multi-Stage Builds & .dockerignore",
                "Pydantic Settings (BaseSettings) Documentation",
                "FastAPI Deployment & Health Check Patterns"
              ]
            }
          ]
        }
      ]
    },
    {
      id: "llm-gateway",
      index: "02",
      title: "Production LLM Gateway: Semantic Caching, Routing & Guardrails",
      shortTitle: "Production LLM Gateway",
      status: "upcoming",
      duration: "upcoming sprint",
      summary:
        "High-throughput LLM proxy featuring semantic vector caching, cost/latency-aware multi-provider routing with fallbacks, input/output PII & prompt-injection guardrails, and per-tenant rate limiting.",
      knowledgeFile: "./knowledge/llm-gateway.md",
      knowledgeFallback: "../knowledge/llm-gateway.md",
      phases: []
    },
    {
      id: "mcp-agent",
      index: "03",
      title: "Sandboxed MCP Agent with HITL & Offline Deterministic Tests",
      shortTitle: "Sandboxed MCP Agent",
      status: "upcoming",
      duration: "upcoming sprint",
      summary:
        "Tool-calling agent built on the Model Context Protocol (MCP) with isolated container execution sandboxes, human-in-the-loop approval checkpoints for sensitive actions, and deterministic offline trajectory tests.",
      knowledgeFile: "./knowledge/mcp-agent.md",
      knowledgeFallback: "../knowledge/mcp-agent.md",
      phases: []
    },
    {
      id: "fine-tuning-vllm",
      index: "04",
      title: "Task-Specific Fine-Tuning & Self-Hosted Inference (QLoRA + vLLM)",
      shortTitle: "QLoRA Fine-Tuning & vLLM",
      status: "upcoming",
      duration: "upcoming sprint",
      summary:
        "End-to-end domain adaptation pipeline covering dataset curation & filtering, QLoRA adapter training, head-to-head evaluation against frontier APIs, and continuous-batching vLLM deployment.",
      knowledgeFile: "./knowledge/fine-tuning-vllm.md",
      knowledgeFallback: "../knowledge/fine-tuning-vllm.md",
      phases: []
    },
    {
      id: "voice-ai-agent",
      index: "05",
      title: "Real-Time Streaming Voice AI Agent with Barge-In",
      shortTitle: "Streaming Voice AI Agent",
      status: "upcoming",
      duration: "upcoming sprint",
      summary:
        "Sub-500ms full-duplex voice agent streaming WebRTC/WebSocket audio through VAD + streaming STT, incremental LLM token generation, chunked TTS synthesis, and instant user barge-in cancellation.",
      knowledgeFile: "./knowledge/voice-ai-agent.md",
      knowledgeFallback: "../knowledge/voice-ai-agent.md",
      phases: []
    }
  ]
};
