# Frontend Development Guidelines

> Best practices for frontend development in this project.

---

## Overview

The frontend is a React 19 + Vite PWA living at `apps/web/` in the pnpm monorepo. It uses TanStack Router for file-based routing, TanStack Query for server state, and HeroUI as the component library. Shared TypeScript types are imported from `@wabi/shared` (`packages/shared/`). Auth uses JWT stored in httpOnly cookies, managed via TanStack Query.

HeroUI LLM reference: https://heroui.com/react/llms.txt — consult this for HeroUI component APIs before writing custom implementations.

---

## Guidelines Index

| Guide | Description |
|-------|-------------|
| [Directory Structure](./directory-structure.md) | Route layout, component organization, naming conventions |
| [Component Guidelines](./component-guidelines.md) | HeroUI usage, props conventions, styling with Tailwind, accessibility |
| [Hook Guidelines](./hook-guidelines.md) | TanStack Query patterns, query keys, optimistic updates, error handling |
| [State Management](./state-management.md) | Server state, URL state, local state, global context — what goes where |
| [Type Safety](./type-safety.md) | Shared types from `@wabi/shared`, Zod validation, forbidden patterns |
| [Quality Guidelines](./quality-guidelines.md) | Auth guard, PWA install prompt, push permission, forbidden patterns, checklist |

---

## Key Conventions at a Glance

- Routes live in `routes/_app/` (protected) or `routes/_auth/` (public)
- Only `/login` is public — everything else requires a valid JWT
- Component files: PascalCase, named export; route files: kebab-case, default export
- All data fetching via TanStack Query — never `useEffect` + `fetch`
- All API calls through `lib/api.ts` (axios instance with JWT interceptor)
- Shared types from `@wabi/shared` — never redefine them locally
- No `any`, no `@ts-ignore`, no inline styles, no `console.log` in committed code
- HeroUI components imported from `@heroui/react` only — never from internals

---

**Language**: All documentation is written in **English**.
