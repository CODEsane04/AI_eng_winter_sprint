-- Migration: Initialize AI Engineering & Agentic AI Roadmap Tracker Schema
-- Generated programmatically from tracker/data.js so seed data stays 100% in sync.
-- Idempotent: safe to re-run without duplicating rows or failing on existing objects.

-- =============================================================================
-- 1. Catalog Tables (Public Read)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.tracks (
  id text PRIMARY KEY,
  index_label text NOT NULL,
  title text NOT NULL,
  short_title text NOT NULL,
  tagline text,
  badge text,
  status text NOT NULL DEFAULT 'in_progress',
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.projects (
  id text PRIMARY KEY,
  track_id text NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
  phase_group_id text NOT NULL,
  phase_group_title text NOT NULL,
  phase_group_order integer NOT NULL DEFAULT 1,
  index_label text NOT NULL,
  title text NOT NULL,
  short_title text NOT NULL,
  status text NOT NULL DEFAULT 'upcoming',
  duration text,
  is_minimum_path boolean NOT NULL DEFAULT false,
  summary text,
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.reading_links (
  id text PRIMARY KEY,
  track_id text NOT NULL REFERENCES public.tracks(id) ON DELETE CASCADE,
  project_id text REFERENCES public.projects(id) ON DELETE CASCADE,
  is_track_essential boolean NOT NULL DEFAULT false,
  title text NOT NULL,
  url text,
  extra_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  note text,
  must_read boolean NOT NULL DEFAULT false,
  tags text[] NOT NULL DEFAULT '{}'::text[],
  sort_order integer NOT NULL DEFAULT 0
);

-- =============================================================================
-- 2. Per-User Progress & Settings Tables (Strict Owner-Only RLS)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.user_task_progress (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id text NOT NULL,
  completed boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, task_id)
);

CREATE TABLE IF NOT EXISTS public.user_reading_progress (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reading_id text NOT NULL,
  completed boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, reading_id)
);

CREATE TABLE IF NOT EXISTS public.user_day_notes (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  note_key text NOT NULL,
  content text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, note_key)
);

CREATE TABLE IF NOT EXISTS public.user_project_settings (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id text NOT NULL,
  live_url text,
  knowledge_override text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, project_id)
);

-- =============================================================================
-- 3. Indexes & updated_at Trigger
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_projects_track_id
  ON public.projects (track_id, phase_group_order, sort_order);
