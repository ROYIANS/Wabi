# Auth Module — JWT 登录注册与 Token 管理

## Goal

实现完整的 JWT 认证体系，包括注册、登录、Token 刷新、登出。这是所有其他功能模块的前置依赖。应用为单用户设计，但认证体系需正确实现以保证数据安全。

## What I already know

- 数据模型已就绪：`User`（email + passwordHash）、`RefreshToken`（token + expiresAt + userId）
- 骨架已存在：`apps/api/src/auth/auth.module.ts`、`apps/api/src/users/users.module.ts`（均为空 stub）
- 技术栈已确认：NestJS Passport + @nestjs/jwt，自建 JWT，不用 better-auth
- `apps/api/src/common/filters/http-exception.filter.ts` 已实现全局异常过滤器
- `apps/api/src/main.ts` 已配置 `ValidationPipe`（whitelist: true, transform: true）

## Requirements

### API 端点

| Method | Path | 描述 | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | 注册（首次使用创建账号） | Public |
| POST | `/api/auth/login` | 登录，返回 access + refresh token | Public |
| POST | `/api/auth/refresh` | 用 refresh token 换新 access token | Public（带 refresh token） |
| POST | `/api/auth/logout` | 登出，删除 refresh token | JWT Guard |
| GET | `/api/auth/me` | 获取当前用户信息 | JWT Guard |

### Token 策略

- **Access Token**：JWT，有效期 15 分钟，payload 含 `{ sub: userId, email }`
- **Refresh Token**：随机字符串（`crypto.randomUUID()`），有效期 30 天，存入数据库 `RefreshToken` 表
- Access Token 通过 `Authorization: Bearer <token>` 传递
- Refresh Token 通过请求 body `{ refreshToken: string }` 传递（不用 cookie，PWA 跨域更简单）

### 安全要求

- 密码用 `bcrypt`（rounds: 12）哈希存储
- Refresh Token 在数据库中存储哈希值（`bcrypt` hash），不存明文
- 登出时删除对应 RefreshToken 记录
- 同一用户最多保留 5 个有效 Refresh Token（超出时删除最旧的）
- 注册时检查 email 是否已存在，返回 `ConflictException`

### 全局 JWT Guard

- 默认所有路由需要 JWT 认证
- 用 `@Public()` 自定义装饰器标记公开路由（register、login、refresh）
- Guard 实现：`JwtAuthGuard extends AuthGuard('jwt')`，检查 `@Public()` 元数据

## Acceptance Criteria

- [ ] `POST /api/auth/register` 创建用户，返回 access + refresh token
- [ ] `POST /api/auth/login` 验证密码，返回 access + refresh token
- [ ] `POST /api/auth/refresh` 验证 refresh token，返回新 access token + 新 refresh token（rotation）
- [ ] `POST /api/auth/logout` 删除 refresh token，返回 204
- [ ] `GET /api/auth/me` 返回当前用户信息（不含 passwordHash）
- [ ] 未携带有效 JWT 访问受保护路由返回 401
- [ ] 密码错误返回 401，email 不存在返回 401（不区分，防枚举）
- [ ] 重复注册同一 email 返回 409
- [ ] Refresh Token 用过一次后失效（rotation）

## Definition of Done

- 所有端点有 e2e 测试（`apps/api/test/auth.e2e-spec.ts`）
- DTO 有 class-validator 装饰器
- 无 `any` 类型
- `@Public()` 装饰器可在其他模块复用

## Technical Approach

```
apps/api/src/
  auth/
    auth.module.ts
    auth.controller.ts
    auth.service.ts
    strategies/
      jwt.strategy.ts        ← Passport JWT strategy
      local.strategy.ts      ← Passport local strategy（用于 login）
    guards/
      jwt-auth.guard.ts      ← 全局 guard，检查 @Public()
      local-auth.guard.ts
    dto/
      register.dto.ts
      login.dto.ts
      refresh.dto.ts
    decorators/
      public.decorator.ts    ← @Public() 装饰器
      current-user.decorator.ts ← @CurrentUser() 参数装饰器
  users/
    users.module.ts
    users.service.ts         ← findByEmail, findById, create
```

## Out of Scope

- OAuth / 第三方登录（预留扩展点即可）
- 邮件验证、密码重置
- 多设备管理 UI
- Rate limiting（后续单独加）

## Technical Notes

- `packages/shared/src/types/user.ts` 中的 `User` 类型需同步更新，去掉 `passwordHash`，加 `UserProfile` 用于 API 响应
- Refresh Token rotation：每次 refresh 都生成新 token 并删除旧 token
- `APP_GUARD` 全局注册 `JwtAuthGuard`，在 `AppModule` 的 providers 中配置
