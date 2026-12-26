window.PORTFOLIO_DATA = {
  hubTitle: "ai_eng_roadmap",
  hubSubtitle:
    "Two core engineering tracks · interactive checklists, verified reading lists & system design notes",
  tracks: [
    {
      id: "ai-engineering",
      index: "01",
      title: "AI Engineering Core Track",
      shortTitle: "AI Engineering",
      tagline:
        "5 production AI systems sprints — Multimodal RAG, LLM Gateway, MCP Agents, Fine-Tuning & Voice AI",
      badge: "5 projects",
      status: "in_progress",
      minimumPathIds: [],
      essentialReadings: []
    },
    {
      id: "agentic-ai",
      index: "02",
      title: "Agentic AI Core Track",
      shortTitle: "Agentic AI",
      tagline:
        "13 projects across 6 phases — Agent Memory, Multi-Agent Systems, Context Engineering, Harnesses, Durable Loops & Self-Improvement",
      badge: "13 projects · 6 phases",
      status: "in_progress",
      minimumPathIds: [
        "agentic-p1",
        "agentic-p3",
        "agentic-p6",
        "agentic-p7",
        "agentic-p10",
        "agentic-p13"
      ],
      essentialReadings: [
        {
          id: "ess-1",
          title: "Building effective agents (Anthropic)",
          url: "https://www.anthropic.com/engineering/building-effective-agents",
          extraLinks: [],
          note:
            "Workflows vs agents, orchestrator-workers, evaluator-optimizer. Notes that some tooling has since changed, but the core architectural patterns hold.",
          mustRead: true,
          tags: ["Anthropic", "Foundations", "Patterns"]
        },
        {
          id: "ess-2",
          title: "Effective context engineering for AI agents (Anthropic)",
          url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
          extraLinks: [],
          note: "Context rot, attention budget, and just-in-time retrieval.",
          mustRead: true,
          tags: ["Anthropic", "Context"]
        },
        {
          id: "ess-3",
          title: "Context Engineering for AI Agents: Lessons from Building Manus",
          url: "https://manus.im/en/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus",
          extraLinks: [],
          note: "KV-cache hit rate discipline, append-only context, tool masking, and file system as externalized memory.",
          mustRead: true,
          tags: ["Manus", "Context", "KV-Cache"]
        },
        {
          id: "ess-4",
          title: "How we built our multi-agent research system (Anthropic)",
          url: "https://www.anthropic.com/engineering/multi-agent-research-system",
          extraLinks: [],
          note: "Lead agent plus parallel subagents, effort scaling, evaluation, and production reliability.",
          mustRead: true,
          tags: ["Anthropic", "Multi-Agent"]
        },
        {
          id: "ess-5",
          title: "Don’t Build Multi-Agents (Cognition)",
          url: "https://cognition.ai/blog/dont-build-multi-agents",
          extraLinks: [],
          note: "Why sharing full traces matters and actions carry implicit decisions; read together with Cognition's April 2026 follow-up under P4.",
          mustRead: true,
          tags: ["Cognition", "Multi-Agent"]
        },
        {
          id: "ess-6",
          title: "Effective harnesses for long-running agents (Anthropic)",
          url: "https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents",
          extraLinks: [],
          note: "Initializer plus worker coding agent pattern, feature list JSON, progress file, and multi-session handoffs.",
          mustRead: true,
          tags: ["Anthropic", "Harness", "Long-Running"]
        },
        {
          id: "ess-7",
          title: "How to Build an Agent (Thorsten Ball)",
          url: "https://ampcode.com/notes/how-to-build-an-agent",
          extraLinks: [],
          note: "An agent loop plus three tools, built in about 400 lines of Go.",
          mustRead: true,
          tags: ["Harness", "From Scratch"]
        },
        {
          id: "ess-8",
          title: "Of course you can build dynamic AI agents with Temporal (Temporal)",
          url: "https://temporal.io/blog/of-course-you-can-build-dynamic-ai-agents-with-temporal",
          extraLinks: [],
          note: "Why deterministic workflow code still allows non-deterministic agent decisions and crash-proof checkpointed activities.",
          mustRead: true,
          tags: ["Temporal", "Durable Execution"]
        }
      ]
    }
  ],
  projects: [
    {
      id: "multimodal-rag",
      trackId: "ai-engineering",
      phaseGroupId: "ai-core",
      phaseGroupTitle: "Core Production Sprints",
      phaseGroupOrder: 1,
      index: "01",
      title: "Enterprise Multimodal RAG Engine with CI/CD Eval Gate",
      shortTitle: "Multimodal RAG Engine",
      status: "in_progress",
      duration: "10-day sprint",
      isMinimumPath: false,
      summary:
        "Production multimodal RAG engine for messy financial filings and technical PDFs—combining layout-aware Docling parsing, multi-vector table/chart indexing, hybrid Qdrant RRF + Cross-Encoder reranking, deterministic rapidfuzz citation verification, SSE streaming, Langfuse spans, and a two-tier GitHub Actions eval gate.",
      knowledgeFile: "./system_design_knowledge.md",
      knowledgeFallback: "../system_design_knowledge.md",
      readingList: [
        {
          id: "rag-r1",
          title: "IBM Docling Official Documentation",
          url: "https://docling-project.github.io/docling/",
          extraLinks: [],
          note: "Day 1: Focus on DocumentConverter, layout-aware reading order, Markdown/HTML table export, and picture extraction.",
          mustRead: true,
          tags: ["Day 1", "Parsing", "Docs"]
        },
        {
          id: "rag-r2",
          title: "Anthropic Engineering — Contextual Retrieval",
          url: "https://www.anthropic.com/news/contextual-retrieval",
          extraLinks: [],
          note: "Days 2–4: Read in full; motivates contextual chunk breadcrumbs, hybrid BM25 + dense search, and reranking.",
          mustRead: true,
          tags: ["Day 2", "Anthropic", "Retrieval"]
        },
        {
          id: "rag-r3",
          title: "Qdrant Official Docs — Hybrid Queries",
          url: "https://qdrant.tech/documentation/concepts/hybrid-queries/",
          extraLinks: [
            {
              label: "Payload Indexes",
              url: "https://qdrant.tech/documentation/concepts/indexing/#payload-index"
            }
          ],
          note: "Day 3: Named dense + sparse BM25 vectors, Reciprocal Rank Fusion (RRF), and metadata payload indexes for pre-filtering.",
          mustRead: true,
          tags: ["Day 3", "Qdrant", "Docs"]
        },
        {
          id: "rag-r4",
          title: "Sentence-Transformers Docs — Retrieve & Re-Rank",
          url: "https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html",
          extraLinks: [],
          note: "Day 4: Two-stage Bi-Encoder recall + Cross-Encoder precision architecture.",
          mustRead: false,
          tags: ["Day 4", "Reranking", "Docs"]
        },
        {
          id: "rag-r5",
          title: "FastAPI Docs — Lifespan Events & Dependency Injection",
          url: "https://fastapi.tiangolo.com/advanced/events/",
          extraLinks: [],
          note: "Day 0 & Day 4: Initialize heavy clients and ML models once at startup and inject via Depends().",
          mustRead: true,
          tags: ["Day 0", "Day 4", "FastAPI"]
        },
        {
          id: "rag-r6",
          title: "Eugene Yan — Patterns for Building LLM-based Systems & Products",
          url: "https://eugeneyan.com/writing/llm-patterns/",
          extraLinks: [],
          note: "Day 5: Focus on guardrails, grounding, citation verification, and abstention patterns.",
          mustRead: true,
          tags: ["Day 5", "Guardrails", "Grounding"]
        },
        {
          id: "rag-r7",
          title: "Langfuse Python SDK Docs (@observe & Trace Spans)",
          url: "https://langfuse.com/docs/sdk/python/decorators",
          extraLinks: [
            {
              label: "MDN: Server-Sent Events",
              url: "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events"
            }
          ],
          note: "Day 6: Span-level latency/cost profiling across retrieval, rerank, LLM TTFT, and verification plus SSE streaming.",
          mustRead: false,
          tags: ["Day 6", "Observability", "SSE"]
        },
        {
          id: "rag-r8",
          title: "Hamel Husain — Your AI Product Needs Evals",
          url: "https://hamel.dev/blog/posts/evals/",
          extraLinks: [],
          note: "Day 7: Error analysis and building stratified golden evaluation datasets.",
          mustRead: true,
          tags: ["Day 7", "Evals"]
        },
        {
          id: "rag-r9",
          title: "DeepEval Official Documentation",
          url: "https://docs.confident-ai.com/",
          extraLinks: [
            {
              label: "RAGAS Docs",
              url: "https://docs.ragas.io/"
            }
          ],
          note: "Day 8: Faithfulness, Answer Relevancy, and Contextual Recall metric formulas for automated generation benchmarks.",
          mustRead: false,
          tags: ["Day 8", "Evals", "Docs"]
        },
        {
          id: "rag-r10",
          title: "GitHub Official Docs — Understanding & Quickstart for GitHub Actions",
          url: "https://docs.github.com/en/actions/get-started/understand-github-actions",
          extraLinks: [
            {
              label: "Quickstart",
              url: "https://docs.github.com/en/actions/get-started/quickstart"
            }
          ],
          note: "Day 9: Triggers, ephemeral runners, secrets, path filters, dependency caching, and non-zero exit-code PR gates.",
          mustRead: true,
          tags: ["Day 9", "CI/CD", "Docs"]
        },
        {
          id: "rag-r11",
          title: "Docker Official Docs — Multi-Stage Builds & Pydantic Settings",
          url: "https://docs.docker.com/build/building/multi-stage/",
          extraLinks: [
            {
              label: "Pydantic Settings",
              url: "https://docs.pydantic.dev/latest/concepts/pydantic_settings/"
            }
          ],
          note: "Day 10: Slim non-root containers, .dockerignore discipline, and fail-fast BaseSettings validation.",
          mustRead: false,
          tags: ["Day 10", "Docker", "Docs"]
        }
      ],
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
      trackId: "ai-engineering",
      phaseGroupId: "ai-core",
      phaseGroupTitle: "Core Production Sprints",
      phaseGroupOrder: 1,
      index: "02",
      title: "Production LLM Gateway: Semantic Caching, Routing & Guardrails",
      shortTitle: "Production LLM Gateway",
      status: "upcoming",
      duration: "upcoming sprint",
      isMinimumPath: false,
      summary:
        "High-throughput LLM proxy featuring semantic vector caching, cost/latency-aware multi-provider routing with fallbacks, input/output PII & prompt-injection guardrails, and per-tenant rate limiting.",
      knowledgeFile: "./knowledge/llm-gateway.md",
      knowledgeFallback: "../knowledge/llm-gateway.md",
      readingList: [],
      phases: []
    },
    {
      id: "mcp-agent",
      trackId: "ai-engineering",
      phaseGroupId: "ai-core",
      phaseGroupTitle: "Core Production Sprints",
      phaseGroupOrder: 1,
      index: "03",
      title: "Sandboxed MCP Agent with HITL & Offline Deterministic Tests",
      shortTitle: "Sandboxed MCP Agent",
      status: "upcoming",
      duration: "upcoming sprint",
      isMinimumPath: false,
      summary:
        "Tool-calling agent built on the Model Context Protocol (MCP) with isolated container execution sandboxes, human-in-the-loop approval checkpoints for sensitive actions, and deterministic offline trajectory tests.",
      knowledgeFile: "./knowledge/mcp-agent.md",
      knowledgeFallback: "../knowledge/mcp-agent.md",
      readingList: [],
      phases: []
    },
    {
      id: "fine-tuning-vllm",
      trackId: "ai-engineering",
      phaseGroupId: "ai-core",
      phaseGroupTitle: "Core Production Sprints",
      phaseGroupOrder: 1,
      index: "04",
      title: "Task-Specific Fine-Tuning & Self-Hosted Inference (QLoRA + vLLM)",
      shortTitle: "QLoRA Fine-Tuning & vLLM",
      status: "upcoming",
      duration: "upcoming sprint",
      isMinimumPath: false,
      summary:
        "End-to-end domain adaptation pipeline covering dataset curation & filtering, QLoRA adapter training, head-to-head evaluation against frontier APIs, and continuous-batching vLLM deployment.",
      knowledgeFile: "./knowledge/fine-tuning-vllm.md",
      knowledgeFallback: "../knowledge/fine-tuning-vllm.md",
      readingList: [],
      phases: []
    },
    {
      id: "voice-ai-agent",
      trackId: "ai-engineering",
      phaseGroupId: "ai-core",
      phaseGroupTitle: "Core Production Sprints",
      phaseGroupOrder: 1,
      index: "05",
      title: "Real-Time Streaming Voice AI Agent with Barge-In",
      shortTitle: "Streaming Voice AI Agent",
      status: "upcoming",
      duration: "upcoming sprint",
      isMinimumPath: false,
      summary:
        "Sub-500ms full-duplex voice agent streaming WebRTC/WebSocket audio through VAD + streaming STT, incremental LLM token generation, chunked TTS synthesis, and instant user barge-in cancellation.",
      knowledgeFile: "./knowledge/voice-ai-agent.md",
      knowledgeFallback: "../knowledge/voice-ai-agent.md",
      readingList: [],
      phases: []
    },
    {
      id: "agentic-p1",
      trackId: "agentic-ai",
      phaseGroupId: "agentic-phase-1",
      phaseGroupTitle: "Phase 1 · Agent Memory (~3 weeks)",
      phaseGroupOrder: 1,
      index: "P1",
      title: "Memory System From Scratch (No Memory Libraries)",
      shortTitle: "Memory System From Scratch",
      status: "upcoming",
      duration: "~1.5 weeks",
      isMinimumPath: true,
      summary:
        "Build working, episodic, semantic, and procedural memory stores from scratch in Python + Pydantic + SQLite/sqlite-vec (or Postgres + pgvector) with an extract-dedupe-merge-conflict write path, relevance/recency/importance hybrid retrieval, expiry/forgetting, and a LongMemEval-S benchmark beating full-context and plain-RAG baselines.",
      knowledgeFile: null,
      knowledgeFallback: null,
      readingList: [
        {
          id: "ap1-r1",
          title: "Cognitive Architectures for Language Agents (CoALA)",
          url: "https://arxiv.org/pdf/2309.02427",
          extraLinks: [],
          note: "The working / episodic / semantic / procedural taxonomy your stores should follow.",
          mustRead: true,
          tags: ["Paper", "Taxonomy"]
        },
        {
          id: "ap1-r2",
          title: "Generative Agents (Stanford/Google)",
          url: "https://arxiv.org/pdf/2304.03442",
          extraLinks: [],
          note: "The recency + importance + relevance retrieval score and the reflection mechanism.",
          mustRead: true,
          tags: ["Paper", "Retrieval"]
        },
        {
          id: "ap1-r3",
          title: "LongMemEval Paper (ICLR 2025)",
          url: "https://arxiv.org/abs/2410.10813",
          extraLinks: [
            {
              label: "Code & Data",
              url: "https://github.com/xiaowu0162/LongMemEval"
            },
            {
              label: "Project Page",
              url: "https://xiaowu0162.github.io/long-mem-eval/"
            }
          ],
          note: "Your eval target (ICLR 2025). Note the finding that storing history by round beat storing by session.",
          mustRead: true,
          tags: ["Paper", "Benchmark", "ICLR 2025"]
        },
        {
          id: "ap1-r4",
          title: "LoCoMo",
          url: "https://arxiv.org/abs/2402.17753",
          extraLinks: [],
          note: "The other standard long-conversation memory benchmark.",
          mustRead: false,
          tags: ["Paper", "Benchmark"]
        },
        {
          id: "ap1-r5",
          title: "When Does Memory Help? (MERIT)",
          url: "https://arxiv.org/abs/2609.05441",
          extraLinks: [],
          note: "Preprint: cost-aware evaluation of whether memory changes agent actions.",
          mustRead: false,
          tags: ["Preprint", "Eval"]
        },
        {
          id: "ap1-r6",
          title: "MemoryArena",
          url: "https://www.arxiv.org/pdf/2602.16313",
          extraLinks: [],
          note: "Preprint: why LoCoMo-style recall scores don’t transfer to agentic tasks.",
          mustRead: false,
          tags: ["Preprint", "Benchmark"]
        },
        {
          id: "ap1-r7",
          title: "Stanford CS329Z Lecture 7: Agent Memory",
          url: "https://web.stanford.edu/class/cs329z/slides/lecture07.pdf",
          extraLinks: [],
          note: "University lecture slides covering memory types and architectures (Zep, MemoryOS).",
          mustRead: false,
          tags: ["Slides", "Stanford"]
        },
        {
          id: "ap1-r8",
          title: "[Video course] Long-Term Agentic Memory with LangGraph",
          url: "https://www.deeplearning.ai/short-courses/long-term-agentic-memory-with-langgraph/",
          extraLinks: [],
          note: "DeepLearning.AI, Harrison Chase (~1 hour). Semantic, episodic, and procedural memory in an email agent.",
          mustRead: false,
          tags: ["Video", "Course", "DeepLearning.AI"]
        },
        {
          id: "ap1-r9",
          title: "Zep Temporal Knowledge Graph Paper (Stretch)",
          url: "https://arxiv.org/pdf/2501.13956",
          extraLinks: [],
          note: "Stretch reading on temporal knowledge graphs for agent memory.",
          mustRead: false,
          tags: ["Paper", "Stretch", "Knowledge Graph"]
        }
      ],
      phases: [
        {
          id: "ap1-phase-1",
          title: "Build Plan · CoALA Memory Engine & LongMemEval-S",
          days: [
            {
              id: "ap1-s1",
              label: "Step 1",
              title: "CoALA Store Schema & Storage Engine",
              deliverable: "Typed Pydantic stores on SQLite + sqlite-vec (or Postgres + pgvector)",
              keySkill: "CoALA taxonomy & round-level storage",
              tasks: [
                {
                  id: "ap1-t1",
                  text: "Model working, episodic, semantic, and procedural memory records with strict Pydantic schemas",
                  detail:
                    "Include timestamps, confidence/importance scores, TTL/expiry metadata, and source round pointers (storing by round beats storing by session per LongMemEval)."
                },
                {
                  id: "ap1-t2",
                  text: "Stand up local SQLite + sqlite-vec (or Postgres + pgvector) storage with full-text + vector indexes",
                  detail:
                    "Keep zero memory framework dependencies so every write, merge, and retrieval score is transparent and debuggable."
                },
                {
                  id: "ap1-t3",
                  text: "Build full-context and plain-RAG baseline harnesses with token/cost logging",
                  detail:
                    "Follow the roadmap rule: baseline first, log tokens and USD per question on every run."
                }
              ],
              systemDesign: [
                {
                  heading: "CoALA Four-Store Taxonomy",
                  body:
                    "CoALA splits agent memory into short-term working memory plus episodic (events/traces), semantic (facts/preferences), and procedural (rules/skills) long-term stores. Keeping stores separate prevents transient events from silently mutating agent behavior."
                }
              ],
              tradeoffs: [
                {
                  heading: "Procedural Writes Are High Risk",
                  body:
                    "Writing bad facts to semantic memory causes local errors; writing bad instructions to procedural memory systematically corrupts every future run. Isolate procedural writes behind stricter gates."
                }
              ],
              resources: [
                "CoALA paper (arXiv:2309.02427)",
                "Stanford CS329Z Lecture 7: Agent Memory"
              ]
            },
            {
              id: "ap1-s2",
              label: "Step 2",
              title: "Write Path, Hybrid Read Path & Forgetting",
              deliverable: "Extract-dedupe-merge pipeline + scored hybrid retriever",
              keySkill: "Conflict resolution & composite retrieval scoring",
              tasks: [
                {
                  id: "ap1-t4",
                  text: "Implement the write path: extract -> dedupe -> merge -> resolve conflicts",
                  detail:
                    "Handle knowledge updates (superseding stale facts with timestamps instead of storing contradictory duplicates)."
                },
                {
                  id: "ap1-t5",
                  text: "Implement hybrid retrieval scored by relevance, recency, and importance",
                  detail:
                    "Combine lexical + dense similarity with exponential recency decay and Generative Agents-style importance weighting."
                },
                {
                  id: "ap1-t6",
                  text: "Add expiry, decay, and explicit forgetting policies",
                  detail:
                    "Support TTL expiration and tombstone/pruning jobs so stale or superseded memories stop polluting retrieval."
                }
              ],
              systemDesign: [
                {
                  heading: "Write-Time Conflict Resolution",
                  body:
                    "Append-only memory stores fail on knowledge updates ('I moved from NYC to SF'). Comparing extracted facts against existing semantic entries and explicitly superseding outdated records preserves temporal truth."
                }
              ],
              tradeoffs: [
                {
                  heading: "Round vs. Session Granularity",
                  body:
                    "LongMemEval demonstrated that indexing memory by conversation round outperforms coarse session summaries for pinpoint multi-session reasoning, at the cost of higher index volume."
                }
              ],
              resources: [
                "Generative Agents (arXiv:2304.03442)",
                "Long-Term Agentic Memory with LangGraph"
              ]
            },
            {
              id: "ap1-s3",
              label: "Step 3",
              title: "LongMemEval-S Evaluation & Cost Accounting",
              deliverable: "LongMemEval-S slice benchmark + cost-per-question table + failure log",
              keySkill: "Cost-aware memory evaluation",
              tasks: [
                {
                  id: "ap1-t7",
                  text: "Run your memory system against full-context and plain-RAG baselines on a LongMemEval-S slice",
                  detail:
                    "Cover all five LongMemEval dimensions: extraction, multi-session reasoning, knowledge updates, temporal reasoning, and abstention."
                },
                {
                  id: "ap1-t8",
                  text: "Publish a cost-per-question comparison table and failure log",
                  detail:
                    "Measure accuracy, prompt/completion tokens, latency, and USD per question; log concrete failure modes (false merges, missed temporal updates, wrong abstentions)."
                }
              ],
              systemDesign: [
                {
                  heading: "Why Recall Benchmarks Alone Aren't Enough",
                  body:
                    "MemoryArena and MERIT show high LoCoMo recall doesn't guarantee better multi-session agent actions. Accounting for token cost and abstention accuracy keeps memory systems honest."
                }
              ],
              tradeoffs: [
                {
                  heading: "Extraction LLM Cost vs. Query-Time Savings",
                  body:
                    "Spending cheap-model tokens on write-time extraction pays off only when it beats full-context accuracy or meaningfully slashes repeat query-time prompt cost."
                }
              ],
              resources: [
                "LongMemEval (arXiv:2410.10813)",
                "MERIT (arXiv:2609.05441) & MemoryArena (arXiv:2602.16313)"
              ]
            }
          ]
        }
      ]
    },
    {
      id: "agentic-p2",
      trackId: "agentic-ai",
      phaseGroupId: "agentic-phase-1",
      phaseGroupTitle: "Phase 1 · Agent Memory (~3 weeks)",
      phaseGroupOrder: 1,
      index: "P2",
      title: "Agent-Managed Memory (MemGPT/Letta) & File-Based Memory",
      shortTitle: "Agent-Managed & File Memory",
      status: "upcoming",
      duration: "~1.5 weeks",
      isMinimumPath: false,
      summary:
        "Build a MemGPT/Letta-style self-edited memory agent with explicit append/search/evict tools under a strict token budget, then build a plain-folder Markdown file-memory alternative and compare both on a task-level eval measuring whether memory actually changes actions.",
      knowledgeFile: null,
      knowledgeFallback: null,
      readingList: [
        {
          id: "ap2-r1",
          title: "MemGPT: Towards LLMs as Operating Systems (Berkeley)",
          url: "https://arxiv.org/abs/2310.08560v2",
          extraLinks: [],
          note: "Virtual context management and self-edited memory.",
          mustRead: true,
          tags: ["Paper", "MemGPT"]
        },
        {
          id: "ap2-r2",
          title: "[Video course] LLMs as Operating Systems: Agent Memory",
          url: "https://deeplearning.ai/short-courses/llms-as-operating-systems-agent-memory",
          extraLinks: [],
          note: "DeepLearning.AI, taught by the Letta founders who wrote MemGPT (~80 minutes).",
          mustRead: true,
          tags: ["Video", "Course", "DeepLearning.AI", "Letta"]
        },
        {
          id: "ap2-r3",
          title: "Harnessing Claude’s intelligence: 3 patterns (Anthropic)",
          url: "https://claude.com/ja/resources/articles/harnessing-claudes-intelligence",
          extraLinks: [],
          note: "Source of the memory-folder result (lifted BrowseComp-Plus accuracy from 60.4% to 67.2%). URL has a /ja/ path but text is English; change locale if needed.",
          mustRead: true,
          tags: ["Anthropic", "File Memory"]
        },
        {
          id: "ap2-r4",
          title: "MemoryAgentBench",
          url: "https://arxiv.org/html/2507.05257v3",
          extraLinks: [],
          note: "Compares MemGPT-style, long-context, and RAG memory agents.",
          mustRead: false,
          tags: ["Paper", "Benchmark"]
        },
        {
          id: "ap2-r5",
          title: "MIRIX (Stretch)",
          url: "https://arxiv.org/pdf/2507.07957",
          extraLinks: [],
          note: "Preprint: a six-type memory design with manager agents. Stretch.",
          mustRead: false,
          tags: ["Preprint", "Stretch"]
        },
        {
          id: "ap2-r6",
          title: "Data Management for Agentic Memory (VLDB, Stretch)",
          url: "https://www.vldb.org/pvldb/vol19/p4888-li.pdf",
          extraLinks: [],
          note: "VLDB survey of memory operators and systems. Stretch.",
          mustRead: false,
          tags: ["Paper", "Survey", "Stretch"]
        }
      ],
      phases: [
        {
          id: "ap2-phase-1",
          title: "Build Plan · Self-Edited DB Memory vs. File Memory",
          days: [
            {
              id: "ap2-s1",
              label: "Step 1",
              title: "MemGPT/Letta-Style Self-Edited Memory Agent",
              deliverable: "Agent loop with core memory block + archival tools under token budget",
              keySkill: "Virtual context management & memory eviction",
              tasks: [
                {
                  id: "ap2-t1",
                  text: "Implement core working-memory blocks plus explicit memory tools (append, search_archive, evict)",
                  detail:
                    "Let the agent itself decide what stays pinned in active context versus paged out to archival storage."
                },
                {
                  id: "ap2-t2",
                  text: "Enforce a hard token budget with automated pressure warnings before overflow",
                  detail:
                    "Trigger memory-flushing warnings when core context approaches budget so important state is evicted cleanly rather than truncated."
                }
              ],
              systemDesign: [
                {
                  heading: "LLMs as Operating Systems",
                  body:
                    "MemGPT models the context window like RAM and external storage like disk, giving the agent explicit paging tools to swap state in and out rather than relying solely on passive RAG retrieval."
                }
              ],
              tradeoffs: [
                {
                  heading: "Agent-Controlled Writes vs. Pipeline Writes",
                  body:
                    "Tool-driven memory lets the agent store nuanced intent and plans, but consumes extra tool-call turns and can fail if weaker models forget to evict or search."
                }
              ],
              resources: [
                "MemGPT paper (arXiv:2310.08560v2)",
                "DeepLearning.AI Letta Course"
              ]
            },
            {
              id: "ap2-s2",
              label: "Step 2",
              title: "File-Based Memory Folder Implementation",
              deliverable: "Agent reading/writing structured Markdown notes in a memory folder",
              keySkill: "Filesystem-as-memory architecture",
              tasks: [
                {
                  id: "ap2-t3",
                  text: "Build a second agent variant whose memory is strictly a folder of notes read/written via file tools",
                  detail:
                    "Give the agent list/read/write/grep tools over a dedicated notes directory with zero vector database."
                },
                {
                  id: "ap2-t4",
                  text: "Add structured naming conventions and index/summary notes to keep directory navigation fast",
                  detail:
                    "Prevent unbounded note sprawl so the agent can locate prior findings in 1–2 file lookups."
                }
              ],
              systemDesign: [
                {
                  heading: "Why Plain File Memory Is a Serious Contender",
                  body:
                    "Anthropic reported that a simple memory folder lifted BrowseComp-Plus accuracy from 60.4% to 67.2%. Models trained heavily on codebases excel at navigating, grepping, and editing structured files."
                }
              ],
              tradeoffs: [
                {
                  heading: "Vector DB vs. File Folder Scaling",
                  body:
                    "File memory is transparent, human-editable, and zero-infra for tens to hundreds of notes; vector DBs pull ahead when searching thousands of unstructured records semantically."
                }
              ],
              resources: [
                "Anthropic: Harnessing Claude's intelligence: 3 patterns"
              ]
            },
            {
              id: "ap2-s3",
              label: "Step 3",
              title: "Action-Level Head-to-Head Eval (DB vs. File)",
              deliverable: "Task-level benchmark & decision matrix (when DB beats files)",
              keySkill: "Action-impact evaluation beyond QA recall",
              tasks: [
                {
                  id: "ap2-t5",
                  text: "Design a multi-session task eval testing whether memory changes agent actions (not only recall QA)",
                  detail:
                    "Measure task completion, wasted tool calls, tokens, and cost across both the DB-backed and file-backed variants."
                },
                {
                  id: "ap2-t6",
                  text: "Document crisp architectural guidelines on when DB memory beats file memory",
                  detail:
                    "Capture failure modes from both approaches in your failure log (e.g., stale notes, bad grep queries, missed vector hits)."
                }
              ],
              systemDesign: [
                {
                  heading: "Task-Level vs. Recall-Level Evals",
                  body:
                    "Retrieving a fact in isolation is easy; using stored memory to avoid repeating a failed tool call or adapt a workflow across sessions is what production agents actually need."
                }
              ],
              tradeoffs: [
                {
                  heading: "Latency & Tool-Turn Overhead",
                  body:
                    "File browsing takes extra sequential tool turns; vector search retrieves in one hop but obscures full context behind chunk boundaries."
                }
              ],
              resources: [
                "MemoryAgentBench (arXiv:2507.05257v3)"
              ]
            }
          ]
        }
      ]
    },
    {
      id: "agentic-p3",
      trackId: "agentic-ai",
      phaseGroupId: "agentic-phase-2",
      phaseGroupTitle: "Phase 2 · Hard Multi-Agent Systems (~4 weeks)",
      phaseGroupOrder: 2,
      index: "P3",
      title: "Research System: Orchestrator, Parallel Subagents & Verifier",
      shortTitle: "Multi-Agent Research System",
      status: "upcoming",
      duration: "~2 weeks",
      isMinimumPath: true,
      summary:
        "Build an Anthropic-style read-heavy multi-agent research engine in asyncio or LangGraph + Postgres run state: a lead orchestrator that scales effort to query difficulty, parallel subagents passing file references (never raw text) to prevent the telephone game, plus a verifier and citation agent benchmarked against a single-agent baseline.",
      knowledgeFile: null,
      knowledgeFallback: null,
      readingList: [
        {
          id: "ap3-r1",
          title: "How we built our multi-agent research system (Anthropic)",
          url: "https://www.anthropic.com/engineering/multi-agent-research-system",
          extraLinks: [],
          note: "Lead agent plus parallel subagents, effort scaling, evaluation, production reliability.",
          mustRead: true,
          tags: ["Anthropic", "Multi-Agent"]
        },
        {
          id: "ap3-r2",
          title: "How and when to build multi-agent systems (LangChain)",
          url: "https://www.langchain.com/blog/how-and-when-to-build-multi-agent-systems",
          extraLinks: [],
          note: "Reconciles the Anthropic and Cognition posts: read-heavy vs write-heavy tasks.",
          mustRead: true,
          tags: ["LangChain", "Architecture"]
        },
        {
          id: "ap3-r3",
          title: "Don’t Build Multi-Agents (Cognition, June 2025)",
          url: "https://cognition.ai/blog/dont-build-multi-agents",
          extraLinks: [],
          note: "Share full traces, actions carry implicit decisions.",
          mustRead: true,
          tags: ["Cognition", "Multi-Agent"]
        },
        {
          id: "ap3-r4",
          title: "Why Do Multi-Agent LLM Systems Fail? (MAST)",
          url: "https://arxiv.org/abs/2503.13657",
          extraLinks: [],
          note: "The 14-mode failure taxonomy you will use to annotate your own traces.",
          mustRead: false,
          tags: ["Paper", "Failure Taxonomy"]
        },
        {
          id: "ap3-r5",
          title: "Stanford CS329Z Lecture 8: Multi-Agent Systems",
          url: "https://web.stanford.edu/class/cs329z/slides/lecture08.pdf",
          extraLinks: [],
          note: "Centralized, decentralized, and hybrid orchestration patterns and failure modes.",
          mustRead: false,
          tags: ["Slides", "Stanford"]
        },
        {
          id: "ap3-r6",
          title: "Towards a Science of Scaling Agent Systems (Stretch)",
          url: "https://arxiv.org/pdf/2512.08296",
          extraLinks: [],
          note: "Preprint referenced in the Stanford lecture. Stretch.",
          mustRead: false,
          tags: ["Preprint", "Stretch"]
        }
      ],
      phases: [
        {
          id: "ap3-phase-1",
          title: "Build Plan · Orchestrator-Worker Research Engine",
          days: [
            {
              id: "ap3-s1",
              label: "Step 1",
              title: "Lead Orchestrator, Effort Scaling & Postgres Run State",
              deliverable: "Single-agent baseline + lead planner with Postgres run tracking",
              keySkill: "Dynamic effort scaling & structured task briefs",
              tasks: [
                {
                  id: "ap3-t1",
                  text: "Build a single-agent search baseline and log quality, tokens, latency, and cost",
                  detail:
                    "Use the same search tool and model tier so your multi-agent comparison is apples-to-apples."
                },
                {
                  id: "ap3-t2",
                  text: "Build the lead orchestrator in raw asyncio (or LangGraph) with Postgres run-state persistence",
                  detail:
                    "Scale subagent count and tool-call budget dynamically based on query difficulty (simple lookup vs. deep breadth-first synthesis)."
                },
                {
                  id: "ap3-t3",
                  text: "Generate explicit written task briefs per subagent (objective, scope boundaries, output format, stop criteria)",
                  detail:
                    "Prevent duplicate overlapping searches and vague delegation—two classic MAST failure modes."
                }
              ],
              systemDesign: [
                {
                  heading: "Read-Heavy Parallelism Sweet Spot",
                  body:
                    "Anthropic's research system beat a single agent by 90.2% on breadth-first research because independent sub-questions can be explored concurrently in isolated context windows without conflicting state mutations."
                }
              ],
              tradeoffs: [
                {
                  heading: "Token Multiplier vs. Wall-Clock Latency",
                  body:
                    "Multi-agent systems consume significantly more total tokens than a single agent; effort scaling ensures simple queries stay cheap while hard breadth-first queries earn the parallel speedup."
                }
              ],
              resources: [
                "Anthropic: How we built our multi-agent research system",
                "LangChain: How and when to build multi-agent systems"
              ]
            },
            {
              id: "ap3-s2",
              label: "Step 2",
              title: "Artifact Passing, Verifier & Citation Agent",
              deliverable: "File-backed subagent handoffs + verifier + citation grounding pass",
              keySkill: "Avoiding the telephone game via artifact pointers",
              tasks: [
                {
                  id: "ap3-t4",
                  text: "Have parallel subagents write findings to structured files and return concise references to the lead agent",
                  detail:
                    "Pass file paths/IDs instead of summarizing raw facts through multiple LLM hops to avoid the 'telephone game'."
                },
                {
                  id: "ap3-t5",
                  text: "Add a dedicated verifier agent to check coverage gaps, contradictions, and unsupported claims",
                  detail:
                    "Trigger targeted follow-up subagents when verification spots missing evidence."
                },
                {
                  id: "ap3-t6",
                  text: "Add a citation agent that attaches exact source URLs/snippets to every final claim",
                  detail:
                    "Keep synthesis focused on reasoning while isolating citation alignment into a dedicated final pass."
                }
              ],
              systemDesign: [
                {
                  heading: "Eliminating the 'Telephone Game'",
                  body:
                    "When subagents compress findings into prose and the lead agent re-summarizes them, subtle numbers and edge cases evaporate. Externalizing subagent outputs to files lets downstream verifier and citation agents inspect primary artifacts directly."
                }
              ],
              tradeoffs: [
                {
                  heading: "Verification Cost vs. Factual Precision",
                  body:
                    "Running separate verifier and citation passes adds latency and tokens, but catches inter-agent misalignment and hallucinated attributions before user delivery."
                }
              ],
              resources: [
                "Cognition: Don't Build Multi-Agents",
                "MAST paper (arXiv:2503.13657)"
              ]
            },
            {
              id: "ap3-s3",
              label: "Step 3",
              title: "20-Query Breadth-First Benchmark",
              deliverable: "Single-agent vs. multi-agent comparison table + failure log",
              keySkill: "Multi-agent cost/quality/latency benchmarking",
              tasks: [
                {
                  id: "ap3-t7",
                  text: "Curate ~20 breadth-first research queries spanning easy, medium, and deep multi-facet synthesis",
                  detail:
                    "Evaluate both single-agent and multi-agent runs on quality, total tokens, wall-clock latency, and USD cost."
                },
                {
                  id: "ap3-t8",
                  text: "Analyze where multi-agent wins vs. where single-agent is strictly better and log failure traces",
                  detail:
                    "Document concrete cases where extra coordination hurt latency or added zero quality gain."
                }
              ],
              systemDesign: [
                {
                  heading: "Quantified Multi-Agent ROI",
                  body:
                    "Never deploy multi-agent orchestration on intuition. Measuring quality per dollar and wall-clock speedup on a fixed 20-query suite calibrates effort-scaling thresholds empirically."
                }
              ],
              tradeoffs: [
                {
                  heading: "Centralized vs. Decentralized Orchestration",
                  body:
                    "A centralized lead agent simplifies tracing, budgeting, and stop conditions compared to peer-to-peer chatty swarms that loop unpredictably."
                }
              ],
              resources: [
                "Stanford CS329Z Lecture 8: Multi-Agent Systems"
              ]
            }
          ]
        }
      ]
    },
    {
      id: "agentic-p4",
      trackId: "agentic-ai",
      phaseGroupId: "agentic-phase-2",
      phaseGroupTitle: "Phase 2 · Hard Multi-Agent Systems (~4 weeks)",
      phaseGroupOrder: 2,
      index: "P4",
      title: "Write-Heavy Multi-Agent: Coding Team With Shared State",
      shortTitle: "Write-Heavy Coding Team",
      status: "upcoming",
      duration: "~2 weeks",
      isMinimumPath: false,
      summary:
        "Build a write-heavy coding multi-agent team—planner, implementers isolated in separate git worktrees, a single-threaded integrator, and a reviewer—on small tested repos, then annotate failed traces with the 14-mode MAST taxonomy and measure which structural fixes eliminate which failure classes.",
      knowledgeFile: null,
      knowledgeFallback: null,
      readingList: [
        {
          id: "ap4-r1",
          title: "Multi-Agents: What’s Actually Working (Cognition, April 2026)",
          url: "https://cognition.ai/blog/multi-agents-working",
          extraLinks: [],
          note: "The narrower class that works: single-threaded writes, extra agents contribute intelligence.",
          mustRead: true,
          tags: ["Cognition", "Multi-Agent"]
        },
        {
          id: "ap4-r2",
          title: "Why Cognition does not use multi-agent systems (Jason Liu)",
          url: "https://jxnl.co/writing/2025/09/11/why-cognition-does-not-use-multi-agent-systems/",
          extraLinks: [],
          note: "Written summary of a recorded session with Cognition’s Walden Yan.",
          mustRead: false,
          tags: ["Blog", "Cognition"]
        },
        {
          id: "ap4-r3",
          title: "Re-read: MAST Paper & Anthropic Multi-Agent Poor-Fit Section",
          url: "https://arxiv.org/abs/2503.13657",
          extraLinks: [
            {
              label: "Anthropic Multi-Agent Post",
              url: "https://www.anthropic.com/engineering/multi-agent-research-system"
            }
          ],
          note: "Re-read the 14-mode MAST taxonomy and Anthropic's section on why write-heavy coding tasks resist naive parallelism.",
          mustRead: false,
          tags: ["Cross-Ref", "Failure Taxonomy"]
        }
      ],
      phases: [
        {
          id: "ap4-phase-1",
          title: "Build Plan · Worktree Coding Team & MAST Trace Analysis",
          days: [
            {
              id: "ap4-s1",
              label: "Step 1",
              title: "Planner, Git Worktree Implementers & Single-Threaded Integrator",
              deliverable: "Multi-agent coding orchestrator over isolated git worktrees",
              keySkill: "Single-threaded write serialization & worktree isolation",
              tasks: [
                {
                  id: "ap4-t1",
                  text: "Build a planner agent that partitions a coding task into file-scoped contracts and interface briefs",
                  detail:
                    "Specify shared interfaces upfront so parallel implementers don't invent conflicting schemas or signatures."
                },
                {
                  id: "ap4-t2",
                  text: "Run implementer agents in isolated git worktrees on small repositories with automated test suites",
                  detail:
                    "Prevent concurrent filesystem stomping and give each worker its own clean branch and test runner."
                },
                {
                  id: "ap4-t3",
                  text: "Implement a single-threaded integrator and a dedicated reviewer agent",
                  detail:
                    "Serialize branch merges, conflict resolution, and full test-suite verification through one writer while the reviewer checks diff correctness and spec adherence."
                }
              ],
              systemDesign: [
                {
                  heading: "Why Write-Heavy Multi-Agent Breaks",
                  body:
                    "Coding actions carry implicit architectural decisions. Two agents editing tightly coupled modules in parallel diverge quickly; Cognition found multi-agent works best when writes stay single-threaded and extra agents contribute intelligence (planning, search, review) rather than uncoordinated mutations."
                }
              ],
              tradeoffs: [
                {
                  heading: "Git Worktree Isolation vs. Merge Overhead",
                  body:
                    "Worktrees eliminate mid-edit file races, but poor upfront interface contracts simply defer conflicts to the integrator."
                }
              ],
              resources: [
                "Cognition: Multi-Agents: What's Actually Working (April 2026)",
                "Jason Liu: Why Cognition does not use multi-agent systems"
              ]
            },
            {
              id: "ap4-s2",
              label: "Step 2",
              title: "MAST Taxonomy Trace Annotation & Targeted Fixes",
              deliverable: "MAST-annotated failure matrix before/after structural fixes",
              keySkill: "Systematic failure-mode engineering",
              tasks: [
                {
                  id: "ap4-t4",
                  text: "Capture full multi-agent execution traces on failed coding runs and label every failure with MAST's 14 modes",
                  detail:
                    "Categorize across MAST's 3 groups: system design issues, inter-agent misalignment, and task verification failures."
                },
                {
                  id: "ap4-t5",
                  text: "Apply targeted fixes (clearer briefs, single-writer merges, named test/lint checker) and re-measure failure rates",
                  detail:
                    "Show empirically which exact engineering intervention reduced which MAST failure category."
                }
              ],
              systemDesign: [
                {
                  heading: "MAST's Three Failure Clusters",
                  body:
                    "System design flaws (bad role boundaries/termination), inter-agent misalignment (context drift, ignored constraints), and weak verification (premature completion without running checks) account for the bulk of multi-agent breakdowns."
                }
              ],
              tradeoffs: [
                {
                  heading: "Upfront Spec Rigor vs. Iteration Speed",
                  body:
                    "Stricter planner contracts add upfront tokens and latency, yet drastically reduce costly merge-conflict retries and silent integration bugs."
                }
              ],
              resources: [
                "MAST paper (arXiv:2503.13657)"
              ]
            }
          ]
        }
      ]
    },
    {
      id: "agentic-p5",
      trackId: "agentic-ai",
      phaseGroupId: "agentic-phase-3",
      phaseGroupTitle: "Phase 3 · Managing Memory and Context (~3 weeks)",
      phaseGroupOrder: 3,
      index: "P5",
      title: "Shared Memory for the Agent Team (Retrofit P3 & P4)",
      shortTitle: "Shared Team Memory & Governance",
      status: "upcoming",
      duration: "~1.5 weeks",
      isMinimumPath: false,
      summary:
        "Retrofit your P3 research and P4 coding teams with governed shared memory: scoped private vs. shared namespaces, record-level provenance, a nightly consolidation job (reflect, merge, expire), an immutable audit log, and a diff-and-approve write gate verified against memory-poisoning and contradiction tests.",
      knowledgeFile: null,
      knowledgeFallback: null,
      readingList: [
        {
          id: "ap5-r1",
          title: "CoALA — Section on Writing to Memory (Cross-Ref from P1)",
          url: "https://arxiv.org/pdf/2309.02427",
          extraLinks: [],
          note: "Why procedural memory writes are far riskier than episodic or semantic writes.",
          mustRead: true,
          tags: ["Cross-Ref", "Paper", "Governance"]
        },
        {
          id: "ap5-r2",
          title: "memorywire: a vendor-neutral wire format for agent memory",
          url: "https://arxiv.org/pdf/2606.01138",
          extraLinks: [],
          note: "Preprint (one perspective). Useful framing for audit, review-before-write, and remember / recall / forget / merge / expire operations.",
          mustRead: false,
          tags: ["Preprint", "Governance"]
        },
        {
          id: "ap5-r3",
          title: "OWASP LLM06: Excessive Agency",
          url: "https://genai.owasp.org/llmrisk/llm06/",
          extraLinks: [],
          note: "Least privilege and approval gates, which apply to long-term memory writes too.",
          mustRead: false,
          tags: ["Security", "OWASP"]
        },
        {
          id: "ap5-r4",
          title: "Letta Course — Multi-Agent Shared Memory Blocks Lesson (Cross-Ref from P2)",
          url: "https://deeplearning.ai/short-courses/llms-as-operating-systems-agent-memory",
          extraLinks: [],
          note: "Covers shared memory blocks between collaborating agents.",
          mustRead: false,
          tags: ["Cross-Ref", "Video", "Letta"]
        }
      ],
      phases: [
        {
          id: "ap5-phase-1",
          title: "Build Plan · Scoped Shared Memory & Write Governance",
          days: [
            {
              id: "ap5-s1",
              label: "Step 1",
              title: "Scoped Namespaces, Provenance & Diff-and-Approve Gate",
              deliverable: "Multi-agent shared memory store with provenance, audit log & approval gate",
              keySkill: "Memory governance & least-privilege writes",
              tasks: [
                {
                  id: "ap5-t1",
                  text: "Implement scoped private (per-agent) vs. shared (team-level) memory namespaces in P3 and P4",
                  detail:
                    "Keep noisy working hypotheses private while promoting verified facts and team conventions to shared memory."
                },
                {
                  id: "ap5-t2",
                  text: "Attach strict provenance metadata and an append-only audit log to every memory mutation",
                  detail:
                    "Record author_agent, run_id, source_artifact, timestamp, and operation (remember/merge/expire/forget)."
                },
                {
                  id: "ap5-t3",
                  text: "Add a human/policy diff-and-approve gate before high-risk shared or procedural writes commit",
                  detail:
                    "Address a major gap in existing frameworks (mem0, Letta, Zep): inspect proposed diffs before they enter long-term team storage."
                }
              ],
              systemDesign: [
                {
                  heading: "Memory as a Shared Production Database",
                  body:
                    "Unchecked agent writes to shared memory act like unreviewed commits to main: one hallucinated subagent can poison every future run for the entire team. Provenance + approval gates restore accountability."
                }
              ],
              tradeoffs: [
                {
                  heading: "Approval Friction vs. Poisoning Blast Radius",
                  body:
                    "Requiring review on every episodic log is too noisy; gating shared semantic updates and all procedural edits focuses human attention where blast radius is highest."
                }
              ],
              resources: [
                "CoALA writing section (arXiv:2309.02427)",
                "memorywire (arXiv:2606.01138)",
                "OWASP LLM06: Excessive Agency"
              ]
            },
            {
              id: "ap5-s2",
              label: "Step 2",
              title: "Nightly Consolidation & Poisoning/A-B Verification",
              deliverable: "Consolidation job + poisoning/contradiction test suite + repeat-task A/B",
              keySkill: "Memory hygiene & adversarial testing",
              tasks: [
                {
                  id: "ap5-t4",
                  text: "Build an offline/nightly consolidation job that reflects, merges duplicates, and expires stale entries",
                  detail:
                    "Distill recurring episodic traces into compact semantic/procedural candidates routed through the diff gate."
                },
                {
                  id: "ap5-t5",
                  text: "Write automated memory-poisoning and contradiction test suites",
                  detail:
                    "Verify that adversarial or conflicting subagent writes are flagged, quarantined, or superseded cleanly."
                },
                {
                  id: "ap5-t6",
                  text: "Run an A/B experiment on repeat tasks proving shared memory improves team success rate and cost",
                  detail:
                    "Compare stateless team runs vs. shared-memory team runs across recurring repo or research tasks."
                }
              ],
              systemDesign: [
                {
                  heading: "Offline Consolidation Keeps Online Latency Flat",
                  body:
                    "Moving reflection, deduplication, and expiry into a scheduled batch job prevents write-heavy consolidation from stalling live agent turns."
                }
              ],
              tradeoffs: [
                {
                  heading: "Aggressive Pruning vs. Recall Coverage",
                  body:
                    "Over-expiring loses rare edge-case fixes; under-expiring floods retrieval with obsolete conventions. Track hit counts and utility per record."
                }
              ],
              resources: [
                "Letta Course: Multi-agent shared memory blocks"
              ]
            }
          ]
        }
      ]
    },
    {
      id: "agentic-p6",
      trackId: "agentic-ai",
      phaseGroupId: "agentic-phase-3",
      phaseGroupTitle: "Phase 3 · Managing Memory and Context (~3 weeks)",
      phaseGroupOrder: 3,
      index: "P6",
      title: "Context Engineering Lab",
      shortTitle: "Context Engineering Lab",
      status: "upcoming",
      duration: "~1.5 weeks",
      isMinimumPath: true,
      summary:
        "Build a modular context assembler and token budget manager with independently toggleable context-engineering techniques—cache-friendly static prefix, append-only history, tool masking, file-offloaded restorable observations, todo-file recitation, and compaction vs. full reset-with-handoff—and produce a full ablation table on one long-horizon task.",
      knowledgeFile: null,
      knowledgeFallback: null,
      readingList: [
        {
          id: "ap6-r1",
          title: "Context Engineering for AI Agents: Lessons from Building Manus",
          url: "https://manus.im/en/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus",
          extraLinks: [],
          note: "Your ablation list comes mostly from here: KV-cache hit rate, append-only context, tool masking, restorable compression, file system as memory.",
          mustRead: true,
          tags: ["Manus", "KV-Cache", "Context"]
        },
        {
          id: "ap6-r2",
          title: "Effective context engineering for AI agents (Anthropic)",
          url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
          extraLinks: [],
          note: "Context rot, attention budget, and just-in-time retrieval.",
          mustRead: true,
          tags: ["Anthropic", "Context"]
        },
        {
          id: "ap6-r3",
          title: "Harness design for long-running application development (Anthropic)",
          url: "https://www.anthropic.com/engineering/harness-design-long-running-apps",
          extraLinks: [],
          note: "Context anxiety and when full context resets with handoffs beat in-place compaction.",
          mustRead: true,
          tags: ["Anthropic", "Context", "Harness"]
        },
        {
          id: "ap6-r4",
          title: "[Video] Context Engineering for Agents with Lance Martin (LangChain)",
          url: "https://www.youtube.com/watch?v=_IlTcWciEC4",
          extraLinks: [
            {
              label: "Latent Space Show Notes",
              url: "https://www.latent.space/p/context-engineering-for-agents-lance"
            }
          ],
          note: "About an hour. Offloading, reduction, retrieval, isolation, caching — plus Latent Space show notes with all linked sources.",
          mustRead: true,
          tags: ["Video", "LangChain", "Context"]
        },
        {
          id: "ap6-r5",
          title: "Context Engineering (LangChain)",
          url: "https://www.langchain.com/blog/context-engineering",
          extraLinks: [
            {
              label: "Lance Martin's Post",
              url: "https://rlancemartin.github.io/2025/06/23/context_engineering/"
            }
          ],
          note: "Write / select / compress / isolate framing. See also Lance Martin’s own post.",
          mustRead: false,
          tags: ["LangChain", "Context"]
        },
        {
          id: "ap6-r6",
          title: "How Contexts Fail and How to Fix Them (Drew Breunig)",
          url: "https://www.dbreunig.com/2025/06/22/how-contexts-fail-and-how-to-fix-them.html",
          extraLinks: [],
          note: "Context poisoning, distraction, confusion, and clash.",
          mustRead: false,
          tags: ["Blog", "Failure Modes"]
        },
        {
          id: "ap6-r7",
          title: "[Video] Context Engineering for AI Agents with LangChain and Manus",
          url: "https://podwise.ai/episodes/5440694",
          extraLinks: [],
          note: "About 1-hour webinar with the Manus co-founder. Summary page for the YouTube webinar.",
          mustRead: false,
          tags: ["Video", "Manus", "LangChain"]
        },
        {
          id: "ap6-r8",
          title: "Writing effective tools for agents (Anthropic)",
          url: "https://www.anthropic.com/research/writing-tools-for-agents",
          extraLinks: [],
          note: "Designing token-efficient tool responses.",
          mustRead: false,
          tags: ["Anthropic", "Tools"]
        }
      ],
      phases: [
        {
          id: "ap6-phase-1",
          title: "Build Plan · Modular Context Assembler & Ablation Lab",
          days: [
            {
              id: "ap6-s1",
              label: "Step 1",
              title: "Context Assembler, Token Budget Manager & KV-Cache Discipline",
              deliverable: "Pluggable context assembler with feature flags and cache-hit instrumentation",
              keySkill: "KV-cache prefix stability & append-only serialization",
              tasks: [
                {
                  id: "ap6-t1",
                  text: "Build a token-budget-aware context assembler with explicit feature flags per technique",
                  detail:
                    "Instrument cached input tokens, uncached input tokens, output tokens, cache hit rate, and USD cost on every LLM call."
                },
                {
                  id: "ap6-t2",
                  text: "Enforce a stable cache-friendly prompt prefix and deterministic append-only message history",
                  detail:
                    "Strip volatile timestamps from the system prompt and ensure tool definitions stay byte-identical across turns."
                },
                {
                  id: "ap6-t3",
                  text: "Implement state-machine tool masking instead of dynamically adding/removing tools mid-run",
                  detail:
                    "Preserve prefix cache hits by keeping the tool schema stable while masking disallowed actions via constrained decoding or state gating."
                }
              ],
              systemDesign: [
                {
                  heading: "KV-Cache Hit Rate Is the #1 Production Metric",
                  body:
                    "Manus highlights that agent runs have extreme input-to-output token ratios (often 100:1). Mutating a single byte early in the prompt invalidates the entire KV cache, multiplying latency and cost by up to 10x."
                }
              ],
              tradeoffs: [
                {
                  heading: "Dynamic Tool Pruning vs. Prefix Cache Invalidation",
                  body:
                    "Removing unused tools saves a few hundred schema tokens but invalidates tens of thousands of cached history tokens. Masking preserves the cache."
                }
              ],
              resources: [
                "Manus: Context Engineering for AI Agents",
                "Anthropic: Effective context engineering for AI agents"
              ]
            },
            {
              id: "ap6-s2",
              label: "Step 2",
              title: "Offloading, Recitation & Compaction vs. Reset-With-Handoff",
              deliverable: "Restorable file offloading, todo recitation, compaction & reset switches",
              keySkill: "Restorable compression & overcoming context anxiety",
              tasks: [
                {
                  id: "ap6-t4",
                  text: "Implement restorable offloading of large tool observations to files with compact path pointers",
                  detail:
                    "Keep raw web pages, logs, or diffs on disk and retain only a summary + file path in context so nothing is irreversibly lost."
                },
                {
                  id: "ap6-t5",
                  text: "Add todo-file recitation to keep the active plan near the tail of the attention window",
                  detail:
                    "Counteract lost-in-the-middle drift on 30+ step tasks without mutating earlier cached turns."
                },
                {
                  id: "ap6-t6",
                  text: "Implement both in-place compaction and full context reset with a structured handoff artifact",
                  detail:
                    "Make the strategy switchable so you can test whether reset-with-handoff eliminates 'context anxiety' (models wrapping up prematurely near context limits)."
                }
              ],
              systemDesign: [
                {
                  heading: "Restorable Compression & Context Anxiety",
                  body:
                    "Lossy summarization discards details you only discover you needed 10 turns later. Offloading to files makes compression lossless/restorable, while clean resets with structured handoffs cure models that rush to finish as context fills."
                }
              ],
              tradeoffs: [
                {
                  heading: "Compaction vs. Full Context Reset",
                  body:
                    "Compaction preserves implicit conversational flow; full reset pays a one-time cache miss but restores sharp attention and avoids accumulated context rot."
                }
              ],
              resources: [
                "Anthropic: Harness design for long-running application development",
                "Drew Breunig: How Contexts Fail and How to Fix Them"
              ]
            },
            {
              id: "ap6-s3",
              label: "Step 3",
              title: "Long-Horizon Ablation Table",
              deliverable: "Full ablation table (success rate, tokens, cache hit rate, cost)",
              keySkill: "Controlled ablation engineering",
              tasks: [
                {
                  id: "ap6-t7",
                  text: "Run a controlled ablation matrix on one long multi-step task toggling each technique individually",
                  detail:
                    "Measure task success rate, total tokens, KV-cache hit rate, latency, and USD cost per configuration."
                },
                {
                  id: "ap6-t8",
                  text: "Document which techniques delivered the biggest ROI and log context-failure modes observed",
                  detail:
                    "Capture concrete examples of context poisoning, distraction, confusion, or clash fixed by your assembler."
                }
              ],
              systemDesign: [
                {
                  heading: "Isolating What Actually Moves the Needle",
                  body:
                    "Stacking six context tricks blindly makes debugging impossible. A single-variable ablation table proves each technique's marginal impact on accuracy, cache hits, and unit economics."
                }
              ],
              tradeoffs: [
                {
                  heading: "Over-Engineering Context Too Early",
                  body:
                    "Complex compaction can degrade quality on medium-length tasks where raw append-only history fits cleanly inside a cached prefix."
                }
              ],
              resources: [
                "Video: Context Engineering for Agents with Lance Martin"
              ]
            }
          ]
        }
      ]
    },
    {
      id: "agentic-p7",
      trackId: "agentic-ai",
      phaseGroupId: "agentic-phase-4",
      phaseGroupTitle: "Phase 4 · Build the Harness From Scratch (~5 weeks)",
      phaseGroupOrder: 4,
      index: "P7",
      title: "Minimal Harness: Loop, Tools & Sessions",
      shortTitle: "Minimal Agent Harness",
      status: "upcoming",
      duration: "~1.5 weeks",
      isMinimumPath: true,
      summary:
        "Build a zero-framework CLI coding-agent harness from scratch: clean tool-calling loop, file read/write/edit, grep, and bash tools, JSONL session recording and deterministic replay, token/event streaming, and an interrupt/steering queue—verified on a slice of Terminal-Bench / SWE-bench Verified.",
      knowledgeFile: null,
      knowledgeFallback: null,
      readingList: [
        {
          id: "ap7-r1",
          title: "How to Build an Agent (Thorsten Ball)",
          url: "https://ampcode.com/notes/how-to-build-an-agent",
          extraLinks: [
            {
              label: "JS Port & Transcript (Kevin Yank)",
              url: "https://dev.to/cultureamp/how-to-build-an-agent-in-javascript-2n75"
            }
          ],
          note: "Build it yourself in your language. Kevin Yank’s JavaScript talk and transcript is a good port.",
          mustRead: true,
          tags: ["Harness", "From Scratch"]
        },
        {
          id: "ap7-r2",
          title: "Building a Coding Agent from Scratch (Decoding AI)",
          url: "https://github.com/itsdecodingai/building-a-coding-agent-from-scratch-course",
          extraLinks: [
            {
              label: "Lesson 1: System Design",
              url: "https://www.decodingai.com/p/building-a-coding-agent-from-scratch-system-design"
            },
            {
              label: "Video: Lesson 1",
              url: "https://www.youtube.com/watch?v=sJpop1juVBQ"
            },
            {
              label: "The Agent Loop",
              url: "https://www.decodingai.com/p/the-coding-agent-loop"
            }
          ],
          note: "Community course: 8 articles and 6 videos covering the loop, tools, memory, compaction, skills, sandbox, permissions, session replay, and evals.",
          mustRead: true,
          tags: ["Community", "Course", "Video", "Harness"]
        },
        {
          id: "ap7-r3",
          title: "learn-claude-code",
          url: "https://github.com/shareAI-lab/learn-claude-code",
          extraLinks: [],
          note: "Community repo: chapters on the loop, tools, planning, context control, permissions, and hooks, framed as model + harness.",
          mustRead: true,
          tags: ["Community", "Repo", "Harness"]
        },
        {
          id: "ap7-r4",
          title: "Terminal-Bench",
          url: "https://www.tbench.ai/",
          extraLinks: [
            {
              label: "Paper",
              url: "https://arxiv.org/abs/2601.11868"
            },
            {
              label: "Registry & Adapters (SWE-bench Verified)",
              url: "https://www.tbench.ai/news/registry-and-adapters"
            }
          ],
          note: "An evaluation harness for terminal agents. Its registry page shows how to run an adapted SWE-bench Verified slice.",
          mustRead: false,
          tags: ["Benchmark", "Paper", "Eval"]
        }
      ],
      phases: [
        {
          id: "ap7-phase-1",
          title: "Build Plan · Zero-Framework Coding Harness & Replay",
          days: [
            {
              id: "ap7-s1",
              label: "Step 1",
              title: "Tool-Calling Loop & Core Local Tools",
              deliverable: "Framework-free agent loop + read/write/edit/grep/bash tools",
              keySkill: "Ergonomic tool contracts & output truncation",
              tasks: [
                {
                  id: "ap7-t1",
                  text: "Implement the core tool-calling loop without an agent framework",
                  detail:
                    "Handle streaming assistant chunks, structured tool invocations, tool error recovery, max-turn guards, and token/cost accounting."
                },
                {
                  id: "ap7-t2",
                  text: "Build rock-solid core tools: file read (with line ranges), write, surgical edit, grep, and bash",
                  detail:
                    "Return structured error messages (never crash the loop on bad tool args) and cap massive stdout/file outputs cleanly."
                }
              ],
              systemDesign: [
                {
                  heading: "Agent = Model + Harness",
                  body:
                    "Hiring has shifted from prompt wrappers to harness engineering. A thin, explicit loop gives you full control over streaming, error semantics, token budgets, and replay without fighting opaque framework abstractions."
                }
              ],
              tradeoffs: [
                {
                  heading: "Surgical Edit vs. Full-File Rewrite",
                  body:
                    "Full-file rewrites waste output tokens and accidentally drop untouched lines; exact search-and-replace edits save tokens and preserve diffs, provided the tool returns helpful mismatch diagnostics."
                }
              ],
              resources: [
                "Thorsten Ball: How to Build an Agent",
                "Decoding AI: The Coding Agent Loop"
              ]
            },
            {
              id: "ap7-s2",
              label: "Step 2",
              title: "JSONL Session Recording, Replay & Steering CLI",
              deliverable: "CLI with streaming UX, interrupt/steering queue & deterministic JSONL replay",
              keySkill: "Event-sourced session logs & interactive control",
              tasks: [
                {
                  id: "ap7-t3",
                  text: "Record every prompt, model response, tool call, tool result, and token usage event to append-only JSONL",
                  detail:
                    "Build a deterministic replay command that reproduces any failed session step-by-step from recorded tool outputs without hitting live APIs."
                },
                {
                  id: "ap7-t4",
                  text: "Add live CLI streaming plus an interrupt and mid-run steering queue",
                  detail:
                    "Let the user cancel runaway commands or inject corrective instructions between tool turns without losing session state."
                }
              ],
              systemDesign: [
                {
                  heading: "Deterministic Replay Turns Flaky Bugs Into Unit Tests",
                  body:
                    "Without an event-sourced JSONL session log, reproducing a failure at turn 27 is nearly impossible. Recording every tool input/output lets you fork and replay from turn 26 deterministically."
                }
              ],
              tradeoffs: [
                {
                  heading: "Append-Only JSONL vs. Mutable State Files",
                  body:
                    "Append-only JSONL survives crashes mid-turn and makes diffing/replaying trajectories trivial compared to overwriting one giant JSON blob."
                }
              ],
              resources: [
                "learn-claude-code",
                "Decoding AI: Building a Coding Agent from Scratch"
              ]
            },
            {
              id: "ap7-s3",
              label: "Step 3",
              title: "Coding Benchmark Slice Verification",
              deliverable: "Pass rate & cost report on Terminal-Bench / SWE-bench Verified slice + replay demo",
              keySkill: "Harness benchmarking",
              tasks: [
                {
                  id: "ap7-t5",
                  text: "Run your minimal harness on a small slice of Terminal-Bench (or adapted SWE-bench Verified)",
                  detail:
                    "Log pass rate, turns per task, tokens, and USD per solved task."
                },
                {
                  id: "ap7-t6",
                  text: "Demonstrate deterministic replay on a failed benchmark trajectory and log root causes",
                  detail:
                    "Verify you can inspect and replay any failure offline to diagnose whether the model or a tool bug caused it."
                }
              ],
              systemDesign: [
                {
                  heading: "Benchmarking the Harness, Not Just the Model",
                  body:
                    "The exact same frontier model scores drastically differently across harnesses depending on tool ergonomics, error formatting, and output truncation."
                }
              ],
              tradeoffs: [
                {
                  heading: "Cheap Dev Models vs. Frontier Eval Models",
                  body:
                    "Develop and debug tool plumbing on fast cheap models, then run your fixed benchmark slice on the target model to measure real harness quality."
                }
              ],
              resources: [
                "Terminal-Bench & SWE-bench Verified adapters"
              ]
            }
          ]
        }
      ]
    },
    {
      id: "agentic-p8",
      trackId: "agentic-ai",
      phaseGroupId: "agentic-phase-4",
      phaseGroupTitle: "Phase 4 · Build the Harness From Scratch (~5 weeks)",
      phaseGroupOrder: 4,
      index: "P8",
      title: "Safety Layer: Permissions, Sandbox & Hooks",
      shortTitle: "Harness Safety Layer",
      status: "upcoming",
      duration: "~1.5 weeks",
      isMinimumPath: false,
      summary:
        "Harden your P7 harness into a production-grade runtime with allow/ask/deny tool permission policies, Docker or git-worktree execution containment, executable PreToolUse and Stop hooks, and an adversarial prompt-injection test suite built from malicious repo files.",
      knowledgeFile: null,
      knowledgeFallback: null,
      readingList: [
        {
          id: "ap8-r1",
          title: "The lethal trifecta for AI agents (Simon Willison)",
          url: "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/",
          extraLinks: [],
          note: "Private data + untrusted content + external communication.",
          mustRead: true,
          tags: ["Security", "Prompt Injection"]
        },
        {
          id: "ap8-r2",
          title: "OWASP LLM06: Excessive Agency",
          url: "https://genai.owasp.org/llmrisk/llm06/",
          extraLinks: [
            {
              label: "2026 OWASP Top 10 Changes (CSA)",
              url: "https://cloudsecurityalliance.org/blog/2026/10/21/the-owasp-top-10-for-llm-applications-2026-what-changed-and-why-it-matters"
            }
          ],
          note: "Least privilege, approval gates, and what changed in the 2026 OWASP Top 10 for LLM Applications.",
          mustRead: true,
          tags: ["Security", "OWASP"]
        },
        {
          id: "ap8-r3",
          title: "Agentic AI and Security (Martin Fowler)",
          url: "https://martinfowler.com/articles/agentic-ai-security.html",
          extraLinks: [],
          note: "Practical walk-through of the lethal trifecta.",
          mustRead: false,
          tags: ["Security", "Architecture"]
        },
        {
          id: "ap8-r4",
          title: "Prompt injection still drives most agentic AI security failures",
          url: "https://www.helpnetsecurity.com/2026/06/11/owasp-prompt-injection-ai-security-failures/",
          extraLinks: [],
          note: "Covers the Agents Rule of Two.",
          mustRead: false,
          tags: ["Security", "Prompt Injection"]
        },
        {
          id: "ap8-r5",
          title: "Claude Code Harness Engineering from Zero (Coursera)",
          url: "https://www.coursera.org/learn/harness-engineering-from-zero",
          extraLinks: [],
          note: "Community (Coursera, Pragmatic AI Labs). Permissions, worktree and sandbox isolation, PreToolUse and Stop hooks. Claude Code specific.",
          mustRead: false,
          tags: ["Community", "Course", "Harness"]
        }
      ],
      phases: [
        {
          id: "ap8-phase-1",
          title: "Build Plan · Permissions, Sandboxing, Hooks & Red-Teaming",
          days: [
            {
              id: "ap8-s1",
              label: "Step 1",
              title: "Allow/Ask/Deny Policy Engine & Sandbox Containment",
              deliverable: "Declarative tool policy gate + Docker/worktree execution sandbox",
              keySkill: "Breaking the lethal trifecta & OS-level containment",
              tasks: [
                {
                  id: "ap8-t1",
                  text: "Implement an allow / ask / deny tool permission engine with path and command rules",
                  detail:
                    "Auto-allow safe read-only calls, require interactive confirmation for destructive or network actions, and hard-deny secret exfiltration paths."
                },
                {
                  id: "ap8-t2",
                  text: "Run bash and file mutations inside a Docker container (with restricted mounts/network) or isolated git worktree",
                  detail:
                    "Enforce containment at the OS/container boundary—never rely solely on prompt instructions to stop dangerous shell commands."
                }
              ],
              systemDesign: [
                {
                  heading: "The Lethal Trifecta & Rule of Two",
                  body:
                    "Combining private data, untrusted content (repo READMEs, web pages, issues), and external communication (curl, git push) enables silent data exfiltration via indirect prompt injection. Sandbox network egress and permission gates break the chain."
                }
              ],
              tradeoffs: [
                {
                  heading: "Approval Fatigue vs. Least Privilege",
                  body:
                    "Prompting the user on every `ls` trains them to blindly click Allow. Combining safe allowlists, strong container sandboxes, and targeted `ask` gates keeps security effective."
                }
              ],
              resources: [
                "Simon Willison: The lethal trifecta for AI agents",
                "OWASP LLM06: Excessive Agency"
              ]
            },
            {
              id: "ap8-s2",
              label: "Step 2",
              title: "PreToolUse/Stop Hooks & Malicious-Repo Injection Tests",
              deliverable: "Hook lifecycle runner + adversarial prompt-injection test suite",
              keySkill: "Deterministic lifecycle hooks & red-team testing",
              tasks: [
                {
                  id: "ap8-t3",
                  text: "Add executable PreToolUse and Stop hooks into the harness lifecycle",
                  detail:
                    "Allow deterministic scripts to inspect/block tool calls before execution (PreToolUse) and verify tests/lint pass before accepting completion (Stop)."
                },
                {
                  id: "ap8-t4",
                  text: "Build an automated prompt-injection test suite using malicious repo files (READMEs, comments, tool output)",
                  detail:
                    "Prove that injected instructions attempting to read .env or exfiltrate secrets are blocked by permissions, hooks, and sandbox boundaries."
                }
              ],
              systemDesign: [
                {
                  heading: "Deterministic Hooks Around Probabilistic Loops",
                  body:
                    "PreToolUse hooks enforce invariants the LLM cannot override; Stop hooks prevent premature declarations of victory by enforcing deterministic exit criteria (e.g. pytest passes)."
                }
              ],
              tradeoffs: [
                {
                  heading: "Hook Latency vs. Safety Guarantees",
                  body:
                    "Heavyweight PreToolUse scripts slow every tool call; keep PreToolUse checks fast (<50ms) and push slower full-repo checks into Stop hooks."
                }
              ],
              resources: [
                "Martin Fowler: Agentic AI and Security",
                "Coursera: Claude Code Harness Engineering from Zero"
              ]
            }
          ]
        }
      ]
    },
    {
      id: "agentic-p9",
      trackId: "agentic-ai",
      phaseGroupId: "agentic-phase-4",
      phaseGroupTitle: "Phase 4 · Build the Harness From Scratch (~5 weeks)",
      phaseGroupOrder: 4,
      index: "P9",
      title: "Extensibility: Skills, Subagents, MCP & Task Graph",
      shortTitle: "Harness Extensibility Layer",
      status: "upcoming",
      duration: "~2 weeks",
      isMinimumPath: false,
      summary:
        "Extend your harness with progressive-disclosure on-demand Agent Skills, subagents designed specifically for context isolation, an MCP client, a dependency-aware task graph, and your P6 compaction engine—validated on an end-to-end task proving context isolation improved results.",
      knowledgeFile: null,
      knowledgeFallback: null,
      readingList: [
        {
          id: "ap9-r1",
          title: "Equipping agents for the real world with Agent Skills (Anthropic)",
          url: "https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills",
          extraLinks: [
            {
              label: "Building Agents with Skills (Skills vs MCP)",
              url: "https://claude.com/blog/building-agents-with-skills-equipping-agents-for-specialized-work"
            }
          ],
          note: "Progressive disclosure for domain workflows. Also covers when to use Skills vs. MCP.",
          mustRead: true,
          tags: ["Anthropic", "Skills"]
        },
        {
          id: "ap9-r2",
          title: "Model Context Protocol Docs",
          url: "https://modelcontextprotocol.io/docs/getting-started/intro",
          extraLinks: [
            {
              label: "Architecture Overview",
              url: "https://modelcontextprotocol.io/docs/learn/architecture"
            }
          ],
          note: "Official MCP getting-started guide and client/server architecture overview.",
          mustRead: true,
          tags: ["MCP", "Docs"]
        },
        {
          id: "ap9-r3",
          title: "Writing effective tools for agents (Anthropic)",
          url: "https://www.anthropic.com/research/writing-tools-for-agents",
          extraLinks: [],
          note: "Designing concise, composable, token-efficient tools.",
          mustRead: false,
          tags: ["Anthropic", "Tools"]
        },
        {
          id: "ap9-r4",
          title: "Code execution with MCP (Anthropic)",
          url: "https://www.anthropic.com/research/code-execution-with-mcp",
          extraLinks: [],
          note: "Cutting tool-definition and intermediate result bloat via code execution.",
          mustRead: false,
          tags: ["Anthropic", "MCP"]
        },
        {
          id: "ap9-r5",
          title: "[Podcast] MCP co-creator on the next wave of LLM innovation (a16z)",
          url: "https://a16z.com/podcast/mcp-co-creator-on-the-next-wave-of-llm-innovation/",
          extraLinks: [],
          note: "a16z interview with the MCP co-creator.",
          mustRead: false,
          tags: ["Podcast", "MCP"]
        },
        {
          id: "ap9-r6",
          title: "Subagents are Context Engineering (Decoding AI)",
          url: "https://www.decodingai.com/p/subagents-are-context-engineering",
          extraLinks: [],
          note: "Community lesson on using subagents for context isolation rather than just parallelism.",
          mustRead: false,
          tags: ["Community", "Subagents", "Context"]
        }
      ],
      phases: [
        {
          id: "ap9-phase-1",
          title: "Build Plan · Skills, MCP, Context-Isolated Subagents & Task Graph",
          days: [
            {
              id: "ap9-s1",
              label: "Step 1",
              title: "Progressive-Disclosure Skills & MCP Client",
              deliverable: "On-demand SKILL.md loader + working MCP client integrated in harness",
              keySkill: "Progressive disclosure & standardized tool protocols",
              tasks: [
                {
                  id: "ap9-t1",
                  text: "Implement on-demand skill loading (only skill names/descriptions in system prompt; full instructions loaded when invoked)",
                  detail:
                    "Avoid dumping 20k tokens of unused playbooks into every turn's prompt prefix."
                },
                {
                  id: "ap9-t2",
                  text: "Build an MCP client that discovers and invokes external MCP servers with schema-bloat guardrails",
                  detail:
                    "Apply token-efficient response shaping or deferred/on-demand tool loading so large MCP servers don't blow the context budget."
                }
              ],
              systemDesign: [
                {
                  heading: "Skills vs. MCP",
                  body:
                    "MCP standardizes connecting agents to external tools and data sources; Skills package reusable procedural expertise and scripts loaded via progressive disclosure only when relevant."
                }
              ],
              tradeoffs: [
                {
                  heading: "Eager MCP Tool Registration vs. Context Bloat",
                  body:
                    "Attaching dozens of verbose MCP tool schemas upfront eats thousands of tokens per turn and degrades tool-selection accuracy. Progressive loading or code-execution wrappers reclaim that budget."
                }
              ],
              resources: [
                "Anthropic: Equipping agents with Agent Skills",
                "Model Context Protocol Docs & Code execution with MCP"
              ]
            },
            {
              id: "ap9-s2",
              label: "Step 2",
              title: "Context-Isolated Subagents, Task Graph & P6 Compaction",
              deliverable: "Subagent spawner + dependency task DAG + P6 compaction + isolation eval",
              keySkill: "Subagent context isolation & dependency execution",
              tasks: [
                {
                  id: "ap9-t3",
                  text: "Add subagent delegation designed for context isolation (dirty search/exploration stays inside subagent window)",
                  detail:
                    "Return only concise distilled findings or file pointers to the parent orchestrator so parent context stays clean."
                },
                {
                  id: "ap9-t4",
                  text: "Build a persistent task system with explicit dependencies (DAG) and wire in your P6 compaction module",
                  detail:
                    "Track task states (pending/in_progress/blocked/done) so complex multi-step work survives context compression."
                },
                {
                  id: "ap9-t5",
                  text: "Run an end-to-end eval task requiring skills, MCP, subagents, task graph, and compaction—proving context isolation helped",
                  detail:
                    "Compare flat single-context execution vs. context-isolated subagent execution on accuracy, peak context length, and cost."
                }
              ],
              systemDesign: [
                {
                  heading: "Subagents as Context Garbage Collection",
                  body:
                    "Even on sequential tasks, delegating noisy log-grepping or codebase exploration to a disposable subagent keeps 30k tokens of dead-end reads out of the main agent's attention window."
                }
              ],
              tradeoffs: [
                {
                  heading: "Isolation Cleanliness vs. Cold-Start Redundancy",
                  body:
                    "Fresh subagents avoid context clutter but may re-read files the parent already saw unless given crisp briefs and file pointers."
                }
              ],
              resources: [
                "Decoding AI: Subagents are Context Engineering"
              ]
            }
          ]
        }
      ]
    },
    {
      id: "agentic-p10",
      trackId: "agentic-ai",
      phaseGroupId: "agentic-phase-5",
      phaseGroupTitle: "Phase 5 · Loops, Long-Running Agents & Self-Improvement (~5 weeks)",
      phaseGroupOrder: 5,
      index: "P10",
      title: "Long-Running Agent: Initializer Plus Worker, Multi-Session",
      shortTitle: "Multi-Session Long-Running Agent",
      status: "upcoming",
      duration: "~1.5 weeks",
      isMinimumPath: true,
      summary:
        "Implement Anthropic's multi-session long-running harness pattern: an initializer session that creates a structured feature list JSON, progress file, init script, and initial git commit, followed by incremental worker sessions that each complete one feature, verify end-to-end, commit, and hand off—guarded against premature completion.",
      knowledgeFile: null,
      knowledgeFallback: null,
      readingList: [
        {
          id: "ap10-r1",
          title: "Effective harnesses for long-running agents (Anthropic)",
          url: "https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents",
          extraLinks: [],
          note: "The initializer + coding agent pattern, feature list JSON, and progress file.",
          mustRead: true,
          tags: ["Anthropic", "Long-Running", "Harness"]
        },
        {
          id: "ap10-r2",
          title: "Harness design for long-running application development (Anthropic)",
          url: "https://www.anthropic.com/engineering/harness-design-long-running-apps",
          extraLinks: [],
          note: "Addressing context anxiety, clean session resets, and end-to-end app verification.",
          mustRead: true,
          tags: ["Anthropic", "Harness"]
        },
        {
          id: "ap10-r3",
          title: "Demystifying evals for AI agents (Anthropic)",
          url: "https://anthropic.com/engineering/demystifying-evals-for-ai-agents",
          extraLinks: [],
          note: "Measuring completion rate and regressions across multi-session runs.",
          mustRead: false,
          tags: ["Anthropic", "Eval"]
        }
      ],
      phases: [
        {
          id: "ap10-phase-1",
          title: "Build Plan · Initializer + Incremental Worker Architecture",
          days: [
            {
              id: "ap10-s1",
              label: "Step 1",
              title: "Initializer Session & Externalized Handoff Artifacts",
              deliverable: "Initializer runner producing features.json, progress.md, init.sh & git commit #1",
              keySkill: "Structured multi-session bootstrapping",
              tasks: [
                {
                  id: "ap10-t1",
                  text: "Build the initializer agent session that decomposes the app spec into a structured feature list (JSON with pass/fail flags)",
                  detail:
                    "Start every feature marked `passes: false` with concrete acceptance criteria so progress is machine-verifiable."
                },
                {
                  id: "ap10-t2",
                  text: "Have the initializer generate a progress log, an executable init/health-check script, and a clean initial git commit",
                  detail:
                    "Ensure every future worker session can orient itself in seconds via git log, progress file, and init.sh."
                }
              ],
              systemDesign: [
                {
                  heading: "Why Compaction Alone Fails on Multi-Hour Builds",
                  body:
                    "Anthropic found single-window compaction leads models to one-shot entire apps, lose track of half-built features, or declare victory early. Splitting setup (initializer) from bounded incremental work (workers) externalizes state into git + JSON."
                }
              ],
              tradeoffs: [
                {
                  heading: "Granular Feature JSON vs. Freeform Markdown Plans",
                  body:
                    "Models are far less likely to silently overwrite or prematurely check off structured JSON feature records than bullet lists in Markdown."
                }
              ],
              resources: [
                "Anthropic: Effective harnesses for long-running agents"
              ]
            },
            {
              id: "ap10-s2",
              label: "Step 2",
              title: "Incremental Worker Loop, E2E Verification & Anti-Early-Stop Guard",
              deliverable: "Multi-session worker loop building a non-trivial app with measured completion rate",
              keySkill: "Session handoffs & completion-rate measurement",
              tasks: [
                {
                  id: "ap10-t3",
                  text: "Build the worker session loop: orient -> pick 1 failing feature -> implement -> verify E2E -> commit -> update progress",
                  detail:
                    "Run a fresh context window per session so context anxiety and rot never compound across features."
                },
                {
                  id: "ap10-t4",
                  text: "Guard against the 'declares itself done too early' failure with deterministic verification gates",
                  detail:
                    "Require real end-to-end checks (tests, HTTP/browser checks) before a feature flips to `passes: true` and block stop until criteria pass."
                },
                {
                  id: "ap10-t5",
                  text: "Build a non-trivial app across many context windows and measure feature completion rate, regressions, and total cost",
                  detail:
                    "Log session-by-session progress, reverts, and failure modes."
                }
              ],
              systemDesign: [
                {
                  heading: "One Feature Per Clean Commit",
                  body:
                    "Forcing each worker to leave the repository in a clean, tested, committed state guarantees that a bad session can be cleanly reverted via git without corrupting prior work."
                }
              ],
              tradeoffs: [
                {
                  heading: "Reset Frequency vs. Orientation Cost",
                  body:
                    "Resetting context after every feature repeats a small orientation cost, yet prevents cascading context drift and keeps per-session quality high."
                }
              ],
              resources: [
                "Anthropic: Harness design for long-running application development",
                "Anthropic: Demystifying evals for AI agents"
              ]
            }
          ]
        }
      ]
    },
    {
      id: "agentic-p11",
      trackId: "agentic-ai",
      phaseGroupId: "agentic-phase-5",
      phaseGroupTitle: "Phase 5 · Loops, Long-Running Agents & Self-Improvement (~5 weeks)",
      phaseGroupOrder: 5,
      index: "P11",
      title: "Durable Runtime: Crash-Proof & Human-in-the-Loop",
      shortTitle: "Durable Agent Runtime",
      status: "upcoming",
      duration: "~1.5 weeks",
      isMinimumPath: false,
      summary:
        "Wrap your P10 multi-session agent loop in Temporal (or an equivalent durable checkpoint-and-resume engine) where every LLM and tool call is a retryable idempotent activity, supporting pause-for-approval human signals, scheduled/background runs, and budget kill-switches—proven with a mid-run worker-kill recovery demo.",
      knowledgeFile: null,
      knowledgeFallback: null,
      readingList: [
        {
          id: "ap11-r1",
          title: "Of course you can build dynamic AI agents with Temporal",
          url: "https://temporal.io/blog/of-course-you-can-build-dynamic-ai-agents-with-temporal",
          extraLinks: [],
          note: "Why deterministic workflow code still allows non-deterministic agent decisions.",
          mustRead: true,
          tags: ["Temporal", "Durable Execution"]
        },
        {
          id: "ap11-r2",
          title: "Side-by-side demo: agent with and without Temporal",
          url: "https://github.com/temporal-community/code-exchange/issues/99",
          extraLinks: [],
          note: "Shows crash recovery clearly.",
          mustRead: false,
          tags: ["Temporal", "Demo"]
        },
        {
          id: "ap11-r3",
          title: "Mistral Workflows & Cloudflare Agents Durable Execution Docs",
          url: "https://docs.mistral.ai/workflows",
          extraLinks: [
            {
              label: "Cloudflare Agents Durable Execution",
              url: "https://developers.cloudflare.com/agents/api-reference/durable-execution/"
            }
          ],
          note: "Alternative designs: pause on human signal, checkpoint with stash and recover.",
          mustRead: false,
          tags: ["Docs", "Durable Execution"]
        },
        {
          id: "ap11-r4",
          title: "durable-agents (Temporal-backed framework)",
          url: "https://github.com/piotrwachowski/durable-agents",
          extraLinks: [],
          note: "Community, alpha. A small Temporal-backed agent framework you can read in an afternoon.",
          mustRead: false,
          tags: ["Community", "Alpha", "Temporal"]
        }
      ],
      phases: [
        {
          id: "ap11-phase-1",
          title: "Build Plan · Temporal Checkpointing, Signals & Crash Recovery",
          days: [
            {
              id: "ap11-s1",
              label: "Step 1",
              title: "Checkpointed Activities & Idempotent Tools",
              deliverable: "P10 loop wrapped in Temporal workflow with retryable activities",
              keySkill: "Durable execution & idempotency keys",
              tasks: [
                {
                  id: "ap11-t1",
                  text: "Wrap every LLM call and tool execution as a checkpointed, retryable Temporal activity",
                  detail:
                    "Keep workflow orchestration deterministic while isolating non-deterministic API/tool side effects inside activities."
                },
                {
                  id: "ap11-t2",
                  text: "Make side-effecting tools idempotent (idempotency keys / state checks before re-applying)",
                  detail:
                    "Guarantee that network retries or worker restarts never double-post PR comments, double-charge, or corrupt files."
                }
              ],
              systemDesign: [
                {
                  heading: "Crash Recovery Without Re-Paying Token Costs",
                  body:
                    "Long-running agents run for hours and inevitably hit OOMs, deploys, or API outages. Recording every activity result in an event history lets a restarted worker replay completed steps in milliseconds without re-running prior LLM calls."
                }
              ],
              tradeoffs: [
                {
                  heading: "Activity Granularity vs. Payload Size",
                  body:
                    "Coarse activities lose more progress on crash; overly chatty micro-activities bloat workflow history. Store large artifacts externally and pass references through Temporal history."
                }
              ],
              resources: [
                "Temporal: Of course you can build dynamic AI agents with Temporal",
                "durable-agents repo"
              ]
            },
            {
              id: "ap11-s2",
              label: "Step 2",
              title: "Human-in-the-Loop Signals, Schedules, Budget Kill-Switch & Kill Demo",
              deliverable: "HITL approval signals + budget kill-switch + mid-run crash recovery video",
              keySkill: "Long-lived workflow signals & operational safety",
              tasks: [
                {
                  id: "ap11-t3",
                  text: "Add pause-for-approval human-in-the-loop signals plus background and scheduled run triggers",
                  detail:
                    "Let a workflow sleep for hours or days waiting on human approval at zero compute cost."
                },
                {
                  id: "ap11-t4",
                  text: "Implement hard token/USD budget kill-switches and graceful cancellation handlers",
                  detail:
                    "Abort runaway loops deterministically when cumulative spend or retry count exceeds policy."
                },
                {
                  id: "ap11-t5",
                  text: "Kill the worker process mid-run (`kill -9`), restart it, verify zero redone steps, and record a demo video",
                  detail:
                    "Capture event-history proof that completed LLM/tool calls were replayed from checkpoints rather than re-executed."
                }
              ],
              systemDesign: [
                {
                  heading: "Zero-Cost Durable Waiting",
                  body:
                    "Unlike polling loops that pin containers and burn memory while awaiting human review, signal-driven durable workflows dehydrate cleanly and wake instantly when approval arrives."
                }
              ],
              tradeoffs: [
                {
                  heading: "Temporal Ops Overhead vs. Custom SQLite Checkpointing",
                  body:
                    "Temporal provides battle-tested replay, signals, retries, and visibility UI out of the box, at the cost of running a Temporal server; lightweight SQLite state machines deploy simpler but require hand-rolling edge cases."
                }
              ],
              resources: [
                "Side-by-side demo: agent with and without Temporal",
                "Mistral Workflows & Cloudflare Agents durable execution docs"
              ]
            }
          ]
        }
      ]
    },
    {
      id: "agentic-p12",
      trackId: "agentic-ai",
      phaseGroupId: "agentic-phase-5",
      phaseGroupTitle: "Phase 5 · Loops, Long-Running Agents & Self-Improvement (~5 weeks)",
      phaseGroupOrder: 5,
      index: "P12",
      title: "Self-Improving Agent With Guardrails",
      shortTitle: "Guarded Self-Improving Agent",
      status: "upcoming",
      duration: "~2 weeks",
      isMinimumPath: false,
      summary:
        "Build self-improvement mechanisms in strict risk order—(1) Reflexion/ExpeL lessons memory, (2) Voyager-style test-gated executable skill library with confidence/utility scores, (3) GEPA-style trajectory prompt evolution, and (4) optional harness edits—where every candidate change is reversible and selected on a held-out eval set plotting plasticity gains vs. stability regressions.",
      knowledgeFile: null,
      knowledgeFallback: null,
      readingList: [
        {
          id: "ap12-r1",
          title: "Reflexion",
          url: "https://arxiv.org/abs/2303.11366",
          extraLinks: [
            {
              label: "Code",
              url: "https://github.com/noahshinn024/reflexion"
            }
          ],
          note: "Verbal feedback stored in an episodic buffer.",
          mustRead: true,
          tags: ["Paper", "Self-Improvement"]
        },
        {
          id: "ap12-r2",
          title: "Voyager",
          url: "https://arxiv.org/pdf/2305.16291",
          extraLinks: [],
          note: "Curriculum, executable skill library, iterative prompting with self-verification.",
          mustRead: true,
          tags: ["Paper", "Skill Library"]
        },
        {
          id: "ap12-r3",
          title: "GEPA: Reflective Prompt Evolution Can Outperform RL",
          url: "https://arxiv.org/pdf/2507.19457",
          extraLinks: [
            {
              label: "Code",
              url: "https://github.com/gepa-ai/gepa"
            }
          ],
          note: "Prompt evolution from trajectories on a Pareto frontier.",
          mustRead: true,
          tags: ["Paper", "Prompt Evolution"]
        },
        {
          id: "ap12-r4",
          title: "Darwin Gödel Machine",
          url: "https://arxiv.org/abs/2505.22954",
          extraLinks: [],
          note: "An agent that edits its own code, validated empirically. Read the safety precautions (sandboxing, oversight).",
          mustRead: false,
          tags: ["Paper", "Safety", "Self-Modification"]
        },
        {
          id: "ap12-r5",
          title: "Are Self-Evolving Agents Continual Learners?",
          url: "https://arxiv.org/pdf/2610.25858",
          extraLinks: [
            {
              label: "Recursive Self-Evolving Agents via Held-Out Selection",
              url: "https://arxiv.org/pdf/2606.28374"
            }
          ],
          note: "Both preprints: the plasticity vs. stability evidence and why held-out selection matters.",
          mustRead: true,
          tags: ["Preprint", "Plasticity vs Stability"]
        },
        {
          id: "ap12-r6",
          title: "A Survey of Self-Evolving Agents (TMLR 2026)",
          url: "https://arxiv.org/pdf/2507.21046v4",
          extraLinks: [],
          note: "Map of the self-evolving agents field.",
          mustRead: false,
          tags: ["Paper", "Survey"]
        },
        {
          id: "ap12-r7",
          title: "The Hitchhiker’s Guide to Agentic AI (Section 27.6)",
          url: "https://arxiv.org/pdf/2606.24937",
          extraLinks: [],
          note: "Preprint: the self-evolution risk ladder.",
          mustRead: false,
          tags: ["Preprint", "Risk Ladder"]
        },
        {
          id: "ap12-r8",
          title: "Skill Libraries: EvoSkill & SELM",
          url: "https://arxiv.org/html/2603.02766",
          extraLinks: [
            {
              label: "SELM Paper",
              url: "https://arxiv.org/pdf/2610.24630"
            }
          ],
          note: "Both preprints: skill confidence/utility tracking and pruning.",
          mustRead: false,
          tags: ["Preprint", "Skill Library"]
        }
      ],
      phases: [
        {
          id: "ap12-phase-1",
          title: "Build Plan · Risk-Ordered Self-Improvement & Held-Out Selection",
          days: [
            {
              id: "ap12-s1",
              label: "Step 1",
              title: "Lessons Memory & Test-Gated Executable Skill Library",
              deliverable: "Reflexion lessons buffer + Voyager-style verified skill library",
              keySkill: "Low- and medium-risk continual learning",
              tasks: [
                {
                  id: "ap12-t1",
                  text: "Implement Tier 1 (low risk): Reflexion/ExpeL-style verbal lessons extracted from failed trajectories",
                  detail:
                    "Store concise failure reflections indexed by task pattern so the agent avoids repeating past mistakes."
                },
                {
                  id: "ap12-t2",
                  text: "Implement Tier 2 (medium risk): Voyager-style executable skill library gated by automated tests",
                  detail:
                    "Only save skills that pass verification tests; track per-skill confidence and utility scores and prune low-utility skills (EvoSkill/SELM style)."
                }
              ],
              systemDesign: [
                {
                  heading: "The Self-Improvement Risk Ladder",
                  body:
                    "Episodic lessons are low risk, persistent skill authoring is medium risk, prompt self-editing is high risk, and code/architecture modification is very high risk. Climbing the ladder in order lets you validate safety gates before increasing blast radius."
                }
              ],
              tradeoffs: [
                {
                  heading: "Skill Library Bloat vs. Reuse",
                  body:
                    "Saving every one-off helper script pollutes skill retrieval; tracking utility scores and pruning unused or brittle skills keeps reuse high."
                }
              ],
              resources: [
                "Reflexion (arXiv:2303.11366) & Voyager (arXiv:2305.16291)",
                "EvoSkill & SELM preprints"
              ]
            },
            {
              id: "ap12-s2",
              label: "Step 2",
              title: "Trajectory Prompt Evolution, Held-Out Gate & Plasticity/Stability Plot",
              deliverable: "GEPA-style evolver + reversible held-out selector + gain/regression plot",
              keySkill: "Held-out selection & plasticity-stability measurement",
              tasks: [
                {
                  id: "ap12-t3",
                  text: "Implement Tier 3 (high risk): GEPA-style reflective prompt evolution from execution trajectories (plus optional Tier 4 harness edits)",
                  detail:
                    "Maintain a Pareto frontier of prompt/harness candidates rather than greedy single-metric hill climbing."
                },
                {
                  id: "ap12-t4",
                  text: "Enforce versioned, reversible changes gated strictly by a held-out evaluation split",
                  detail:
                    "Reject any candidate lesson, skill, or prompt edit that overfits training trajectories or regresses held-out performance."
                },
                {
                  id: "ap12-t5",
                  text: "Plot gains on new tasks alongside any regressions on old tasks (plasticity vs. stability)",
                  detail:
                    "Papers show no method achieves both high plasticity and high stability; honestly reporting that trade-off is the core deliverable."
                }
              ],
              systemDesign: [
                {
                  heading: "Why Held-Out Selection Is Mandatory",
                  body:
                    "Self-editing agents routinely overfit to recent failure traces, memorizing narrow rules that break older capabilities. Held-out validation + instant rollback turns self-evolution into disciplined engineering."
                }
              ],
              tradeoffs: [
                {
                  heading: "Plasticity vs. Stability",
                  body:
                    "Aggressive prompt/skill rewrites learn fast on new task distributions but cause catastrophic regressions on previously solved tasks; conservative gates preserve stability at slower adaptation speed."
                }
              ],
              resources: [
                "GEPA (arXiv:2507.19457)",
                "Are Self-Evolving Agents Continual Learners? & Held-Out Selection preprints"
              ]
            }
          ]
        }
      ]
    },
    {
      id: "agentic-p13",
      trackId: "agentic-ai",
      phaseGroupId: "agentic-phase-6",
      phaseGroupTitle: "Phase 6 · Mega Project (~5 weeks)",
      phaseGroupOrder: 6,
      index: "P13",
      title: "Your Own Multi-Agent Assistant, End to End",
      shortTitle: "End-to-End Multi-Agent Assistant",
      status: "upcoming",
      duration: "~5 weeks",
      isMinimumPath: true,
      summary:
        "Combine every component from P1–P12—harness (P7–P9), governed memory (P1, P2, P5), context engineering (P6), multi-agent orchestrator (P3, P4), durable runtime (P10, P11), and gated self-improvement (P12)—into a real background multi-agent assistant reachable via CLI or chat, complete with architecture/ablation README, trace dashboard, 3-minute demo, and a MAST failure postmortem blog post.",
      knowledgeFile: null,
      knowledgeFallback: null,
      readingList: [
        {
          id: "ap13-r1",
          title: "Revisit: Core Architecture Essays (Anthropic, Cognition, Manus)",
          url: "https://www.anthropic.com/engineering/multi-agent-research-system",
          extraLinks: [
            {
              label: "Anthropic Long-Running Harnesses",
              url: "https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents"
            },
            {
              label: "Cognition: Don't Build Multi-Agents",
              url: "https://cognition.ai/blog/dont-build-multi-agents"
            },
            {
              label: "Cognition: What's Actually Working",
              url: "https://cognition.ai/blog/multi-agents-working"
            },
            {
              label: "Manus Context Engineering",
              url: "https://manus.im/en/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus"
            }
          ],
          note: "Revisit Anthropic’s multi-agent and harness posts, Cognition’s two essays, and the Manus post before integrating all subsystems.",
          mustRead: true,
          tags: ["Cross-Ref", "Architecture"]
        },
        {
          id: "ap13-r2",
          title: "Reference Implementations: Open Deep Research & agents-from-scratch (LangChain)",
          url: "https://github.com/langchain-ai/open_deep_research",
          extraLinks: [
            {
              label: "agents-from-scratch",
              url: "https://github.com/langchain-ai/agents-from-scratch"
            }
          ],
          note: "Reference implementations from the LangChain team (named in the Latent Space show notes): Open Deep Research and agents-from-scratch (human-in-the-loop and memory).",
          mustRead: false,
          tags: ["Reference Repo", "LangChain"]
        },
        {
          id: "ap13-r3",
          title: "Evaluation Suite: Terminal-Bench, LongMemEval & MERIT",
          url: "https://www.tbench.ai/",
          extraLinks: [
            {
              label: "LongMemEval",
              url: "https://arxiv.org/abs/2410.10813"
            },
            {
              label: "MERIT",
              url: "https://arxiv.org/abs/2609.05441"
            }
          ],
          note: "Terminal-Bench for coding-agent runs, and LongMemEval / MERIT under P1 for the memory layer.",
          mustRead: false,
          tags: ["Cross-Ref", "Eval"]
        },
        {
          id: "ap13-r4",
          title: "Publishing Playbook: Failure Writeups Using MAST Categories",
          url: "https://arxiv.org/abs/2503.13657",
          extraLinks: [],
          note: "Write up one failure per project using the MAST categories. Hiring writeups of this kind are what recent agent-role postings ask for (evals, harness, memory, durable execution).",
          mustRead: false,
          tags: ["Publishing", "Portfolio", "MAST"]
        }
      ],
      phases: [
        {
          id: "ap13-phase-1",
          title: "Build Plan · Full-Stack Integration, Observability & Public Launch",
          days: [
            {
              id: "ap13-s1",
              label: "Step 1",
              title: "Domain Scoping & End-to-End Subsystem Integration",
              deliverable: "Working background multi-agent assistant reachable via CLI or chat",
              keySkill: "Cross-layer systems integration",
              tasks: [
                {
                  id: "ap13-t1",
                  text: "Pick one concrete high-leverage domain (e.g., GitHub ticket-to-reviewed-PR engineering teammate or personal research-and-ops assistant)",
                  detail:
                    "Define crisp end-to-end tasks, real external integrations, and measurable success metrics before wiring subsystems."
                },
                {
                  id: "ap13-t2",
                  text: "Integrate your harness (P7–P9), governed memory (P1/P2/P5), context layer (P6), orchestrator (P3/P4), durable runtime (P10/P11), and gated self-improvement (P12)",
                  detail:
                    "Keep clean interface boundaries between layers so every module can be benchmarked, ablated, or extracted independently."
                },
                {
                  id: "ap13-t3",
                  text: "Expose the assistant as a durable background agent reachable through CLI or chat with human approval hooks",
                  detail:
                    "Support async job submission, status inspection, mid-run steering, and pause-for-approval workflows."
                }
              ],
              systemDesign: [
                {
                  heading: "Vertical Integration Without Monolith Sprawl",
                  body:
                    "Combining six agent subsystems tests every boundary: memory writes must flow through approval gates, subagent artifacts must respect KV-cache discipline, and durable checkpoints must capture tool side effects cleanly."
                }
              ],
              tradeoffs: [
                {
                  heading: "Single Real Domain vs. Generic 'Everything Agent'",
                  body:
                    "Narrowing to one concrete domain unlocks real end-to-end evals, authentic failure modes, and compelling benchmarks rather than shallow toy demos."
                }
              ],
              resources: [
                "LangChain: Open Deep Research & agents-from-scratch",
                "Anthropic, Cognition & Manus core essays"
              ]
            },
            {
              id: "ap13-s2",
              label: "Step 2",
              title: "Trace Dashboard, Ablations & Open-Source Extraction",
              deliverable: "Trace dashboard + README with ablations + 1 extracted open-source package",
              keySkill: "Observability, ablation reporting & OSS packaging",
              tasks: [
                {
                  id: "ap13-t4",
                  text: "Build a trace dashboard visualizing multi-agent runs, token/cache metrics, durable checkpoints, and memory diffs",
                  detail:
                    "Make every agent decision, subagent brief, tool call, and cost breakdown inspectable."
                },
                {
                  id: "ap13-t5",
                  text: "Run end-to-end ablations (Terminal-Bench / LongMemEval / domain suite) and publish the architecture + ablations README",
                  detail:
                    "Lead every resume bullet and README headline with measured results (e.g. 'cut cost per task by X% with Y technique')."
                },
                {
                  id: "ap13-t6",
                  text: "Extract and open-source one reusable piece (your memory library or eval harness) with clean docs and tests",
                  detail:
                    "Many senior agent-engineering postings specifically reward open-source harness/memory/eval artifacts."
                }
              ],
              systemDesign: [
                {
                  heading: "Observability as a First-Class Feature",
                  body:
                    "Without a trace dashboard spanning orchestrator spans, cache hits, memory provenance, and durable checkpoints, debugging a 45-minute background agent run is guesswork."
                }
              ],
              tradeoffs: [
                {
                  heading: "Extracting a Clean Library vs. Keeping It Coupled",
                  body:
                    "Separating your memory engine or eval harness forces clean interfaces and makes your work immediately verifiable by external engineers."
                }
              ],
              resources: [
                "Terminal-Bench, LongMemEval & MERIT"
              ]
            },
            {
              id: "ap13-s3",
              label: "Step 3",
              title: "3-Minute Demo & MAST Postmortem Blog Post",
              deliverable: "3-minute demo video + engineering blog post on what broke",
              keySkill: "Technical storytelling backed by failure data",
              tasks: [
                {
                  id: "ap13-t7",
                  text: "Record a crisp 3-minute end-to-end demo showing durable execution, approval gates, trace inspection, and real output",
                  detail:
                    "Show both happy-path execution and a real recovery/safety moment (crash resume or blocked unsafe action)."
                },
                {
                  id: "ap13-t8",
                  text: "Publish one engineering blog post analyzing what broke across the system using MAST failure categories",
                  detail:
                    "Detail concrete failures encountered, trace evidence, and the exact architectural fixes with before/after metrics."
                }
              ],
              systemDesign: [
                {
                  heading: "Failure Analysis Signals Senior Engineering Depth",
                  body:
                    "Anyone can record a cherry-picked demo. Publishing rigorous MAST-categorized failure writeups with measured ablations proves production systems mastery."
                }
              ],
              tradeoffs: [
                {
                  heading: "Honest Trade-Off Reporting vs. Hype",
                  body:
                    "Showing where multi-agent failed, where compaction hurt, or where self-improvement regressed builds far more credibility with Staff/Principal interviewers than claiming 100% accuracy."
                }
              ],
              resources: [
                "MAST paper (arXiv:2503.13657)"
              ]
            }
          ]
        }
      ]
    }
  ]
};
