# Wabi · 侘

> A personal life management PWA — body, habits, schedule, and growth, guided by AI.

## What is Wabi

Wabi is a single-user web app built for one purpose: helping you build better habits and take care of your body. It combines daily habit tracking, weight and mood logging, a full calendar with AI-powered schedule adjustment, and a private diary — all in a clean, mobile-first interface installable as a PWA.

The core idea: instead of a static to-do list that falls apart when life gets busy, Wabi's AI watches your daily completion rate, mood, and energy, then quietly reshuffles your upcoming plan and tells you why.

## Features

- **Daily Checklist** — customizable habit templates, streak tracking, completion history
- **Body Tracking** — weight trends toward your goal, mood logs with tags
- **Exercise Log** — workouts, desk micro-exercises, duration and intensity
- **Calendar & Schedule** — full calendar with task/event management
- **AI Schedule Adjustment** — AI reads your day and rebalances your week automatically, with full adjustment history and undo
- **Diet Analysis** — upload a photo of your meal, get a calorie and nutrition estimate
- **Moments** — private photo + text diary, with a future WordPress sync hook
- **Smart Reminders** — PWA push notifications for water, posture, eye rest, medication

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend | React 19 + Vite + TanStack Router + TanStack Query + HeroUI |
| PWA | vite-plugin-pwa (Web Push on iOS & desktop) |
| Backend | NestJS + Prisma + PostgreSQL |
| Auth | JWT + Refresh Token (NestJS Passport) |
| AI | OpenAI-compatible API |
| Monorepo | pnpm workspace + Turborepo |
| Deploy | Docker Compose |

## Project Structure

```
apps/
  web/          # React frontend (PWA)
  api/          # NestJS backend
packages/
  shared/       # Shared TypeScript types (@wabi/shared)
```

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker & Docker Compose

### Local development

```bash
# Install dependencies
pnpm install

# Copy env files
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

# Start the database
docker compose up postgres -d

# Run migrations
cd apps/api && pnpm prisma migrate dev

# Start dev servers (from root)
pnpm dev
```

Frontend runs at `http://localhost:3000`, API at `http://localhost:3001`.

### Production deploy

```bash
# Build and start all services
docker compose up -d
```

Set all required env vars in your environment or a `.env` file at the repo root before deploying.

## Environment Variables

See `apps/api/.env.example` for the full list. Key variables:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Access token signing secret (min 32 chars) |
| `JWT_REFRESH_SECRET` | Refresh token signing secret (min 32 chars) |
| `AI_API_KEY` | API key for OpenAI-compatible AI service |
| `AI_API_BASE_URL` | Base URL for AI API (default: OpenAI) |
| `FRONTEND_URL` | Frontend origin for CORS |

## Development Guidelines

Coding conventions live in `.trellis/spec/`. Read the relevant spec before working on a module:

- Backend: `.trellis/spec/backend/`
- Frontend: `.trellis/spec/frontend/`
