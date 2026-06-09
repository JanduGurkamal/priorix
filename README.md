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
- Prisma + PostgreSQL (Neon on Vercel)

## Getting Started

```bash
npm install
# Set DATABASE_URL in .env to a PostgreSQL connection string (Neon free tier works)
npm run db:migrate   # first time only
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to sign in or register.

## Authentication

Email/password accounts (no SSO):

- **Register** at `/register` — creates your account with an empty personal workspace
- **Sign in** at `/login`
- All app routes are protected; each user has isolated tasks, categories, and analytics in PostgreSQL
- **Sign out** from the sidebar or mobile menu

## Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

- `DATABASE_URL` — PostgreSQL connection string (use [Neon](https://neon.tech) free tier for local + production)

Browse data visually:

```bash
npm run db:studio
```

Each user account has isolated tasks, categories, time logs, and settings stored in SQL tables (`User`, `Task`, `Category`, `TimeLog`, etc.).

## Deploy to Vercel

SQLite does **not** work on Vercel/serverless. Use PostgreSQL:

1. In the Vercel project, go to **Storage** → add **Neon** (or link an existing Neon database)
2. Set environment variables:
   - `DATABASE_URL` — use the **pooled** connection string from Neon (`*-pooler.*.neon.tech`)
   - `AUTH_SECRET` — generate with `openssl rand -base64 32`
   - `OPENAI_API_KEY` — optional
3. Redeploy — the build runs `prisma migrate deploy` to create tables automatically
- `AUTH_SECRET` — Required for sessions (generate with `openssl rand -base64 32`)
- `OPENAI_API_KEY` — Optional, enables live AI coaching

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
