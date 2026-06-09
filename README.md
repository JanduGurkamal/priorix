# Priorix

Premium AI-powered task prioritization and personal growth platform.

## Features

- **Smart Prioritization** — Focus Score engine weighing urgency, impact, due dates, effort, and blocking tasks
- **Task Management** — Full CRUD with subtasks, tags, categories, filters, and sorting
- **AI Coach** — Daily plans, priority analysis, task breakdowns (OpenAI-ready)
- **Analytics Dashboard** — Completion rates, charts, streaks, category performance
- **Growth System** — Levels, XP, achievements, discipline/momentum/deep work scores
- **Premium UI** — Dark/light themes, glassmorphism, Framer Motion animations

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4 + shadcn/ui
- Framer Motion
- Recharts
- Zustand (client state with persistence)
- Prisma + SQLite

## Getting Started

```bash
npm install
npm run db:migrate   # first time only — creates dev.db
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to sign in or register.

## Authentication

Email/password accounts (no SSO):

- **Register** at `/register` — creates your account with an empty personal workspace
- **Sign in** at `/login`
- All app routes are protected; each user has isolated tasks, categories, and analytics in SQLite
- **Sign out** from the sidebar or mobile menu

## Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

- `DATABASE_URL` — SQLite path (`file:./dev.db` locally)
- `AUTH_SECRET` — Required for sessions (generate with `openssl rand -base64 32`)
- `OPENAI_API_KEY` — Optional, enables live AI coaching

Local database file: `dev.db` at the project root. Browse with `npm run db:studio`.

Each user account has isolated tasks, categories, time logs, and settings stored in SQL tables (`User`, `Task`, `Category`, `TimeLog`, etc.).

## Deploy to Laravel Forge (SQLite)

Forge has a persistent disk, so SQLite works well. Use a **shared storage path** so the database survives deploys.

### 1. Set environment variables

In Forge: **Site** → **Environment**:

| Variable | Value |
|----------|--------|
| `DATABASE_URL` | `file:/home/forge/your-domain.com/storage/priorix.db` |
| `AUTH_SECRET` | Random string (`openssl rand -base64 32`) |
| `AUTH_URL` | `https://your-domain.com` |
| `OPENAI_API_KEY` | Optional |

Use your real Forge site path — the `storage/` folder must be **outside** the release directory or in a shared path that is not wiped on deploy.

### 2. Deploy script

Paste `scripts/forge-deploy.sh` into Forge’s deployment script. It creates `storage/`, rebuilds `better-sqlite3`, runs migrations, builds, and reloads PM2.

### 3. Why registration failed

Usually one of:
- `DATABASE_URL` not set in Forge (only in local `.env`)
- Path not writable (fix permissions on `storage/`)
- `better-sqlite3` not rebuilt for the server’s Node version (deploy script handles this)

## Deploy to Vercel

SQLite does **not** work on Vercel serverless. Use PostgreSQL (Neon) if you deploy there instead.

## Project Structure

```
src/
├── app/              # Pages and API routes
├── components/       # UI components
├── lib/
│   ├── ai/           # OpenAI service
│   ├── data/         # Seed data and quotes
│   ├── prioritization/ # Focus Score engine
│   └── utils/        # Analytics helpers
├── providers/        # Theme and app providers
├── store/            # Zustand state
└── types/            # TypeScript types
```

## Pages

| Route | Description |
|-------|-------------|
| `/dashboard` | Main productivity command center |
| `/tasks` | Task management with filters |
| `/categories` | Category organization |
| `/analytics` | Productivity charts and metrics |
| `/ai-coach` | AI recommendations and daily plan |
| `/calendar` | Timeline and deadline view |
| `/settings` | Preferences and goals |
