# Type Safety

> Type safety patterns in this project.

---

## Overview

The project uses TypeScript in strict mode. Shared API types live in `packages/shared/` and are imported as `@wabi/shared`. Runtime validation uses Zod for forms and API response boundaries. No `any` — use `unknown` and narrow with type guards.

---

## Type Organization

| Location | What lives there |
|----------|-----------------|
| `packages/shared/src/types/` | API request/response types, shared enums, domain model types |
| `apps/web/src/` (local) | Component prop interfaces, route search param types, UI-only types |
| `apps/api/src/*/dto/` | NestJS DTOs (class-validator decorated classes) |

Shared types are the contract between frontend and backend. When a backend DTO changes, update `@wabi/shared` first, then fix both sides.

Example shared types:

```ts
// packages/shared/src/types/weight.ts
export interface WeightRecord {
  id: string;
  weight: number;
  recordedAt: string; // ISO 8601
  note: string | null;
  createdAt: string;
}

export interface CreateWeightRecordDto {
  weight: number;
  recordedAt: string;
  note?: string;
}
```

---

## Validation

Use Zod for:
- Form validation (infer form types from schemas)
- Parsing API responses at the boundary in `lib/api.ts` for critical endpoints

```ts
// Form schema + inferred type
import { z } from 'zod';

const weightFormSchema = z.object({
  weight: z.number().min(30).max(300),
  recordedAt: z.string().datetime(),
  note: z.string().max(500).optional(),
});

type WeightFormValues = z.infer<typeof weightFormSchema>;
```

Use Zod's `.parse()` when you need to throw on invalid data, `.safeParse()` when you want to handle the error gracefully.

Do not duplicate validation logic between Zod schemas and backend DTOs. The backend is the authoritative validator — Zod on the frontend is for UX (immediate feedback), not security.

---

## Common Patterns

**Type guard for narrowing `unknown`:**

```ts
function isApiError(value: unknown): value is { message: string } {
  return typeof value === 'object' && value !== null && 'message' in value;
}
```

**Discriminated union for async state:**

```ts
type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };
```

**Utility types from `@wabi/shared`:**

```ts
import type { WeightRecord, CreateWeightRecordDto } from '@wabi/shared';
```

Never redefine types that already exist in `@wabi/shared`. Import them.

---

## Forbidden Patterns

- `as any` — use `unknown` and narrow with a type guard
- `@ts-ignore` — fix the type error instead
- `@ts-expect-error` — only acceptable in test files with a comment explaining why
- Implicit `any` from untyped third-party libraries — add `@types/` package or write a `declare module` stub in `src/types/declarations.d.ts`
- Redefining types that exist in `@wabi/shared` — always import from the shared package
- `as SomeType` casts without a preceding type guard — casting without checking is a runtime bug waiting to happen

```ts
// Bad
const data = response.data as WeightRecord[];

// Good — trust the shared type if the API contract is correct, or validate with Zod
const data: WeightRecord[] = response.data;
```

---

## tsconfig

`apps/web/tsconfig.json` extends the root config with `"strict": true`. This enables:
- `noImplicitAny`
- `strictNullChecks`
- `strictFunctionTypes`

Do not disable strict mode or individual strict flags.
