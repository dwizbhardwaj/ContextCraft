# Technical Decisions

This document explains *why* ContextCraft is built the way it is. Each choice
was made deliberately for a real tradeoff, not just familiarity.

## Backend framework — FastAPI over Express/Node

The core of the product is AI: RAG, embeddings, and LLM orchestration. That
ecosystem lives in Python.

- **AI ecosystem proximity** — LangChain, sentence-transformers, pypdf,
  trafilatura, and official Anthropic/OpenAI/Pinecone SDKs are all first-class
  in Python. Keeping the ingestion and questioning logic next to those tools
  avoids cross-language glue.
- **Async by default** — FastAPI/Starlette give native `async` for the things
  that matter here: streaming LLM tokens over WebSockets and concurrent I/O to
  Postgres, Pinecone, and storage.
- **Auto-generated docs** — Pydantic models produce OpenAPI/Swagger for free at
  `/docs`. Type-validated request/response schemas double as live documentation.
- **Pydantic v2 validation** — request bodies and LLM evaluation blocks are
  validated at the boundary, which matters when parsing model output.

Express would have meant a second language for the AI layer or a Python
microservice anyway — added surface area for no benefit.

## Authentication — Clerk over Auth.js (NextAuth)

Auth is necessary but not the differentiator, so I bought it rather than built it.

- **Production-grade out of the box** — sessions, JWTs, social login, MFA,
  account management UI, and bot protection without writing or maintaining any
  of it. Realistically weeks of work avoided.
- **Clean full-stack story** — Clerk middleware protects Next.js routes, and the
  backend verifies the same JWT with Clerk's Python SDK. One identity, both
  tiers, no custom session plumbing.
- **Security I don't want to own** — password resets, token rotation, and
  breach handling are Clerk's problem, not mine.

Auth.js is excellent but pushes session storage, provider config, and security
upkeep back onto the app. For a product where auth is table stakes, that's
effort better spent on the learning engine.

## Vector search — Pinecone over Postgres pgvector

Postgres already stores the relational data, so pgvector was tempting.

- **Scales independently** — embeddings grow per chunk per document per user.
  A managed vector DB scales that workload without competing with transactional
  queries for the same Postgres resources.
- **Purpose-built ANN** — Pinecone's approximate-nearest-neighbour indexing and
  metadata filtering (`document_id`, `user_id`) are exactly the RAG access
  pattern, with serverless ops I don't manage.
- **Pragmatic fallback** — for local dev and small datasets the app falls back
  to retrieving chunks directly from Postgres, so pgvector-style simplicity is
  still there when scale isn't needed.

The decision is really "separate the scaling concern": relational integrity in
Postgres, similarity search in Pinecone.

## Real-time — WebSockets over HTTP polling

The session experience is a streaming dialogue.

- **Token-by-token streaming** — Claude streams its response; a WebSocket pushes
  each batch to the UI for a live typewriter effect. Polling would be laggy and
  wasteful for a continuous stream.
- **Bidirectional and stateful** — a session is a back-and-forth: the client
  sends answers, the server streams questions, evaluations, and context. One
  persistent connection models that far better than repeated requests.
- **Lower latency and overhead** — no repeated handshakes or header overhead per
  poll; sub-200ms token delivery feels conversational.

Document-ingestion status uses the same pattern to push live progress
(extracting → chunking → embedding → ready).

## Pedagogy — Bloom's Taxonomy

This is the domain-research decision, and the heart of "adaptive."

- **A principled difficulty ladder** — Remember → Understand → Apply → Analyze →
  Evaluate → Create gives the engine a *defensible* notion of "harder," instead
  of an arbitrary difficulty knob. Questions and mastery both move along it.
- **Structured evaluation signal** — every answer is classified into a Bloom
  level plus concepts demonstrated/missed, which cleanly drives the knowledge
  model, learning paths, and progression logic.
- **Shows the product is grounded** — using an established cognitive framework
  (rather than vibes) signals real thought about *how people learn*, which is
  the whole point of a learning tool.

## Honorable mentions

- **SQLAlchemy + Alembic over Prisma (Python)** — the mature, async-native ORM +
  migration story for FastAPI. (A Prisma schema is included for frontend type
  tooling.)
- **SWR + React Query** — SWR for simple read-through caching of dashboard/
  progress data; React Query for the gamification mutation/cache flow.
- **Next.js App Router** — server components for fast public/marketing pages,
  client components for the interactive app, route groups to separate the two.
- **Tailwind + Framer Motion** — a consistent dark design system with motion as
  a first-class concern, without hand-rolled CSS.
