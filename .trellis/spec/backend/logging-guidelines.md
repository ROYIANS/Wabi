# Logging Guidelines

> How logging is done in this project.

---

## Overview

The project uses NestJS's built-in `Logger` class. No third-party logging library is added unless structured JSON logging for production becomes a requirement. `console.log` is forbidden — use `Logger` everywhere.

---

## Instantiation

Create one logger per class, using the class name as the context:

```typescript
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class WeightService {
  private readonly logger = new Logger(WeightService.name);
}
```

This ensures every log line is prefixed with the class name, making it easy to trace which module produced a log entry.

---

## Log Levels

| Level | Method | When to use |
|-------|--------|-------------|
| `error` | `this.logger.error(msg, stack?)` | Exceptions, failed external calls, data integrity issues |
| `warn` | `this.logger.warn(msg)` | Recoverable issues: token about to expire, AI returned unexpected format |
| `log` | `this.logger.log(msg)` | Important business events: user login, push notification sent, AI analysis completed |
| `debug` | `this.logger.debug(msg)` | Dev-only details: query parameters, intermediate values. Not shown in production. |
| `verbose` | `this.logger.verbose(msg)` | Very fine-grained tracing. Disabled in all environments by default. |

In production, set `LOG_LEVEL=log` to suppress `debug` and `verbose` output.

---

## What to Log

### Auth events (always log at `log` level)

```typescript
this.logger.log(`User login: userId=${userId}`);
this.logger.log(`Token refresh: userId=${userId}`);
this.logger.log(`User logout: userId=${userId}`);
```

### AI API calls (always log at `log` level)

Log the model name and duration. Never log the prompt content or response content — it may contain personal health data.

```typescript
const start = Date.now();
const result = await this.openai.chat.completions.create({ model, messages });
this.logger.log(`AI call completed: model=${model} duration=${Date.now() - start}ms`);
```

### Push notification sends

```typescript
this.logger.log(`Push notification sent: userId=${userId} type=${notificationType}`);
```

### Errors with stack traces

```typescript
this.logger.error('Failed to send push notification', error instanceof Error ? error.stack : String(error));
```

---

## What NOT to Log

These must never appear in any log output:

- Passwords or password hashes
- JWT access tokens or refresh tokens
- Push subscription `auth` and `p256dh` keys
- Full request bodies that may contain sensitive fields
- AI prompt content or AI response content (contains personal health/diet data)
- OpenAI API keys or any other secrets

When logging user-related events, log only the `userId` (a CUID), never the email address or display name.

---

## Structured Log Format

NestJS Logger outputs lines like:

```
[Nest] 12345  - 05/25/2026, 10:30:00 AM   LOG [WeightService] Weight record created: userId=clxyz123
```

This is sufficient for a single-user personal app. If the deployment grows and log aggregation (e.g., Loki, Datadog) becomes necessary, switch to a JSON transport at that point.

---

## Common Mistakes

- Using `console.log` — it bypasses the NestJS logger context and log level filtering
- Logging the full `error` object with `JSON.stringify` — this can expose stack traces and internal details in structured log outputs; use `error.message` or `error.stack` instead
- Logging AI prompt/response content thinking it is "just for debugging" — this data includes personal health information and must not be persisted in logs
- Creating a single shared logger instance in a utility file — always instantiate per class so the context label is accurate
