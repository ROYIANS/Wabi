# Quality Guidelines

> Code quality standards for backend development.

---

## Overview

These rules exist to keep the codebase consistent, safe, and maintainable as features are added. They are enforced through code review and, where possible, through TypeScript compiler settings and ESLint.

---

## Forbidden Patterns

### TypeScript

- No `any` type. Use `unknown` and narrow it, or define a proper type.
- No `@ts-ignore` or `@ts-expect-error` comments.
- No `as any` type assertions. Use type guards or proper generics.
- No direct `process.env.SOME_VAR` access outside the config module. Use `@nestjs/config` and inject `ConfigService`.

### NestJS structure

- No Prisma queries in controllers. Controllers call services; services call Prisma.
- No importing another feature module's service directly into a different feature service. Cross-feature communication uses NestJS events (`EventEmitter2`) or a shared service in `common/`.
- No skipping the JWT guard on endpoints without the explicit `@Public()` decorator. The guard is applied globally; `@Public()` is the opt-out.

### Security

- No logging of tokens, passwords, or API keys (see logging guidelines).
- No exposing Prisma error objects or stack traces in API responses.
- No hardcoded secrets in source code. All secrets come from environment variables via `ConfigService`.

---

## Required Patterns

### DTOs

Every request body and query parameter object must be a class with `class-validator` decorators:

```typescript
import { IsNumber, IsDateString, IsOptional, IsString, Min, Max } from 'class-validator';

export class CreateWeightRecordDto {
  @IsNumber()
  @Min(30)
  @Max(300)
  weight: number;

  @IsDateString()
  recordedAt: string;

  @IsOptional()
  @IsString()
  note?: string;
}
```

Use `@Type(() => Number)` from `class-transformer` when query params need type coercion.

### Controllers

Controllers are thin. The pattern is: extract params/body, call service, return result.

```typescript
@Post()
async create(
  @CurrentUser() user: User,
  @Body() dto: CreateWeightRecordDto,
) {
  return this.weightService.create(user.id, dto);
}
```

No try-catch in controllers. Error handling belongs in services or the global filter.

### Services

Services own all business logic. They receive plain data (DTOs or primitives), interact with Prisma, and return plain objects or throw `HttpException` subclasses.

### Config access

```typescript
// Good
constructor(private readonly config: ConfigService) {}
const jwtSecret = this.config.get<string>('JWT_SECRET');

// Bad
const jwtSecret = process.env.JWT_SECRET;
```

### Public endpoints

Mark endpoints that do not require authentication with `@Public()`:

```typescript
@Public()
@Post('login')
async login(@Body() dto: LoginDto) { ... }
```

The global `JwtAuthGuard` checks for this decorator and skips token validation when present.

---

## Testing Requirements

- **Unit tests**: required for all services. Test business logic in isolation by mocking `PrismaService` and any injected services.
- **E2E tests**: required for the auth flow (login, token refresh, logout, protected route access). Located in `apps/api/test/`.
- **No tests required** for controllers (they are thin) or DTOs (covered by `ValidationPipe` behavior in e2e tests).

Test files are colocated with the source file they test: `weight.service.spec.ts` lives next to `weight.service.ts`.

---

## Code Review Checklist

Before merging any backend change:

- [ ] No `any`, `@ts-ignore`, or `as any` in new code
- [ ] All new endpoints have the JWT guard (either global or explicit `@Public()`)
- [ ] All new request bodies have a DTO with `class-validator` decorators
- [ ] Prisma queries are in services, not controllers
- [ ] Prisma errors are caught and converted to `HttpException` subclasses
- [ ] No secrets or tokens are logged
- [ ] New services have unit tests
- [ ] `pnpm --filter api build` passes with no TypeScript errors
- [ ] `pnpm --filter api lint` passes with no errors
