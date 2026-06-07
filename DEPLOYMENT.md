# ContextCraft — Deployment Guide

This guide walks through provisioning every external service and deploying the
frontend (Vercel) and backend (Railway).

## Architecture

```
Next.js (Vercel)  ──HTTPS/WSS──>  FastAPI (Railway)  ──>  Neon Postgres
        │                               │                  Pinecone (vectors)
     Clerk auth                         │                  Cloudflare R2 / S3
                                        └──> Anthropic Claude + OpenAI embeddings
```

Provision the backing services first, then the backend, then the frontend.

---

## 1. Clerk (authentication)

1. Create an application at https://dashboard.clerk.com.
2. Enable Email + any social providers you want.
3. From **API Keys**, copy:
   - `Publishable key` → `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (frontend)
   - `Secret key` → `CLERK_SECRET_KEY` (frontend) and `CLERK_SECRET_KEY` (backend)
4. Under **Paths**, set Sign-in `/sign-in`, Sign-up `/sign-up`, after sign-up `/onboarding`.
5. Add your production domain(s) to **Allowed origins** so JWT verification accepts them.

## 2. Neon (PostgreSQL)

1. Create a project at https://neon.tech and a database named `contextcraft`.
2. Copy the connection string and convert it to the asyncpg driver:
   ```
   postgresql+asyncpg://USER:PASSWORD@HOST.neon.tech/contextcraft?ssl=require
   ```
   Use this as `DATABASE_URL` on the backend.
3. Migrations run automatically on deploy (`alembic upgrade head` in the release/start command).

## 3. Pinecone (vector DB)

1. Create an index at https://app.pinecone.io.
2. Dimensions: **1536** for OpenAI `text-embedding-ada-002`, or **384** for local `all-MiniLM-L6-v2`. Metric: `cosine`.
3. Copy the API key → `PINECONE_API_KEY`; set `PINECONE_INDEX` and `PINECONE_REGION`.
   (The app will also create the index automatically on first use if it doesn't exist.)

## 4. Cloudflare R2 / AWS S3 (file storage)

R2 (recommended):
1. Create a bucket `contextcraft` at https://dash.cloudflare.com → R2.
2. Create an R2 API token (Access Key ID + Secret).
3. Set: `S3_BUCKET`, `S3_ENDPOINT_URL=https://<ACCOUNT_ID>.r2.cloudflarestorage.com`,
   `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_REGION=auto`.
4. Enable a public bucket URL (r2.dev or a custom domain) → `S3_PUBLIC_BASE_URL`,
   and add the host to `NEXT_PUBLIC_R2_PUBLIC_HOST` on the frontend for image optimization.

For AWS S3, use the standard endpoint and region instead.

## 5. Upstash Redis (optional caching / rate limiting)

1. Create a database at https://console.upstash.com.
2. Copy the `rediss://` URL → `REDIS_URL` on the backend.

## 6. AI keys

- **Anthropic**: create a key at https://console.anthropic.com → `ANTHROPIC_API_KEY`. Model: `claude-sonnet-4-20250514`.
- **OpenAI** (if using OpenAI embeddings): https://platform.openai.com → `OPENAI_API_KEY`, and set `EMBEDDING_PROVIDER=openai`.

---

## 7. Backend → Railway

1. Create a project at https://railway.app and add a service from your repo (root: `backend/`).
2. Railway reads `railway.toml`. The start command runs migrations then boots uvicorn with 4 workers; healthcheck is `/health`.
3. Add all variables from `backend/.env.production.example`.
4. Deploy. Verify `https://<service>.up.railway.app/health` returns `{"status":"ok"}`.
5. (Optional) Seed demo data once: from a local shell with `DATABASE_URL` set to Neon,
   run `python -m scripts.seed` in `backend/`.

### CI/CD
`.github/workflows/backend.yml` runs `pytest` on push to `main` (paths `backend/**`)
then deploys via the Railway CLI. Add repo secrets: `RAILWAY_TOKEN`, `RAILWAY_SERVICE`.

## 8. Frontend → Vercel

1. Import the repo at https://vercel.com, set the **root directory** to `frontend/`.
2. `vercel.json` sets the framework, build/install commands, and security headers.
3. Add the variables from `frontend/.env.production.example` in Project Settings:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`
   - `NEXT_PUBLIC_API_URL` and `BACKEND_URL` → your Railway URL
   - `NEXT_PUBLIC_R2_PUBLIC_HOST` (for image optimization)
4. Edit the rewrite destination in `vercel.json` (`REPLACE_WITH_RAILWAY_BACKEND_URL`) to your Railway URL.
5. Deploy. Verify `https://<app>.vercel.app/api/health` returns `{"status":"ok"}`.

### CI/CD
`.github/workflows/frontend.yml` runs type-check, lint, and build on push to `main`
(paths `frontend/**`), then deploys via the Vercel CLI. Add repo secrets:
`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, plus the build-time
`NEXT_PUBLIC_*` values.

`.github/workflows/pr.yml` runs both test suites on every PR (no deploy).

---

## 9. Post-deploy checklist

- [ ] Backend `/health` is green and reachable from the Vercel domain (CORS via `FRONTEND_URL`).
- [ ] Clerk sign-in/sign-up works and redirects to `/onboarding` → `/dashboard`.
- [ ] Upload a document → status progresses to **Ready** (check Pinecone + R2).
- [ ] Start a session → Claude streams over WebSocket (`wss://.../ws/sessions/{id}`).
- [ ] Dashboard, Progress charts, and Profile/badges populate.
- [ ] Generate a report and open the public `/share/{token}` link.

## 10. Local development

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # fill in keys (works with blanks via fallbacks)
alembic upgrade head          # or rely on init_db on startup
uvicorn app.main:app --reload

# Frontend
cd frontend
npm install
cp .env.example .env.local    # add Clerk keys + NEXT_PUBLIC_API_URL
npm run dev
```

> Note: the backend uses **async SQLAlchemy + Alembic** (not Prisma). The
> `frontend/prisma/schema.prisma` mirrors the models for tooling/type-gen only;
> Alembic owns the actual migrations. The Procfile/start command uses
> `app.main:app` (the module lives at `backend/app/main.py`).
