# Error Handling

> How errors are handled in this project.

---

## Overview

All error handling flows through a single global exception filter registered in `main.ts`. Services throw NestJS `HttpException` subclasses. The filter catches everything, formats it into a standard response shape, and logs it. Prisma errors are caught in services and converted before they reach the filter.

---

## Standard Error Response Shape

Every error response from the API has this shape:

```json
{
  "statusCode": 404,
  "message": "Weight record not found",
  "error": "Not Found",
  "timestamp": "2026-05-25T10:30:00.000Z"
}
```

The `message` field is always safe to display to the user. Stack traces and Prisma error details never appear in responses.

---

## Global Exception Filter

Location: `apps/api/src/common/filters/http-exception.filter.ts`

```typescript
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        message = (res as any).message ?? message;
        error = (res as any).error ?? error;
      }
    } else {
      // Unknown error — log full details server-side, return generic message
      this.logger.error('Unhandled exception', exception instanceof Error ? exception.stack : String(exception));
    }

    response.status(status).json({
      statusCode: status,
      message,
      error,
      timestamp: new Date().toISOString(),
    });
  }
}
```

Register in `main.ts`:

```typescript
app.useGlobalFilters(new HttpExceptionFilter());
```

---

## Exception Types to Use

Use NestJS built-in exceptions. Do not create custom exception classes unless there is a specific need.

| Situation | Exception |
|-----------|-----------|
| Invalid input that passes DTO validation but fails business rules | `BadRequestException` |
| Missing or invalid JWT token | `UnauthorizedException` |
| Valid user but no permission for this resource | `ForbiddenException` |
| Record not found (or soft-deleted) | `NotFoundException` |
| Unique constraint violation (e.g., duplicate email) | `ConflictException` |
| AI API is down or returns an error | `ServiceUnavailableException` |
| Unexpected server-side failure | Let it bubble — filter returns 500 |

---

## Prisma Error Mapping

Catch Prisma errors in services and convert them before throwing:

```typescript
import { Prisma } from '@prisma/client';
import { ConflictException, NotFoundException } from '@nestjs/common';

try {
  return await this.prisma.user.create({ data });
} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw new ConflictException('Email already in use');
    }
    if (error.code === 'P2025') {
      throw new NotFoundException('Record not found');
    }
  }
  throw error; // let the global filter handle unexpected errors
}
```

Common Prisma error codes:

| Code | Meaning | Map to |
|------|---------|--------|
| `P2002` | Unique constraint violation | `ConflictException` |
| `P2025` | Record not found (update/delete) | `NotFoundException` |
| `P2003` | Foreign key constraint failed | `BadRequestException` |

---

## Validation Errors

DTOs use `class-validator`. The global `ValidationPipe` is registered in `main.ts` and automatically throws `BadRequestException` with field-level messages when validation fails. No manual try-catch needed for DTO validation.

```typescript
// main.ts
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,       // strip unknown fields
    forbidNonWhitelisted: true,
    transform: true,       // auto-transform types (string → number, etc.)
  }),
);
```

---

## AI API Errors

The `AiService` wraps all OpenAI-compatible API calls. On any API error (network failure, rate limit, invalid response), it catches and throws `ServiceUnavailableException` with a user-friendly message:

```typescript
try {
  const result = await this.openai.chat.completions.create({ ... });
  return result;
} catch (error) {
  this.logger.error('AI API call failed', error instanceof Error ? error.message : String(error));
  throw new ServiceUnavailableException('AI service is temporarily unavailable. Please try again later.');
}
```

Never propagate the raw API error — it may contain the API key or internal model details.

---

## Common Mistakes

- Throwing a plain `Error` instead of an `HttpException` subclass — the filter returns 500 instead of the intended status code
- Catching Prisma errors but re-throwing the Prisma error object directly — exposes internal database details to the client
- Forgetting to check resource ownership before throwing `NotFoundException` — a `ForbiddenException` is more appropriate when the record exists but belongs to another user (though for a single-user app, `NotFoundException` is acceptable to avoid leaking existence)
- Using `try-catch` around DTO validation — the `ValidationPipe` handles this automatically
