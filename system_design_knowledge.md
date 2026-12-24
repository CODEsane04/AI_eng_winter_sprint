# System Design Knowledge Base — Project 01: Enterprise Multimodal RAG Engine

A living engineering reference built day by day alongside the **10-Day Enterprise Multimodal RAG Engine with a CI/CD Evaluation Gate** sprint. Every architecture decision, failure mode, and latency/cost trade-off explored during implementation is logged here for fast revision on desktop and mobile.

---

## How This Knowledge Base Is Structured

Each concept entry added during the sprint follows a strict 4-part template so you can revise both **general systems engineering principles** (for interviews and future projects) and **project-specific implementation choices**:

```markdown
## [Day X] Concept Title

### The General Concept
Project-independent explanation of how the pattern, primitive, or mechanism works in production software and AI systems.

### How It Applies to This Project
Concrete mapping to the Multimodal RAG Engine (data flows, schemas, services, latency/memory budgets).

### Key Trade-offs & Pitfalls
- Concise bullets covering what breaks under load, common traps, and how to defend against them.
```

---

## [Day 0] Architecture Overview — The Three Decoupled Planes

### The General Concept
Production AI systems should never be built as a single monolithic script that parses documents, answers live traffic, and runs evaluations in the same execution path. Each workload has fundamentally different **execution models**, **scaling profiles**, and **failure tolerances**:

1. **Offline Data / Ingestion Plane (Batch / Async Workers):** High-throughput, bursty compute and I/O work that transforms raw source artifacts into indexed, query-ready state. Optimized for *idempotency*, *memory safety*, and *cost control* rather than millisecond latency.
2. **Online Serving / Query Plane (Low-Latency Request-Response / Streaming):** Latency-sensitive user-facing service operating under a strict p95 SLA. Optimized for *pre-warmed singletons*, *non-blocking concurrency*, *bounded timeouts*, and *graceful degradation*.
3. **Evaluation & CI Control Plane (Automated Regression Gate):** Offline quality verification wired into source control (Pull Requests) to catch silent regressions in retrieval recall, grounding, or abstention before code reaches production.

```text
+-------------------------------------------------------------------------+
| 1. OFFLINE INGESTION PLANE (Batch / Async Workers)                      |
| Raw PDFs -> SHA-256 Manifest -> Docling IR -> Multimodal Chunks         |
|          -> Batch Dense + Sparse BM25 Upsert -> Qdrant                  |
+------------------------------------+------------------------------------+
                                     | Indexed Vectors + Payloads
                                     v
+-------------------------------------------------------------------------+
| 2. ONLINE QUERY PLANE (Low-Latency FastAPI + SSE)                       |
| User Query -> Pre-Filtered Hybrid RRF (Top-25) -> Cross-Encoder (Top-5) |
|            -> Abstention Gate -> Grounded LLM + rapidfuzz Verifier      |
|            -> Typed SSE Stream (sources -> token -> verification)       |
+------------------------------------+------------------------------------+
                                     | Evaluated Against Golden Dataset
                                     v
+-------------------------------------------------------------------------+
| 3. EVALUATION & CI CONTROL PLANE (GitHub Actions PR Gate)               |
| Tier 1: ruff + mypy + mocked pytest (<45s, $0)                          |
| Tier 2: 20-Q Stratified Eval (Recall@5, Faithfulness, Abstention)       |
|         -> PR Comment Table -> sys.exit(1) on Regression                |
+-------------------------------------------------------------------------+
```

### How It Applies to This Project

| Plane | Responsibility in This RAG Engine | Execution Model | Primary Bottleneck |
|---|---|---|---|
| **1. Offline Ingestion Plane** | Parse messy financial/technical PDFs (Docling), preserve tables & crop charts, generate contextual chunks + VLM chart JSON + table summaries, compute dense + sparse vectors, upsert idempotently (`uuid5`) | Batch / Async worker triggered on new or changed file hashes | Vision LLM rate limits (`429`), PDF layout parsing CPU/RAM |
| **2. Online Query Plane** | Metadata pre-filtered hybrid RRF retrieval, Cross-Encoder reranking (`asyncio.to_thread`), abstention short-circuiting (`tau`), strict Pydantic citations, deterministic `rapidfuzz` quote verification, phased SSE streaming + Langfuse spans | Low-latency FastAPI service with `lifespan`-initialized singletons | Network round trips, reranker CPU event-loop blocking, LLM TTFT |
| **3. Evaluation & CI Control Plane** | 50-question stratified golden dataset, decoupled retrieval math (`Recall@5`, `MRR`, `nDCG@5`), LLM-as-a-Judge faithfulness & abstention checks, automated GitHub Actions PR merge gate | Automated CI workflows triggered on push and Pull Requests | Eval API cost, judge non-determinism, CI runner cold-start time |

### Key Trade-offs & Pitfalls
- **Coupling ingestion with live queries:** Parsing PDFs or computing heavy document embeddings synchronously inside the user-facing API thread starves request workers and causes cascading timeouts.
- **Skipping the Intermediate Representation (IR):** Piping raw PDF extraction straight into Qdrant forces you to re-parse every page and re-pay VLM credits whenever you tweak chunk size or swap embedding models.
- **Conflating retrieval and generation failures:** Without decoupled evaluation metrics, engineers waste hours tweaking prompts when the real bug is that the right table or chart chunk never made it into Top-5.
- **Unchecked prompt edits:** In probabilistic LLM pipelines, a small prompt change can silently drop table reasoning or abstention accuracy by 15% unless gated by automated CI exit codes.

---

<!-- New entries will be appended automatically below as each Day (Day 1 -> Day 10) is built and verified. -->
