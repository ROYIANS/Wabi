# Database Guidelines

> Database patterns and conventions for this project.

---

## Overview

The project uses Prisma as the ORM with PostgreSQL. The single schema file lives at `apps/api/prisma/schema.prisma`. Prisma Client is wrapped in a `PrismaService` that extends `PrismaClient` and implements `OnModuleInit` — this is the only way to access the database throughout the app.

---

## Schema Location

```
apps/api/prisma/
├── schema.prisma       # All models defined here
└── migrations/         # Auto-generated, committed to git
```

---

## Migration Commands

```bash
# Create a new migration during development (runs it immediately)
pnpm --filter api prisma migrate dev --name <description>

# Apply migrations in production/CI (no prompt, no schema drift check)
pnpm --filter api prisma migrate deploy

# Regenerate Prisma Client after schema changes
pnpm --filter api prisma generate

# Open Prisma Studio for local inspection
pnpm --filter api prisma studio
```

Never edit migration files by hand. If a migration needs to be changed, roll it back and recreate it.

---

## Key Models

```prisma
model User {
  id             String    @id @default(cuid())
  email          String    @unique
  passwordHash   String
  displayName    String?
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
  deletedAt      DateTime?

  refreshTokens  RefreshToken[]
  habitTemplates HabitTemplate[]
  habitLogs      HabitLog[]
  weightRecords  WeightRecord[]
  moodRecords    MoodRecord[]
  exerciseLogs   ExerciseLog[]
  scheduleItems  ScheduleItem[]
  moments        Moment[]
  pushSubs       PushSubscription[]
}

model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  expiresAt DateTime
  createdAt DateTime @default(now())
  revokedAt DateTime?
}

model HabitTemplate {
  id        String    @id @default(cuid())
  userId    String
  user      User      @relation(fields: [userId], references: [id])
  name      String
  icon      String?
  sortOrder Int       @default(0)
  isActive  Boolean   @default(true)
  createdAt DateTime  @default(now())
  deletedAt DateTime?
  logs      HabitLog[]
}

model HabitLog {
  id         String        @id @default(cuid())
  userId     String
  user       User          @relation(fields: [userId], references: [id])
  templateId String
  template   HabitTemplate @relation(fields: [templateId], references: [id])
  date       DateTime      @db.Date
  completedAt DateTime
  createdAt  DateTime      @default(now())

  @@unique([userId, templateId, date])
}

model WeightRecord {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  weight    Float
  recordedAt DateTime
  note      String?
  createdAt DateTime @default(now())
  deletedAt DateTime?
}

model MoodRecord {
  id         String   @id @default(cuid())
  userId     String
  user       User     @relation(fields: [userId], references: [id])
  score      Int      // 1–5
  tags       String[] // stored as array
  note       String?
  recordedAt DateTime
  createdAt  DateTime @default(now())
  deletedAt  DateTime?
}

model ExerciseLog {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  type        String   // e.g. "dumbbell", "desk-stretch", "walk"
  durationMin Int
  intensity   String   // "low" | "medium" | "high"
  note        String?
  loggedAt    DateTime
  createdAt   DateTime @default(now())
  deletedAt   DateTime?
}

model ScheduleItem {
  id          String    @id @default(cuid())
  userId      String
  user        User      @relation(fields: [userId], references: [id])
  title       String
  description String?
  startAt     DateTime
  endAt       DateTime?
  isAllDay    Boolean   @default(false)
  type        String    // "task" | "event" | "reminder"
  status      String    @default("pending") // "pending" | "done" | "skipped"
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  deletedAt   DateTime?
  adjustments ScheduleAdjustment[]
}

model ScheduleAdjustment {
  id             String       @id @default(cuid())
  userId         String
  scheduleItemId String
  scheduleItem   ScheduleItem @relation(fields: [scheduleItemId], references: [id])
  reason         String       // AI explanation
  previousStartAt DateTime
  newStartAt      DateTime
  createdAt       DateTime    @default(now())
}

model Moment {
  id        String    @id @default(cuid())
  userId    String
  user      User      @relation(fields: [userId], references: [id])
  content   String
  imageUrls String[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?
}

model PushSubscription {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  endpoint  String   @unique
  p256dh    String
  auth      String
  createdAt DateTime @default(now())
}
```

---

## Naming Conventions

- **Table names**: Prisma defaults to PascalCase model names mapped to snake_case table names via `@@map`. Prefer explicit `@@map("habit_templates")` for clarity.
- **Model fields**: camelCase in Prisma schema (`recordedAt`, `passwordHash`)
- **Database columns**: snake_case via `@map("recorded_at")` when the field name differs from the column name
- **IDs**: always `String @id @default(cuid())` — no auto-increment integers
- **Timestamps**: every model has `createdAt DateTime @default(now())`; mutable models add `updatedAt DateTime @updatedAt`

---

## Query Patterns

Always scope queries to the authenticated user. Never query without a `userId` filter on user-owned data.

```typescript
// Good — always filter by userId
const records = await this.prisma.weightRecord.findMany({
  where: { userId, deletedAt: null },
  orderBy: { recordedAt: 'desc' },
  take: 30,
});

// Bad — missing userId scope
const records = await this.prisma.weightRecord.findMany();
```

For single-record lookups, verify ownership:

```typescript
const record = await this.prisma.weightRecord.findFirst({
  where: { id, userId, deletedAt: null },
});
if (!record) throw new NotFoundException('Weight record not found');
```

---

## Transactions

Use `prisma.$transaction` when multiple writes must succeed or fail together:

```typescript
await this.prisma.$transaction(async (tx) => {
  await tx.scheduleItem.update({ where: { id }, data: { startAt: newStartAt } });
  await tx.scheduleAdjustment.create({
    data: { scheduleItemId: id, userId, reason, previousStartAt, newStartAt },
  });
});
```

---

## Soft Delete

User-owned data uses soft delete: set `deletedAt = new Date()` instead of calling `delete()`. Always include `deletedAt: null` in `where` clauses when querying active records.

```typescript
// Soft delete
await this.prisma.weightRecord.update({
  where: { id },
  data: { deletedAt: new Date() },
});

// Query active records only
where: { userId, deletedAt: null }
```

System/config data (e.g., `RefreshToken`, `ScheduleAdjustment`) uses hard delete where appropriate.

---

## Pagination

Prefer cursor-based pagination for lists that may grow large (habit logs, weight records, moments):

```typescript
const items = await this.prisma.weightRecord.findMany({
  where: { userId, deletedAt: null },
  orderBy: { recordedAt: 'desc' },
  take: limit + 1,
  ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
});
const hasMore = items.length > limit;
return { items: items.slice(0, limit), hasMore, nextCursor: hasMore ? items[limit - 1].id : null };
```

Offset pagination is acceptable for small bounded lists (e.g., habit templates for a single user).

---

## Forbidden Patterns

- No raw SQL (`prisma.$queryRaw`) unless there is no Prisma API equivalent and the query is documented with a comment explaining why
- Never expose Prisma error objects directly to the client — always catch and rethrow as `HttpException` subclasses
- Never query without a `userId` scope on user-owned tables
- Never call `prisma.user.findMany()` without a `where` clause — this is a single-user app but the pattern must be safe for future multi-user extension

---

## Common Mistakes

- Forgetting `deletedAt: null` in a `where` clause and returning soft-deleted records
- Using `findUnique` with only `id` and not checking that the record belongs to the current user
- Not wrapping related writes in a transaction, leaving the database in a partial state
- Calling `prisma.generate` after schema changes but forgetting to restart the dev server (Prisma Client is cached at import time)
