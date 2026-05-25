# Backend Development Guidelines

> Best practices for backend development in this project.

---

## Overview

The backend is a NestJS application using Prisma + PostgreSQL, living at `apps/api/` in the pnpm monorepo. It exposes a REST API consumed by the `apps/web/` frontend. Authentication uses self-built JWT with access + refresh tokens via NestJS Passport. AI features call an OpenAI-compatible API server-side only.

---

## Guidelines Index

| Guide | Description |
|-------|-------------|
| [Directory Structure](./directory-structure.md) | NestJS module layout, naming conventions, file organization for all feature modules |
| [Database Guidelines](./database-guidelines.md) | Prisma schema location, migration commands, model overview, query patterns, soft delete, pagination |
| [Error Handling](./error-handling.md) | Global exception filter, HttpException subclasses, Prisma error mapping, standard response shape |
| [Quality Guidelines](./quality-guidelines.md) | Forbidden patterns (any, ts-ignore, raw process.env), DTO requirements, controller/service responsibilities, testing requirements |
| [Logging Guidelines](./logging-guidelines.md) | NestJS Logger usage, log levels, what to log (auth events, AI calls), what never to log (tokens, secrets, AI content) |

---

## Key Conventions at a Glance

- Feature modules: `auth`, `users`, `habits`, `weight`, `mood`, `exercise`, `schedule`, `moments`, `notifications`, `ai`
- Shared utilities: `common/` (decorators, filters, guards, interceptors, pipes)
- All endpoints require JWT by default; use `@Public()` to opt out
- Prisma queries live in services only, never in controllers
- Soft delete (`deletedAt`) for all user-owned data
- No `any` type, no `@ts-ignore`, no direct `process.env` access

---

**Language**: All documentation is written in **English**.
