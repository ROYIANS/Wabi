# Directory Structure

> How backend code is organized in this project.

---

## Overview

The backend lives at `apps/api/` in the monorepo. It is a NestJS application using feature modules. Each feature module is self-contained: controller, service, module file, DTOs, and entity types all live together in the same folder.

Business logic lives in services. Controllers are thin — they validate input and delegate to services. Prisma queries happen only in services, never in controllers.

---

## Directory Layout

```
apps/api/
├── prisma/
│   ├── schema.prisma          # Single schema file for all models
│   └── migrations/            # Auto-generated migration files
├── src/
│   ├── main.ts                # Bootstrap, global pipes/filters/interceptors
│   ├── app.module.ts          # Root module, imports all feature modules
│   ├── app.controller.ts      # Health check endpoint only
│   │
│   ├── auth/
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── strategies/
│   │   │   ├── jwt.strategy.ts
│   │   │   └── jwt-refresh.strategy.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── jwt-refresh.guard.ts
│   │   └── dto/
│   │       ├── login.dto.ts
│   │       └── refresh-token.dto.ts
│   │
│   ├── users/
│   │   ├── users.module.ts
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── dto/
│   │       └── update-user.dto.ts
│   │
│   ├── habits/
│   │   ├── habits.module.ts
│   │   ├── habits.controller.ts
│   │   ├── habits.service.ts
│   │   └── dto/
│   │       ├── create-habit-template.dto.ts
│   │       ├── update-habit-template.dto.ts
│   │       └── complete-habit.dto.ts
│   │
│   ├── weight/
│   │   ├── weight.module.ts
│   │   ├── weight.controller.ts
│   │   ├── weight.service.ts
│   │   └── dto/
│   │       └── create-weight-record.dto.ts
│   │
│   ├── mood/
│   │   ├── mood.module.ts
│   │   ├── mood.controller.ts
│   │   ├── mood.service.ts
│   │   └── dto/
│   │       └── create-mood-record.dto.ts
│   │
│   ├── exercise/
│   │   ├── exercise.module.ts
│   │   ├── exercise.controller.ts
│   │   ├── exercise.service.ts
│   │   └── dto/
│   │       └── create-exercise-log.dto.ts
│   │
│   ├── schedule/
│   │   ├── schedule.module.ts
│   │   ├── schedule.controller.ts
│   │   ├── schedule.service.ts
│   │   └── dto/
│   │       ├── create-schedule-item.dto.ts
│   │       ├── update-schedule-item.dto.ts
│   │       └── ai-adjust-schedule.dto.ts
│   │
│   ├── moments/
│   │   ├── moments.module.ts
│   │   ├── moments.controller.ts
│   │   ├── moments.service.ts
│   │   └── dto/
│   │       ├── create-moment.dto.ts
│   │       └── update-moment.dto.ts
│   │
│   ├── notifications/
│   │   ├── notifications.module.ts
│   │   ├── notifications.controller.ts
│   │   ├── notifications.service.ts
│   │   └── dto/
│   │       └── subscribe-push.dto.ts
│   │
│   ├── ai/
│   │   ├── ai.module.ts
│   │   ├── ai.service.ts          # OpenAI-compatible API client, no controller
│   │   └── dto/
│   │       └── analyze-diet.dto.ts
│   │
│   └── common/
│       ├── decorators/
│       │   ├── current-user.decorator.ts   # @CurrentUser() param decorator
│       │   └── public.decorator.ts         # @Public() skips JWT guard
│       ├── filters/
│       │   └── http-exception.filter.ts    # Global exception filter
│       ├── guards/
│       │   └── jwt-auth.guard.ts           # Applied globally in main.ts
│       ├── interceptors/
│       │   └── transform.interceptor.ts    # Wraps responses in { data, ... }
│       └── pipes/
│           └── parse-date.pipe.ts          # Parses date query params
├── test/
│   ├── app.e2e-spec.ts
│   └── auth.e2e-spec.ts
├── .env                           # Local dev only, never committed
├── .env.example                   # Committed, shows required env vars
├── nest-cli.json
├── tsconfig.json
└── package.json
```

---

## Module Organization

Each feature module follows this pattern:

1. `*.module.ts` — imports PrismaModule, declares controller and service, exports service if needed by other modules
2. `*.controller.ts` — route handlers only; no business logic, no Prisma
3. `*.service.ts` — all business logic and Prisma queries
4. `dto/` — one file per operation; use `class-validator` decorators on all fields

The `ai` module has no controller. Other feature modules (schedule, habits) call `AiService` directly by importing `AiModule`.

The `common` module is not a NestJS module in the traditional sense — it is a collection of shared utilities imported individually where needed.

---

## Naming Conventions

- **Files**: kebab-case — `create-habit-template.dto.ts`, `jwt-refresh.strategy.ts`
- **Classes**: PascalCase — `HabitsService`, `CreateHabitTemplateDto`
- **Decorators**: PascalCase — `@CurrentUser()`, `@Public()`
- **Module folders**: kebab-case matching the feature name
- **DTOs**: named after the operation — `CreateWeightRecordDto`, `UpdateScheduleItemDto`
- **Guards**: suffix `Guard` — `JwtAuthGuard`, `JwtRefreshGuard`
- **Strategies**: suffix `Strategy` — `JwtStrategy`, `JwtRefreshStrategy`

---

## Examples

A typical feature module file set (using `weight` as the reference):

- `apps/api/src/weight/weight.module.ts` — module definition
- `apps/api/src/weight/weight.controller.ts` — `POST /weight`, `GET /weight`, `DELETE /weight/:id`
- `apps/api/src/weight/weight.service.ts` — `create()`, `findAll()`, `remove()`
- `apps/api/src/weight/dto/create-weight-record.dto.ts` — `@IsNumber()`, `@IsDateString()`