CREATE INDEX IF NOT EXISTS idx_reading_links_project_id
  ON public.reading_links (project_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_reading_links_track_essential
  ON public.reading_links (track_id, is_track_essential, sort_order);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_user_task_progress_updated_at ON public.user_task_progress;
CREATE TRIGGER trg_user_task_progress_updated_at
  BEFORE UPDATE ON public.user_task_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_user_reading_progress_updated_at ON public.user_reading_progress;
CREATE TRIGGER trg_user_reading_progress_updated_at
  BEFORE UPDATE ON public.user_reading_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_user_day_notes_updated_at ON public.user_day_notes;
CREATE TRIGGER trg_user_day_notes_updated_at
  BEFORE UPDATE ON public.user_day_notes
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_user_project_settings_updated_at ON public.user_project_settings;
CREATE TRIGGER trg_user_project_settings_updated_at
  BEFORE UPDATE ON public.user_project_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- 4. Row-Level Security (RLS) & Role Grants
-- =============================================================================

ALTER TABLE public.tracks ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.tracks TO anon, authenticated;
DROP POLICY IF EXISTS "public_read_tracks" ON public.tracks;
CREATE POLICY "public_read_tracks"
  ON public.tracks
  FOR SELECT
  TO anon, authenticated
  USING (true);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.projects TO anon, authenticated;
DROP POLICY IF EXISTS "public_read_projects" ON public.projects;
CREATE POLICY "public_read_projects"
  ON public.projects
  FOR SELECT
  TO anon, authenticated
  USING (true);

ALTER TABLE public.reading_links ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.reading_links TO anon, authenticated;
DROP POLICY IF EXISTS "public_read_reading_links" ON public.reading_links;
CREATE POLICY "public_read_reading_links"
  ON public.reading_links
  FOR SELECT
  TO anon, authenticated
  USING (true);

ALTER TABLE public.user_task_progress ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_task_progress TO authenticated;
DROP POLICY IF EXISTS "user_task_progress_select_own" ON public.user_task_progress;
CREATE POLICY "user_task_progress_select_own"
  ON public.user_task_progress
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "user_task_progress_insert_own" ON public.user_task_progress;
CREATE POLICY "user_task_progress_insert_own"
  ON public.user_task_progress
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "user_task_progress_update_own" ON public.user_task_progress;
CREATE POLICY "user_task_progress_update_own"
  ON public.user_task_progress
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "user_task_progress_delete_own" ON public.user_task_progress;
CREATE POLICY "user_task_progress_delete_own"
  ON public.user_task_progress
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

ALTER TABLE public.user_reading_progress ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_reading_progress TO authenticated;
DROP POLICY IF EXISTS "user_reading_progress_select_own" ON public.user_reading_progress;
CREATE POLICY "user_reading_progress_select_own"
  ON public.user_reading_progress
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "user_reading_progress_insert_own" ON public.user_reading_progress;
CREATE POLICY "user_reading_progress_insert_own"
  ON public.user_reading_progress
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "user_reading_progress_update_own" ON public.user_reading_progress;
CREATE POLICY "user_reading_progress_update_own"
  ON public.user_reading_progress
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "user_reading_progress_delete_own" ON public.user_reading_progress;
CREATE POLICY "user_reading_progress_delete_own"
  ON public.user_reading_progress
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

ALTER TABLE public.user_day_notes ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_day_notes TO authenticated;
DROP POLICY IF EXISTS "user_day_notes_select_own" ON public.user_day_notes;
CREATE POLICY "user_day_notes_select_own"
  ON public.user_day_notes
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "user_day_notes_insert_own" ON public.user_day_notes;
CREATE POLICY "user_day_notes_insert_own"
  ON public.user_day_notes
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "user_day_notes_update_own" ON public.user_day_notes;
CREATE POLICY "user_day_notes_update_own"
  ON public.user_day_notes
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "user_day_notes_delete_own" ON public.user_day_notes;
CREATE POLICY "user_day_notes_delete_own"
  ON public.user_day_notes
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

ALTER TABLE public.user_project_settings ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_project_settings TO authenticated;
DROP POLICY IF EXISTS "user_project_settings_select_own" ON public.user_project_settings;
CREATE POLICY "user_project_settings_select_own"
  ON public.user_project_settings
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "user_project_settings_insert_own" ON public.user_project_settings;
CREATE POLICY "user_project_settings_insert_own"
  ON public.user_project_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "user_project_settings_update_own" ON public.user_project_settings;
CREATE POLICY "user_project_settings_update_own"
  ON public.user_project_settings
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "user_project_settings_delete_own" ON public.user_project_settings;
CREATE POLICY "user_project_settings_delete_own"
  ON public.user_project_settings
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- =============================================================================
-- 5. Idempotent Seed Data (Tracks, Projects, and All Reading Links)
-- =============================================================================

INSERT INTO public.tracks (id, index_label, title, short_title, tagline, badge, status, sort_order)
VALUES
  ('ai-engineering', '01', 'AI Engineering Core Track', 'AI Engineering', '5 production AI systems sprints — Multimodal RAG, LLM Gateway, MCP Agents, Fine-Tuning & Voice AI', '5 projects', 'in_progress', 1),
  ('agentic-ai', '02', 'Agentic AI Core Track', 'Agentic AI', '13 projects across 6 phases — Agent Memory, Multi-Agent Systems, Context Engineering, Harnesses, Durable Loops & Self-Improvement', '13 projects · 6 phases', 'in_progress', 2)
ON CONFLICT (id) DO UPDATE SET
  index_label = EXCLUDED.index_label,
  title = EXCLUDED.title,
  short_title = EXCLUDED.short_title,
  tagline = EXCLUDED.tagline,
  badge = EXCLUDED.badge,
  status = EXCLUDED.status,
  sort_order = EXCLUDED.sort_order;

INSERT INTO public.projects (id, track_id, phase_group_id, phase_group_title, phase_group_order, index_label, title, short_title, status, duration, is_minimum_path, summary, sort_order)
VALUES
  ('multimodal-rag', 'ai-engineering', 'ai-core', 'Core Production Sprints', 1, '01', 'Enterprise Multimodal RAG Engine with CI/CD Eval Gate', 'Multimodal RAG Engine', 'in_progress', '10-day sprint', false, 'Production multimodal RAG engine for messy financial filings and technical PDFs—combining layout-aware Docling parsing, multi-vector table/chart indexing, hybrid Qdrant RRF + Cross-Encoder reranking, deterministic rapidfuzz citation verification, SSE streaming, Langfuse spans, and a two-tier GitHub Actions eval gate.', 1),
  ('llm-gateway', 'ai-engineering', 'ai-core', 'Core Production Sprints', 1, '02', 'Production LLM Gateway: Semantic Caching, Routing & Guardrails', 'Production LLM Gateway', 'upcoming', 'upcoming sprint', false, 'High-throughput LLM proxy featuring semantic vector caching, cost/latency-aware multi-provider routing with fallbacks, input/output PII & prompt-injection guardrails, and per-tenant rate limiting.', 2),
  ('mcp-agent', 'ai-engineering', 'ai-core', 'Core Production Sprints', 1, '03', 'Sandboxed MCP Agent with HITL & Offline Deterministic Tests', 'Sandboxed MCP Agent', 'upcoming', 'upcoming sprint', false, 'Tool-calling agent built on the Model Context Protocol (MCP) with isolated container execution sandboxes, human-in-the-loop approval checkpoints for sensitive actions, and deterministic offline trajectory tests.', 3),
  ('fine-tuning-vllm', 'ai-engineering', 'ai-core', 'Core Production Sprints', 1, '04', 'Task-Specific Fine-Tuning & Self-Hosted Inference (QLoRA + vLLM)', 'QLoRA Fine-Tuning & vLLM', 'upcoming', 'upcoming sprint', false, 'End-to-end domain adaptation pipeline covering dataset curation & filtering, QLoRA adapter training, head-to-head evaluation against frontier APIs, and continuous-batching vLLM deployment.', 4),
  ('voice-ai-agent', 'ai-engineering', 'ai-core', 'Core Production Sprints', 1, '05', 'Real-Time Streaming Voice AI Agent with Barge-In', 'Streaming Voice AI Agent', 'upcoming', 'upcoming sprint', false, 'Sub-500ms full-duplex voice agent streaming WebRTC/WebSocket audio through VAD + streaming STT, incremental LLM token generation, chunked TTS synthesis, and instant user barge-in cancellation.', 5),
  ('agentic-p1', 'agentic-ai', 'agentic-phase-1', 'Phase 1 · Agent Memory (~3 weeks)', 1, 'P1', 'Memory System From Scratch (No Memory Libraries)', 'Memory System From Scratch', 'upcoming', '~1.5 weeks', true, 'Build working, episodic, semantic, and procedural memory stores from scratch in Python + Pydantic + SQLite/sqlite-vec (or Postgres + pgvector) with an extract-dedupe-merge-conflict write path, relevance/recency/importance hybrid retrieval, expiry/forgetting, and a LongMemEval-S benchmark beating full-context and plain-RAG baselines.', 6),
  ('agentic-p2', 'agentic-ai', 'agentic-phase-1', 'Phase 1 · Agent Memory (~3 weeks)', 1, 'P2', 'Agent-Managed Memory (MemGPT/Letta) & File-Based Memory', 'Agent-Managed & File Memory', 'upcoming', '~1.5 weeks', false, 'Build a MemGPT/Letta-style self-edited memory agent with explicit append/search/evict tools under a strict token budget, then build a plain-folder Markdown file-memory alternative and compare both on a task-level eval measuring whether memory actually changes actions.', 7),
  ('agentic-p3', 'agentic-ai', 'agentic-phase-2', 'Phase 2 · Hard Multi-Agent Systems (~4 weeks)', 2, 'P3', 'Research System: Orchestrator, Parallel Subagents & Verifier', 'Multi-Agent Research System', 'upcoming', '~2 weeks', true, 'Build an Anthropic-style read-heavy multi-agent research engine in asyncio or LangGraph + Postgres run state: a lead orchestrator that scales effort to query difficulty, parallel subagents passing file references (never raw text) to prevent the telephone game, plus a verifier and citation agent benchmarked against a single-agent baseline.', 8),
  ('agentic-p4', 'agentic-ai', 'agentic-phase-2', 'Phase 2 · Hard Multi-Agent Systems (~4 weeks)', 2, 'P4', 'Write-Heavy Multi-Agent: Coding Team With Shared State', 'Write-Heavy Coding Team', 'upcoming', '~2 weeks', false, 'Build a write-heavy coding multi-agent team—planner, implementers isolated in separate git worktrees, a single-threaded integrator, and a reviewer—on small tested repos, then annotate failed traces with the 14-mode MAST taxonomy and measure which structural fixes eliminate which failure classes.', 9),
  ('agentic-p5', 'agentic-ai', 'agentic-phase-3', 'Phase 3 · Managing Memory and Context (~3 weeks)', 3, 'P5', 'Shared Memory for the Agent Team (Retrofit P3 & P4)', 'Shared Team Memory & Governance', 'upcoming', '~1.5 weeks', false, 'Retrofit your P3 research and P4 coding teams with governed shared memory: scoped private vs. shared namespaces, record-level provenance, a nightly consolidation job (reflect, merge, expire), an immutable audit log, and a diff-and-approve write gate verified against memory-poisoning and contradiction tests.', 10),
  ('agentic-p6', 'agentic-ai', 'agentic-phase-3', 'Phase 3 · Managing Memory and Context (~3 weeks)', 3, 'P6', 'Context Engineering Lab', 'Context Engineering Lab', 'upcoming', '~1.5 weeks', true, 'Build a modular context assembler and token budget manager with independently toggleable context-engineering techniques—cache-friendly static prefix, append-only history, tool masking, file-offloaded restorable observations, todo-file recitation, and compaction vs. full reset-with-handoff—and produce a full ablation table on one long-horizon task.', 11),
  ('agentic-p7', 'agentic-ai', 'agentic-phase-4', 'Phase 4 · Build the Harness From Scratch (~5 weeks)', 4, 'P7', 'Minimal Harness: Loop, Tools & Sessions', 'Minimal Agent Harness', 'upcoming', '~1.5 weeks', true, 'Build a zero-framework CLI coding-agent harness from scratch: clean tool-calling loop, file read/write/edit, grep, and bash tools, JSONL session recording and deterministic replay, token/event streaming, and an interrupt/steering queue—verified on a slice of Terminal-Bench / SWE-bench Verified.', 12),
  ('agentic-p8', 'agentic-ai', 'agentic-phase-4', 'Phase 4 · Build the Harness From Scratch (~5 weeks)', 4, 'P8', 'Safety Layer: Permissions, Sandbox & Hooks', 'Harness Safety Layer', 'upcoming', '~1.5 weeks', false, 'Harden your P7 harness into a production-grade runtime with allow/ask/deny tool permission policies, Docker or git-worktree execution containment, executable PreToolUse and Stop hooks, and an adversarial prompt-injection test suite built from malicious repo files.', 13),
  ('agentic-p9', 'agentic-ai', 'agentic-phase-4', 'Phase 4 · Build the Harness From Scratch (~5 weeks)', 4, 'P9', 'Extensibility: Skills, Subagents, MCP & Task Graph', 'Harness Extensibility Layer', 'upcoming', '~2 weeks', false, 'Extend your harness with progressive-disclosure on-demand Agent Skills, subagents designed specifically for context isolation, an MCP client, a dependency-aware task graph, and your P6 compaction engine—validated on an end-to-end task proving context isolation improved results.', 14),
  ('agentic-p10', 'agentic-ai', 'agentic-phase-5', 'Phase 5 · Loops, Long-Running Agents & Self-Improvement (~5 weeks)', 5, 'P10', 'Long-Running Agent: Initializer Plus Worker, Multi-Session', 'Multi-Session Long-Running Agent', 'upcoming', '~1.5 weeks', true, 'Implement Anthropic''s multi-session long-running harness pattern: an initializer session that creates a structured feature list JSON, progress file, init script, and initial git commit, followed by incremental worker sessions that each complete one feature, verify end-to-end, commit, and hand off—guarded against premature completion.', 15),
  ('agentic-p11', 'agentic-ai', 'agentic-phase-5', 'Phase 5 · Loops, Long-Running Agents & Self-Improvement (~5 weeks)', 5, 'P11', 'Durable Runtime: Crash-Proof & Human-in-the-Loop', 'Durable Agent Runtime', 'upcoming', '~1.5 weeks', false, 'Wrap your P10 multi-session agent loop in Temporal (or an equivalent durable checkpoint-and-resume engine) where every LLM and tool call is a retryable idempotent activity, supporting pause-for-approval human signals, scheduled/background runs, and budget kill-switches—proven with a mid-run worker-kill recovery demo.', 16),
  ('agentic-p12', 'agentic-ai', 'agentic-phase-5', 'Phase 5 · Loops, Long-Running Agents & Self-Improvement (~5 weeks)', 5, 'P12', 'Self-Improving Agent With Guardrails', 'Guarded Self-Improving Agent', 'upcoming', '~2 weeks', false, 'Build self-improvement mechanisms in strict risk order—(1) Reflexion/ExpeL lessons memory, (2) Voyager-style test-gated executable skill library with confidence/utility scores, (3) GEPA-style trajectory prompt evolution, and (4) optional harness edits—where every candidate change is reversible and selected on a held-out eval set plotting plasticity gains vs. stability regressions.', 17),
  ('agentic-p13', 'agentic-ai', 'agentic-phase-6', 'Phase 6 · Mega Project (~5 weeks)', 6, 'P13', 'Your Own Multi-Agent Assistant, End to End', 'End-to-End Multi-Agent Assistant', 'upcoming', '~5 weeks', true, 'Combine every component from P1–P12—harness (P7–P9), governed memory (P1, P2, P5), context engineering (P6), multi-agent orchestrator (P3, P4), durable runtime (P10, P11), and gated self-improvement (P12)—into a real background multi-agent assistant reachable via CLI or chat, complete with architecture/ablation README, trace dashboard, 3-minute demo, and a MAST failure postmortem blog post.', 18)
ON CONFLICT (id) DO UPDATE SET
  track_id = EXCLUDED.track_id,
  phase_group_id = EXCLUDED.phase_group_id,
  phase_group_title = EXCLUDED.phase_group_title,
  phase_group_order = EXCLUDED.phase_group_order,
  index_label = EXCLUDED.index_label,
  title = EXCLUDED.title,
  short_title = EXCLUDED.short_title,
  status = EXCLUDED.status,
  duration = EXCLUDED.duration,
  is_minimum_path = EXCLUDED.is_minimum_path,
  summary = EXCLUDED.summary,
  sort_order = EXCLUDED.sort_order;

INSERT INTO public.reading_links (id, track_id, project_id, is_track_essential, title, url, extra_links, note, must_read, tags, sort_order)
VALUES
  ('ess-1', 'agentic-ai', NULL, true, 'Building effective agents (Anthropic)', 'https://www.anthropic.com/engineering/building-effective-agents', '[]'::jsonb, 'Workflows vs agents, orchestrator-workers, evaluator-optimizer. Notes that some tooling has since changed, but the core architectural patterns hold.', true, ARRAY['Anthropic', 'Foundations', 'Patterns']::text[], 1),
  ('ess-2', 'agentic-ai', NULL, true, 'Effective context engineering for AI agents (Anthropic)', 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents', '[]'::jsonb, 'Context rot, attention budget, and just-in-time retrieval.', true, ARRAY['Anthropic', 'Context']::text[], 2),
  ('ess-3', 'agentic-ai', NULL, true, 'Context Engineering for AI Agents: Lessons from Building Manus', 'https://manus.im/en/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus', '[]'::jsonb, 'KV-cache hit rate discipline, append-only context, tool masking, and file system as externalized memory.', true, ARRAY['Manus', 'Context', 'KV-Cache']::text[], 3),
  ('ess-4', 'agentic-ai', NULL, true, 'How we built our multi-agent research system (Anthropic)', 'https://www.anthropic.com/engineering/multi-agent-research-system', '[]'::jsonb, 'Lead agent plus parallel subagents, effort scaling, evaluation, and production reliability.', true, ARRAY['Anthropic', 'Multi-Agent']::text[], 4),
  ('ess-5', 'agentic-ai', NULL, true, 'Don’t Build Multi-Agents (Cognition)', 'https://cognition.ai/blog/dont-build-multi-agents', '[]'::jsonb, 'Why sharing full traces matters and actions carry implicit decisions; read together with Cognition''s April 2026 follow-up under P4.', true, ARRAY['Cognition', 'Multi-Agent']::text[], 5),
  ('ess-6', 'agentic-ai', NULL, true, 'Effective harnesses for long-running agents (Anthropic)', 'https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents', '[]'::jsonb, 'Initializer plus worker coding agent pattern, feature list JSON, progress file, and multi-session handoffs.', true, ARRAY['Anthropic', 'Harness', 'Long-Running']::text[], 6),
  ('ess-7', 'agentic-ai', NULL, true, 'How to Build an Agent (Thorsten Ball)', 'https://ampcode.com/notes/how-to-build-an-agent', '[]'::jsonb, 'An agent loop plus three tools, built in about 400 lines of Go.', true, ARRAY['Harness', 'From Scratch']::text[], 7),
  ('ess-8', 'agentic-ai', NULL, true, 'Of course you can build dynamic AI agents with Temporal (Temporal)', 'https://temporal.io/blog/of-course-you-can-build-dynamic-ai-agents-with-temporal', '[]'::jsonb, 'Why deterministic workflow code still allows non-deterministic agent decisions and crash-proof checkpointed activities.', true, ARRAY['Temporal', 'Durable Execution']::text[], 8),
  ('rag-r1', 'ai-engineering', 'multimodal-rag', false, 'IBM Docling Official Documentation', 'https://docling-project.github.io/docling/', '[]'::jsonb, 'Day 1: Focus on DocumentConverter, layout-aware reading order, Markdown/HTML table export, and picture extraction.', true, ARRAY['Day 1', 'Parsing', 'Docs']::text[], 1),
  ('rag-r2', 'ai-engineering', 'multimodal-rag', false, 'Anthropic Engineering — Contextual Retrieval', 'https://www.anthropic.com/news/contextual-retrieval', '[]'::jsonb, 'Days 2–4: Read in full; motivates contextual chunk breadcrumbs, hybrid BM25 + dense search, and reranking.', true, ARRAY['Day 2', 'Anthropic', 'Retrieval']::text[], 2),
  ('rag-r3', 'ai-engineering', 'multimodal-rag', false, 'Qdrant Official Docs — Hybrid Queries', 'https://qdrant.tech/documentation/concepts/hybrid-queries/', '[{"label":"Payload Indexes","url":"https://qdrant.tech/documentation/concepts/indexing/#payload-index"}]'::jsonb, 'Day 3: Named dense + sparse BM25 vectors, Reciprocal Rank Fusion (RRF), and metadata payload indexes for pre-filtering.', true, ARRAY['Day 3', 'Qdrant', 'Docs']::text[], 3),
  ('rag-r4', 'ai-engineering', 'multimodal-rag', false, 'Sentence-Transformers Docs — Retrieve & Re-Rank', 'https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html', '[]'::jsonb, 'Day 4: Two-stage Bi-Encoder recall + Cross-Encoder precision architecture.', false, ARRAY['Day 4', 'Reranking', 'Docs']::text[], 4),
  ('rag-r5', 'ai-engineering', 'multimodal-rag', false, 'FastAPI Docs — Lifespan Events & Dependency Injection', 'https://fastapi.tiangolo.com/advanced/events/', '[]'::jsonb, 'Day 0 & Day 4: Initialize heavy clients and ML models once at startup and inject via Depends().', true, ARRAY['Day 0', 'Day 4', 'FastAPI']::text[], 5),
  ('rag-r6', 'ai-engineering', 'multimodal-rag', false, 'Eugene Yan — Patterns for Building LLM-based Systems & Products', 'https://eugeneyan.com/writing/llm-patterns/', '[]'::jsonb, 'Day 5: Focus on guardrails, grounding, citation verification, and abstention patterns.', true, ARRAY['Day 5', 'Guardrails', 'Grounding']::text[], 6),
  ('rag-r7', 'ai-engineering', 'multimodal-rag', false, 'Langfuse Python SDK Docs (@observe & Trace Spans)', 'https://langfuse.com/docs/sdk/python/decorators', '[{"label":"MDN: Server-Sent Events","url":"https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events"}]'::jsonb, 'Day 6: Span-level latency/cost profiling across retrieval, rerank, LLM TTFT, and verification plus SSE streaming.', false, ARRAY['Day 6', 'Observability', 'SSE']::text[], 7),
  ('rag-r8', 'ai-engineering', 'multimodal-rag', false, 'Hamel Husain — Your AI Product Needs Evals', 'https://hamel.dev/blog/posts/evals/', '[]'::jsonb, 'Day 7: Error analysis and building stratified golden evaluation datasets.', true, ARRAY['Day 7', 'Evals']::text[], 8),
  ('rag-r9', 'ai-engineering', 'multimodal-rag', false, 'DeepEval Official Documentation', 'https://docs.confident-ai.com/', '[{"label":"RAGAS Docs","url":"https://docs.ragas.io/"}]'::jsonb, 'Day 8: Faithfulness, Answer Relevancy, and Contextual Recall metric formulas for automated generation benchmarks.', false, ARRAY['Day 8', 'Evals', 'Docs']::text[], 9),
  ('rag-r10', 'ai-engineering', 'multimodal-rag', false, 'GitHub Official Docs — Understanding & Quickstart for GitHub Actions', 'https://docs.github.com/en/actions/get-started/understand-github-actions', '[{"label":"Quickstart","url":"https://docs.github.com/en/actions/get-started/quickstart"}]'::jsonb, 'Day 9: Triggers, ephemeral runners, secrets, path filters, dependency caching, and non-zero exit-code PR gates.', true, ARRAY['Day 9', 'CI/CD', 'Docs']::text[], 10),
  ('rag-r11', 'ai-engineering', 'multimodal-rag', false, 'Docker Official Docs — Multi-Stage Builds & Pydantic Settings', 'https://docs.docker.com/build/building/multi-stage/', '[{"label":"Pydantic Settings","url":"https://docs.pydantic.dev/latest/concepts/pydantic_settings/"}]'::jsonb, 'Day 10: Slim non-root containers, .dockerignore discipline, and fail-fast BaseSettings validation.', false, ARRAY['Day 10', 'Docker', 'Docs']::text[], 11),
  ('ap1-r1', 'agentic-ai', 'agentic-p1', false, 'Cognitive Architectures for Language Agents (CoALA)', 'https://arxiv.org/pdf/2309.02427', '[]'::jsonb, 'The working / episodic / semantic / procedural taxonomy your stores should follow.', true, ARRAY['Paper', 'Taxonomy']::text[], 1),
  ('ap1-r2', 'agentic-ai', 'agentic-p1', false, 'Generative Agents (Stanford/Google)', 'https://arxiv.org/pdf/2304.03442', '[]'::jsonb, 'The recency + importance + relevance retrieval score and the reflection mechanism.', true, ARRAY['Paper', 'Retrieval']::text[], 2),
  ('ap1-r3', 'agentic-ai', 'agentic-p1', false, 'LongMemEval Paper (ICLR 2025)', 'https://arxiv.org/abs/2410.10813', '[{"label":"Code & Data","url":"https://github.com/xiaowu0162/LongMemEval"},{"label":"Project Page","url":"https://xiaowu0162.github.io/long-mem-eval/"}]'::jsonb, 'Your eval target (ICLR 2025). Note the finding that storing history by round beat storing by session.', true, ARRAY['Paper', 'Benchmark', 'ICLR 2025']::text[], 3),
  ('ap1-r4', 'agentic-ai', 'agentic-p1', false, 'LoCoMo', 'https://arxiv.org/abs/2402.17753', '[]'::jsonb, 'The other standard long-conversation memory benchmark.', false, ARRAY['Paper', 'Benchmark']::text[], 4),
  ('ap1-r5', 'agentic-ai', 'agentic-p1', false, 'When Does Memory Help? (MERIT)', 'https://arxiv.org/abs/2609.05441', '[]'::jsonb, 'Preprint: cost-aware evaluation of whether memory changes agent actions.', false, ARRAY['Preprint', 'Eval']::text[], 5),
  ('ap1-r6', 'agentic-ai', 'agentic-p1', false, 'MemoryArena', 'https://www.arxiv.org/pdf/2602.16313', '[]'::jsonb, 'Preprint: why LoCoMo-style recall scores don’t transfer to agentic tasks.', false, ARRAY['Preprint', 'Benchmark']::text[], 6),
  ('ap1-r7', 'agentic-ai', 'agentic-p1', false, 'Stanford CS329Z Lecture 7: Agent Memory', 'https://web.stanford.edu/class/cs329z/slides/lecture07.pdf', '[]'::jsonb, 'University lecture slides covering memory types and architectures (Zep, MemoryOS).', false, ARRAY['Slides', 'Stanford']::text[], 7),
  ('ap1-r8', 'agentic-ai', 'agentic-p1', false, '[Video course] Long-Term Agentic Memory with LangGraph', 'https://www.deeplearning.ai/short-courses/long-term-agentic-memory-with-langgraph/', '[]'::jsonb, 'DeepLearning.AI, Harrison Chase (~1 hour). Semantic, episodic, and procedural memory in an email agent.', false, ARRAY['Video', 'Course', 'DeepLearning.AI']::text[], 8),
  ('ap1-r9', 'agentic-ai', 'agentic-p1', false, 'Zep Temporal Knowledge Graph Paper (Stretch)', 'https://arxiv.org/pdf/2501.13956', '[]'::jsonb, 'Stretch reading on temporal knowledge graphs for agent memory.', false, ARRAY['Paper', 'Stretch', 'Knowledge Graph']::text[], 9),
  ('ap2-r1', 'agentic-ai', 'agentic-p2', false, 'MemGPT: Towards LLMs as Operating Systems (Berkeley)', 'https://arxiv.org/abs/2310.08560v2', '[]'::jsonb, 'Virtual context management and self-edited memory.', true, ARRAY['Paper', 'MemGPT']::text[], 1),
  ('ap2-r2', 'agentic-ai', 'agentic-p2', false, '[Video course] LLMs as Operating Systems: Agent Memory', 'https://deeplearning.ai/short-courses/llms-as-operating-systems-agent-memory', '[]'::jsonb, 'DeepLearning.AI, taught by the Letta founders who wrote MemGPT (~80 minutes).', true, ARRAY['Video', 'Course', 'DeepLearning.AI', 'Letta']::text[], 2),
  ('ap2-r3', 'agentic-ai', 'agentic-p2', false, 'Harnessing Claude’s intelligence: 3 patterns (Anthropic)', 'https://claude.com/ja/resources/articles/harnessing-claudes-intelligence', '[]'::jsonb, 'Source of the memory-folder result (lifted BrowseComp-Plus accuracy from 60.4% to 67.2%). URL has a /ja/ path but text is English; change locale if needed.', true, ARRAY['Anthropic', 'File Memory']::text[], 3),
  ('ap2-r4', 'agentic-ai', 'agentic-p2', false, 'MemoryAgentBench', 'https://arxiv.org/html/2507.05257v3', '[]'::jsonb, 'Compares MemGPT-style, long-context, and RAG memory agents.', false, ARRAY['Paper', 'Benchmark']::text[], 4),
  ('ap2-r5', 'agentic-ai', 'agentic-p2', false, 'MIRIX (Stretch)', 'https://arxiv.org/pdf/2507.07957', '[]'::jsonb, 'Preprint: a six-type memory design with manager agents. Stretch.', false, ARRAY['Preprint', 'Stretch']::text[], 5),
  ('ap2-r6', 'agentic-ai', 'agentic-p2', false, 'Data Management for Agentic Memory (VLDB, Stretch)', 'https://www.vldb.org/pvldb/vol19/p4888-li.pdf', '[]'::jsonb, 'VLDB survey of memory operators and systems. Stretch.', false, ARRAY['Paper', 'Survey', 'Stretch']::text[], 6),
  ('ap3-r1', 'agentic-ai', 'agentic-p3', false, 'How we built our multi-agent research system (Anthropic)', 'https://www.anthropic.com/engineering/multi-agent-research-system', '[]'::jsonb, 'Lead agent plus parallel subagents, effort scaling, evaluation, production reliability.', true, ARRAY['Anthropic', 'Multi-Agent']::text[], 1),
  ('ap3-r2', 'agentic-ai', 'agentic-p3', false, 'How and when to build multi-agent systems (LangChain)', 'https://www.langchain.com/blog/how-and-when-to-build-multi-agent-systems', '[]'::jsonb, 'Reconciles the Anthropic and Cognition posts: read-heavy vs write-heavy tasks.', true, ARRAY['LangChain', 'Architecture']::text[], 2),
  ('ap3-r3', 'agentic-ai', 'agentic-p3', false, 'Don’t Build Multi-Agents (Cognition, June 2025)', 'https://cognition.ai/blog/dont-build-multi-agents', '[]'::jsonb, 'Share full traces, actions carry implicit decisions.', true, ARRAY['Cognition', 'Multi-Agent']::text[], 3),
  ('ap3-r4', 'agentic-ai', 'agentic-p3', false, 'Why Do Multi-Agent LLM Systems Fail? (MAST)', 'https://arxiv.org/abs/2503.13657', '[]'::jsonb, 'The 14-mode failure taxonomy you will use to annotate your own traces.', false, ARRAY['Paper', 'Failure Taxonomy']::text[], 4),
  ('ap3-r5', 'agentic-ai', 'agentic-p3', false, 'Stanford CS329Z Lecture 8: Multi-Agent Systems', 'https://web.stanford.edu/class/cs329z/slides/lecture08.pdf', '[]'::jsonb, 'Centralized, decentralized, and hybrid orchestration patterns and failure modes.', false, ARRAY['Slides', 'Stanford']::text[], 5),
  ('ap3-r6', 'agentic-ai', 'agentic-p3', false, 'Towards a Science of Scaling Agent Systems (Stretch)', 'https://arxiv.org/pdf/2512.08296', '[]'::jsonb, 'Preprint referenced in the Stanford lecture. Stretch.', false, ARRAY['Preprint', 'Stretch']::text[], 6),
  ('ap4-r1', 'agentic-ai', 'agentic-p4', false, 'Multi-Agents: What’s Actually Working (Cognition, April 2026)', 'https://cognition.ai/blog/multi-agents-working', '[]'::jsonb, 'The narrower class that works: single-threaded writes, extra agents contribute intelligence.', true, ARRAY['Cognition', 'Multi-Agent']::text[], 1),
  ('ap4-r2', 'agentic-ai', 'agentic-p4', false, 'Why Cognition does not use multi-agent systems (Jason Liu)', 'https://jxnl.co/writing/2025/09/11/why-cognition-does-not-use-multi-agent-systems/', '[]'::jsonb, 'Written summary of a recorded session with Cognition’s Walden Yan.', false, ARRAY['Blog', 'Cognition']::text[], 2),
  ('ap4-r3', 'agentic-ai', 'agentic-p4', false, 'Re-read: MAST Paper & Anthropic Multi-Agent Poor-Fit Section', 'https://arxiv.org/abs/2503.13657', '[{"label":"Anthropic Multi-Agent Post","url":"https://www.anthropic.com/engineering/multi-agent-research-system"}]'::jsonb, 'Re-read the 14-mode MAST taxonomy and Anthropic''s section on why write-heavy coding tasks resist naive parallelism.', false, ARRAY['Cross-Ref', 'Failure Taxonomy']::text[], 3),
  ('ap5-r1', 'agentic-ai', 'agentic-p5', false, 'CoALA — Section on Writing to Memory (Cross-Ref from P1)', 'https://arxiv.org/pdf/2309.02427', '[]'::jsonb, 'Why procedural memory writes are far riskier than episodic or semantic writes.', true, ARRAY['Cross-Ref', 'Paper', 'Governance']::text[], 1),
  ('ap5-r2', 'agentic-ai', 'agentic-p5', false, 'memorywire: a vendor-neutral wire format for agent memory', 'https://arxiv.org/pdf/2606.01138', '[]'::jsonb, 'Preprint (one perspective). Useful framing for audit, review-before-write, and remember / recall / forget / merge / expire operations.', false, ARRAY['Preprint', 'Governance']::text[], 2),
  ('ap5-r3', 'agentic-ai', 'agentic-p5', false, 'OWASP LLM06: Excessive Agency', 'https://genai.owasp.org/llmrisk/llm06/', '[]'::jsonb, 'Least privilege and approval gates, which apply to long-term memory writes too.', false, ARRAY['Security', 'OWASP']::text[], 3),
  ('ap5-r4', 'agentic-ai', 'agentic-p5', false, 'Letta Course — Multi-Agent Shared Memory Blocks Lesson (Cross-Ref from P2)', 'https://deeplearning.ai/short-courses/llms-as-operating-systems-agent-memory', '[]'::jsonb, 'Covers shared memory blocks between collaborating agents.', false, ARRAY['Cross-Ref', 'Video', 'Letta']::text[], 4),
  ('ap6-r1', 'agentic-ai', 'agentic-p6', false, 'Context Engineering for AI Agents: Lessons from Building Manus', 'https://manus.im/en/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus', '[]'::jsonb, 'Your ablation list comes mostly from here: KV-cache hit rate, append-only context, tool masking, restorable compression, file system as memory.', true, ARRAY['Manus', 'KV-Cache', 'Context']::text[], 1),
  ('ap6-r2', 'agentic-ai', 'agentic-p6', false, 'Effective context engineering for AI agents (Anthropic)', 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents', '[]'::jsonb, 'Context rot, attention budget, and just-in-time retrieval.', true, ARRAY['Anthropic', 'Context']::text[], 2),
  ('ap6-r3', 'agentic-ai', 'agentic-p6', false, 'Harness design for long-running application development (Anthropic)', 'https://www.anthropic.com/engineering/harness-design-long-running-apps', '[]'::jsonb, 'Context anxiety and when full context resets with handoffs beat in-place compaction.', true, ARRAY['Anthropic', 'Context', 'Harness']::text[], 3),
  ('ap6-r4', 'agentic-ai', 'agentic-p6', false, '[Video] Context Engineering for Agents with Lance Martin (LangChain)', 'https://www.youtube.com/watch?v=_IlTcWciEC4', '[{"label":"Latent Space Show Notes","url":"https://www.latent.space/p/context-engineering-for-agents-lance"}]'::jsonb, 'About an hour. Offloading, reduction, retrieval, isolation, caching — plus Latent Space show notes with all linked sources.', true, ARRAY['Video', 'LangChain', 'Context']::text[], 4),
  ('ap6-r5', 'agentic-ai', 'agentic-p6', false, 'Context Engineering (LangChain)', 'https://www.langchain.com/blog/context-engineering', '[{"label":"Lance Martin''s Post","url":"https://rlancemartin.github.io/2025/06/23/context_engineering/"}]'::jsonb, 'Write / select / compress / isolate framing. See also Lance Martin’s own post.', false, ARRAY['LangChain', 'Context']::text[], 5),
  ('ap6-r6', 'agentic-ai', 'agentic-p6', false, 'How Contexts Fail and How to Fix Them (Drew Breunig)', 'https://www.dbreunig.com/2025/06/22/how-contexts-fail-and-how-to-fix-them.html', '[]'::jsonb, 'Context poisoning, distraction, confusion, and clash.', false, ARRAY['Blog', 'Failure Modes']::text[], 6),
  ('ap6-r7', 'agentic-ai', 'agentic-p6', false, '[Video] Context Engineering for AI Agents with LangChain and Manus', 'https://podwise.ai/episodes/5440694', '[]'::jsonb, 'About 1-hour webinar with the Manus co-founder. Summary page for the YouTube webinar.', false, ARRAY['Video', 'Manus', 'LangChain']::text[], 7),
  ('ap6-r8', 'agentic-ai', 'agentic-p6', false, 'Writing effective tools for agents (Anthropic)', 'https://www.anthropic.com/research/writing-tools-for-agents', '[]'::jsonb, 'Designing token-efficient tool responses.', false, ARRAY['Anthropic', 'Tools']::text[], 8),
  ('ap7-r1', 'agentic-ai', 'agentic-p7', false, 'How to Build an Agent (Thorsten Ball)', 'https://ampcode.com/notes/how-to-build-an-agent', '[{"label":"JS Port & Transcript (Kevin Yank)","url":"https://dev.to/cultureamp/how-to-build-an-agent-in-javascript-2n75"}]'::jsonb, 'Build it yourself in your language. Kevin Yank’s JavaScript talk and transcript is a good port.', true, ARRAY['Harness', 'From Scratch']::text[], 1),
  ('ap7-r2', 'agentic-ai', 'agentic-p7', false, 'Building a Coding Agent from Scratch (Decoding AI)', 'https://github.com/itsdecodingai/building-a-coding-agent-from-scratch-course', '[{"label":"Lesson 1: System Design","url":"https://www.decodingai.com/p/building-a-coding-agent-from-scratch-system-design"},{"label":"Video: Lesson 1","url":"https://www.youtube.com/watch?v=sJpop1juVBQ"},{"label":"The Agent Loop","url":"https://www.decodingai.com/p/the-coding-agent-loop"}]'::jsonb, 'Community course: 8 articles and 6 videos covering the loop, tools, memory, compaction, skills, sandbox, permissions, session replay, and evals.', true, ARRAY['Community', 'Course', 'Video', 'Harness']::text[], 2),
  ('ap7-r3', 'agentic-ai', 'agentic-p7', false, 'learn-claude-code', 'https://github.com/shareAI-lab/learn-claude-code', '[]'::jsonb, 'Community repo: chapters on the loop, tools, planning, context control, permissions, and hooks, framed as model + harness.', true, ARRAY['Community', 'Repo', 'Harness']::text[], 3),
  ('ap7-r4', 'agentic-ai', 'agentic-p7', false, 'Terminal-Bench', 'https://www.tbench.ai/', '[{"label":"Paper","url":"https://arxiv.org/abs/2601.11868"},{"label":"Registry & Adapters (SWE-bench Verified)","url":"https://www.tbench.ai/news/registry-and-adapters"}]'::jsonb, 'An evaluation harness for terminal agents. Its registry page shows how to run an adapted SWE-bench Verified slice.', false, ARRAY['Benchmark', 'Paper', 'Eval']::text[], 4),
  ('ap8-r1', 'agentic-ai', 'agentic-p8', false, 'The lethal trifecta for AI agents (Simon Willison)', 'https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/', '[]'::jsonb, 'Private data + untrusted content + external communication.', true, ARRAY['Security', 'Prompt Injection']::text[], 1),
  ('ap8-r2', 'agentic-ai', 'agentic-p8', false, 'OWASP LLM06: Excessive Agency', 'https://genai.owasp.org/llmrisk/llm06/', '[{"label":"2026 OWASP Top 10 Changes (CSA)","url":"https://cloudsecurityalliance.org/blog/2026/10/21/the-owasp-top-10-for-llm-applications-2026-what-changed-and-why-it-matters"}]'::jsonb, 'Least privilege, approval gates, and what changed in the 2026 OWASP Top 10 for LLM Applications.', true, ARRAY['Security', 'OWASP']::text[], 2),
  ('ap8-r3', 'agentic-ai', 'agentic-p8', false, 'Agentic AI and Security (Martin Fowler)', 'https://martinfowler.com/articles/agentic-ai-security.html', '[]'::jsonb, 'Practical walk-through of the lethal trifecta.', false, ARRAY['Security', 'Architecture']::text[], 3),
  ('ap8-r4', 'agentic-ai', 'agentic-p8', false, 'Prompt injection still drives most agentic AI security failures', 'https://www.helpnetsecurity.com/2026/06/11/owasp-prompt-injection-ai-security-failures/', '[]'::jsonb, 'Covers the Agents Rule of Two.', false, ARRAY['Security', 'Prompt Injection']::text[], 4),
  ('ap8-r5', 'agentic-ai', 'agentic-p8', false, 'Claude Code Harness Engineering from Zero (Coursera)', 'https://www.coursera.org/learn/harness-engineering-from-zero', '[]'::jsonb, 'Community (Coursera, Pragmatic AI Labs). Permissions, worktree and sandbox isolation, PreToolUse and Stop hooks. Claude Code specific.', false, ARRAY['Community', 'Course', 'Harness']::text[], 5),
  ('ap9-r1', 'agentic-ai', 'agentic-p9', false, 'Equipping agents for the real world with Agent Skills (Anthropic)', 'https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills', '[{"label":"Building Agents with Skills (Skills vs MCP)","url":"https://claude.com/blog/building-agents-with-skills-equipping-agents-for-specialized-work"}]'::jsonb, 'Progressive disclosure for domain workflows. Also covers when to use Skills vs. MCP.', true, ARRAY['Anthropic', 'Skills']::text[], 1),
  ('ap9-r2', 'agentic-ai', 'agentic-p9', false, 'Model Context Protocol Docs', 'https://modelcontextprotocol.io/docs/getting-started/intro', '[{"label":"Architecture Overview","url":"https://modelcontextprotocol.io/docs/learn/architecture"}]'::jsonb, 'Official MCP getting-started guide and client/server architecture overview.', true, ARRAY['MCP', 'Docs']::text[], 2),
  ('ap9-r3', 'agentic-ai', 'agentic-p9', false, 'Writing effective tools for agents (Anthropic)', 'https://www.anthropic.com/research/writing-tools-for-agents', '[]'::jsonb, 'Designing concise, composable, token-efficient tools.', false, ARRAY['Anthropic', 'Tools']::text[], 3),
  ('ap9-r4', 'agentic-ai', 'agentic-p9', false, 'Code execution with MCP (Anthropic)', 'https://www.anthropic.com/research/code-execution-with-mcp', '[]'::jsonb, 'Cutting tool-definition and intermediate result bloat via code execution.', false, ARRAY['Anthropic', 'MCP']::text[], 4),
  ('ap9-r5', 'agentic-ai', 'agentic-p9', false, '[Podcast] MCP co-creator on the next wave of LLM innovation (a16z)', 'https://a16z.com/podcast/mcp-co-creator-on-the-next-wave-of-llm-innovation/', '[]'::jsonb, 'a16z interview with the MCP co-creator.', false, ARRAY['Podcast', 'MCP']::text[], 5),
  ('ap9-r6', 'agentic-ai', 'agentic-p9', false, 'Subagents are Context Engineering (Decoding AI)', 'https://www.decodingai.com/p/subagents-are-context-engineering', '[]'::jsonb, 'Community lesson on using subagents for context isolation rather than just parallelism.', false, ARRAY['Community', 'Subagents', 'Context']::text[], 6),
  ('ap10-r1', 'agentic-ai', 'agentic-p10', false, 'Effective harnesses for long-running agents (Anthropic)', 'https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents', '[]'::jsonb, 'The initializer + coding agent pattern, feature list JSON, and progress file.', true, ARRAY['Anthropic', 'Long-Running', 'Harness']::text[], 1),
  ('ap10-r2', 'agentic-ai', 'agentic-p10', false, 'Harness design for long-running application development (Anthropic)', 'https://www.anthropic.com/engineering/harness-design-long-running-apps', '[]'::jsonb, 'Addressing context anxiety, clean session resets, and end-to-end app verification.', true, ARRAY['Anthropic', 'Harness']::text[], 2),
  ('ap10-r3', 'agentic-ai', 'agentic-p10', false, 'Demystifying evals for AI agents (Anthropic)', 'https://anthropic.com/engineering/demystifying-evals-for-ai-agents', '[]'::jsonb, 'Measuring completion rate and regressions across multi-session runs.', false, ARRAY['Anthropic', 'Eval']::text[], 3),
  ('ap11-r1', 'agentic-ai', 'agentic-p11', false, 'Of course you can build dynamic AI agents with Temporal', 'https://temporal.io/blog/of-course-you-can-build-dynamic-ai-agents-with-temporal', '[]'::jsonb, 'Why deterministic workflow code still allows non-deterministic agent decisions.', true, ARRAY['Temporal', 'Durable Execution']::text[], 1),
  ('ap11-r2', 'agentic-ai', 'agentic-p11', false, 'Side-by-side demo: agent with and without Temporal', 'https://github.com/temporal-community/code-exchange/issues/99', '[]'::jsonb, 'Shows crash recovery clearly.', false, ARRAY['Temporal', 'Demo']::text[], 2),
  ('ap11-r3', 'agentic-ai', 'agentic-p11', false, 'Mistral Workflows & Cloudflare Agents Durable Execution Docs', 'https://docs.mistral.ai/workflows', '[{"label":"Cloudflare Agents Durable Execution","url":"https://developers.cloudflare.com/agents/api-reference/durable-execution/"}]'::jsonb, 'Alternative designs: pause on human signal, checkpoint with stash and recover.', false, ARRAY['Docs', 'Durable Execution']::text[], 3),
  ('ap11-r4', 'agentic-ai', 'agentic-p11', false, 'durable-agents (Temporal-backed framework)', 'https://github.com/piotrwachowski/durable-agents', '[]'::jsonb, 'Community, alpha. A small Temporal-backed agent framework you can read in an afternoon.', false, ARRAY['Community', 'Alpha', 'Temporal']::text[], 4),
  ('ap12-r1', 'agentic-ai', 'agentic-p12', false, 'Reflexion', 'https://arxiv.org/abs/2303.11366', '[{"label":"Code","url":"https://github.com/noahshinn024/reflexion"}]'::jsonb, 'Verbal feedback stored in an episodic buffer.', true, ARRAY['Paper', 'Self-Improvement']::text[], 1),
  ('ap12-r2', 'agentic-ai', 'agentic-p12', false, 'Voyager', 'https://arxiv.org/pdf/2305.16291', '[]'::jsonb, 'Curriculum, executable skill library, iterative prompting with self-verification.', true, ARRAY['Paper', 'Skill Library']::text[], 2),
  ('ap12-r3', 'agentic-ai', 'agentic-p12', false, 'GEPA: Reflective Prompt Evolution Can Outperform RL', 'https://arxiv.org/pdf/2507.19457', '[{"label":"Code","url":"https://github.com/gepa-ai/gepa"}]'::jsonb, 'Prompt evolution from trajectories on a Pareto frontier.', true, ARRAY['Paper', 'Prompt Evolution']::text[], 3),
  ('ap12-r4', 'agentic-ai', 'agentic-p12', false, 'Darwin Gödel Machine', 'https://arxiv.org/abs/2505.22954', '[]'::jsonb, 'An agent that edits its own code, validated empirically. Read the safety precautions (sandboxing, oversight).', false, ARRAY['Paper', 'Safety', 'Self-Modification']::text[], 4),
  ('ap12-r5', 'agentic-ai', 'agentic-p12', false, 'Are Self-Evolving Agents Continual Learners?', 'https://arxiv.org/pdf/2610.25858', '[{"label":"Recursive Self-Evolving Agents via Held-Out Selection","url":"https://arxiv.org/pdf/2606.28374"}]'::jsonb, 'Both preprints: the plasticity vs. stability evidence and why held-out selection matters.', true, ARRAY['Preprint', 'Plasticity vs Stability']::text[], 5),
  ('ap12-r6', 'agentic-ai', 'agentic-p12', false, 'A Survey of Self-Evolving Agents (TMLR 2026)', 'https://arxiv.org/pdf/2507.21046v4', '[]'::jsonb, 'Map of the self-evolving agents field.', false, ARRAY['Paper', 'Survey']::text[], 6),
  ('ap12-r7', 'agentic-ai', 'agentic-p12', false, 'The Hitchhiker’s Guide to Agentic AI (Section 27.6)', 'https://arxiv.org/pdf/2606.24937', '[]'::jsonb, 'Preprint: the self-evolution risk ladder.', false, ARRAY['Preprint', 'Risk Ladder']::text[], 7),
  ('ap12-r8', 'agentic-ai', 'agentic-p12', false, 'Skill Libraries: EvoSkill & SELM', 'https://arxiv.org/html/2603.02766', '[{"label":"SELM Paper","url":"https://arxiv.org/pdf/2610.24630"}]'::jsonb, 'Both preprints: skill confidence/utility tracking and pruning.', false, ARRAY['Preprint', 'Skill Library']::text[], 8),
  ('ap13-r1', 'agentic-ai', 'agentic-p13', false, 'Revisit: Core Architecture Essays (Anthropic, Cognition, Manus)', 'https://www.anthropic.com/engineering/multi-agent-research-system', '[{"label":"Anthropic Long-Running Harnesses","url":"https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents"},{"label":"Cognition: Don''t Build Multi-Agents","url":"https://cognition.ai/blog/dont-build-multi-agents"},{"label":"Cognition: What''s Actually Working","url":"https://cognition.ai/blog/multi-agents-working"},{"label":"Manus Context Engineering","url":"https://manus.im/en/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus"}]'::jsonb, 'Revisit Anthropic’s multi-agent and harness posts, Cognition’s two essays, and the Manus post before integrating all subsystems.', true, ARRAY['Cross-Ref', 'Architecture']::text[], 1),
  ('ap13-r2', 'agentic-ai', 'agentic-p13', false, 'Reference Implementations: Open Deep Research & agents-from-scratch (LangChain)', 'https://github.com/langchain-ai/open_deep_research', '[{"label":"agents-from-scratch","url":"https://github.com/langchain-ai/agents-from-scratch"}]'::jsonb, 'Reference implementations from the LangChain team (named in the Latent Space show notes): Open Deep Research and agents-from-scratch (human-in-the-loop and memory).', false, ARRAY['Reference Repo', 'LangChain']::text[], 2),
  ('ap13-r3', 'agentic-ai', 'agentic-p13', false, 'Evaluation Suite: Terminal-Bench, LongMemEval & MERIT', 'https://www.tbench.ai/', '[{"label":"LongMemEval","url":"https://arxiv.org/abs/2410.10813"},{"label":"MERIT","url":"https://arxiv.org/abs/2609.05441"}]'::jsonb, 'Terminal-Bench for coding-agent runs, and LongMemEval / MERIT under P1 for the memory layer.', false, ARRAY['Cross-Ref', 'Eval']::text[], 3),
  ('ap13-r4', 'agentic-ai', 'agentic-p13', false, 'Publishing Playbook: Failure Writeups Using MAST Categories', 'https://arxiv.org/abs/2503.13657', '[]'::jsonb, 'Write up one failure per project using the MAST categories. Hiring writeups of this kind are what recent agent-role postings ask for (evals, harness, memory, durable execution).', false, ARRAY['Publishing', 'Portfolio', 'MAST']::text[], 4)
ON CONFLICT (id) DO UPDATE SET
  track_id = EXCLUDED.track_id,
  project_id = EXCLUDED.project_id,
  is_track_essential = EXCLUDED.is_track_essential,
  title = EXCLUDED.title,
  url = EXCLUDED.url,
  extra_links = EXCLUDED.extra_links,
  note = EXCLUDED.note,
  must_read = EXCLUDED.must_read,
  tags = EXCLUDED.tags,
  sort_order = EXCLUDED.sort_order;
