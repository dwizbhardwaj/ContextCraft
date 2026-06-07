```
   ____            _            _    ____            __ _
  / ___|___  _ __ | |_ _____  _| |_ / ___|_ __ __ _ / _| |_
 | |   / _ \| '_ \| __/ _ \ \/ / __| |   | '__/ _` | |_| __|
 | |__| (_) | | | | ||  __/>  <| |_| |___| | | (_| |  _| |_
  \____\___/|_| |_|\__\___/_/\_\\__|\____|_|  \__,_|_|  \__|
```

# ContextCraft

**AI-powered adaptive learning that turns any document into a personalized Socratic tutoring session — detecting your knowledge gaps and adapting question difficulty through Bloom's Taxonomy.**

### Why this is interesting

- **Real adaptive pedagogy, not a chatbot wrapper** — the AI privately evaluates every answer (score, Bloom level, concepts demonstrated/missed) and climbs Bloom's Taxonomy from *Remember* to *Create*, grounding each question in your uploaded material via RAG.
- **A living knowledge model** — per-concept mastery scores feed an interactive D3 knowledge graph, drive learning-path recommendations, and power streaks, XP, and badges.
- **Production-shaped full stack** — streaming over WebSockets, vector search, background ingestion pipeline, JWT auth, migrations, CI/CD, and observability — the kind of architecture you'd actually ship.

---

## 🔗 Live Demo

- **App:** `https://contextcraft.vercel.app` _(replace with your deployment)_
- **API docs:** `https://contextcraft-api.up.railway.app/docs`
- **Demo login:** seed a demo account (see [Demo data](#-demo-data)) and sign in to explore a fully populated dashboard.

> **Screenshots** — add images to `docs/screenshots/` and reference them here:
> - `docs/screenshots/landing.png` — the marketing landing page
> - `docs/screenshots/session.png` — a live Socratic session (split panel)
> - `docs/screenshots/dashboard.png` — knowledge graph + metrics
> - `docs/screenshots/progress.png` — charts and heatmap

---

## 🧰 Tech Stack

![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38BDF8?logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-0055FF?logo=framer&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Anthropic](https://img.shields.io/badge/Claude-Sonnet_4-D97757?logo=anthropic&logoColor=white)
![Pinecone](https://img.shields.io/badge/Pinecone-Vectors-111111)
![Clerk](https://img.shields.io/badge/Clerk-Auth-6C47FF?logo=clerk&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Frontend-000000?logo=vercel&logoColor=white)
![Railway](https://img.shields.io/badge/Railway-Backend-0B0D0E?logo=railway&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 🏗️ Architecture

```
┌─────────────────────────┐         ┌──────────────────────────┐
│   Next.js 14 (Vercel)   │  HTTPS  │    FastAPI (Railway)     │
│  App Router · TS · TW   │◄──────► │   async · Pydantic v2    │
│  SWR · React Query · D3 │   WSS   │                          │
└───────────┬─────────────┘         └────────────┬─────────────┘
            │ Clerk JWT                           │
            ▼                                      ▼
      Clerk (auth)        ┌──────────────┬─────────────┬──────────────┐
                          ▼              ▼             ▼              ▼
                   Neon Postgres    Pinecone      Cloudflare R2   Anthropic
                   (SQLAlchemy +   (embeddings/   (file storage)  Claude +
                    Alembic)        RAG search)                   OpenAI embeds
```

- **REST** for CRUD, **WebSockets** for token-by-token AI streaming and live document-ingestion status.
- **Ingestion pipeline** (FastAPI background tasks): extract → chunk (LangChain) → embed → upsert to Pinecone → ready.
- **Knowledge model**: `UserConceptScore` per concept, an adjacency-style concept graph, and Bloom-level progression.

See [TECH_DECISIONS.md](./TECH_DECISIONS.md) for the reasoning behind each choice and [DEPLOYMENT.md](./DEPLOYMENT.md) for setup.

---

## ✨ Key Features

- 📄 **Multi-format ingestion** — PDF, text, Markdown, and URLs, chunked and embedded for retrieval.
- 🧠 **Adaptive Socratic engine** — Claude guides through questions, never answers, and adapts via Bloom's Taxonomy.
- ⚡ **Real-time streaming** — responses stream token-by-token over WebSockets with a typing indicator.
- 🕸️ **Interactive knowledge graph** — D3 force-directed map; node size = mastery, color = Bloom level.
- 📊 **Progress analytics** — score trends, Bloom radar, study heatmap, and streak history (Recharts).
- 🏆 **Gamification** — XP, 20 levels, daily streaks, and 15 achievement badges with confetti unlocks.
- 🔗 **Shareable reports** — generate a PNG summary card with a public share link.
- 🎯 **Learning paths & weak spots** — targeted practice on your lowest-mastery concepts.

---

## 🚀 Local Setup

**Prerequisites:** Node 20+, Python 3.11+, a Postgres database (local or Neon).

```bash
# 1. Clone
git clone https://github.com/contextcraft/contextcraft.git
cd contextcraft

# 2. Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env                     # fill in keys (works with blanks via fallbacks)
alembic upgrade head                     # create tables
uvicorn app.main:app --reload            # http://localhost:8000  (docs at /docs)

# 3. Frontend (new terminal)
cd frontend
npm install
cp .env.example .env.local               # add Clerk keys + NEXT_PUBLIC_API_URL
npm run dev                              # http://localhost:3000
```

> Runs offline without paid keys: Claude falls back to a deterministic tutor, embeddings use local `all-MiniLM-L6-v2`, and storage falls back to local disk.

### Demo data

```bash
cd backend
python -m scripts.seed_demo              # rich demo: 3 docs, sessions, badges, 14-day streak
```

---

## 🔑 Environment Variables

### Frontend (`frontend/.env.local`)

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | yes | Clerk publishable key |
| `CLERK_SECRET_KEY` | yes | Clerk secret key |
| `NEXT_PUBLIC_API_URL` | yes | Backend base URL (e.g. `http://localhost:8000`) |
| `BACKEND_URL` | no | Server-side proxy target for `/api/backend/*` |
| `NEXT_PUBLIC_SITE_URL` | no | Public site URL (SEO/sitemap) |
| `NEXT_PUBLIC_SENTRY_DSN` / `SENTRY_DSN` | no | Sentry error tracking |

### Backend (`backend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres (asyncpg) connection string |
| `CLERK_SECRET_KEY` | yes | Verifies Clerk JWTs |
| `FRONTEND_URL` | yes | Allowed CORS origin(s), comma-separated |
| `ANTHROPIC_API_KEY` | no* | Claude API key (*falls back offline) |
| `EMBEDDING_PROVIDER` | no | `openai` or `sentence-transformers` (default) |
| `OPENAI_API_KEY` | no | Required if `EMBEDDING_PROVIDER=openai` |
| `PINECONE_API_KEY` | no | Vector search (falls back to DB chunks) |
| `S3_*` / R2 vars | no | File storage (falls back to local disk) |
| `SENTRY_DSN` | no | Backend error tracking |

Full examples: `*/.env.example` and `*/.env.production.example`.

---

## 📚 API Documentation

- **Swagger UI:** `http://localhost:8000/docs`
- **ReDoc:** `http://localhost:8000/redoc`
- **Postman:** import [`backend/contextcraft.postman_collection.json`](./backend/contextcraft.postman_collection.json) and set the `baseUrl` and `token` collection variables.

---

## 🤝 Contributing

1. Fork and create a feature branch: `git checkout -b feat/your-feature`.
2. Make changes; keep the frontend (`npm run build`) and backend (`pytest`) green.
3. Run linters: `npm run lint` (frontend).
4. Open a PR against `main` — the PR workflow runs both test suites.

Conventional, focused commits are appreciated. Issues and ideas welcome.

---

## 📄 License

[MIT](./LICENSE) © ContextCraft
# ContextCraft
