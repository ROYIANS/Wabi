# 前端登录页 — React + TanStack + HeroUI

## Goal

实现前端完整的认证流程：登录页 UI、auth 状态管理、路由守卫、Token 存储与自动刷新。让用户能够登录并进入 Dashboard，未登录时自动跳转到 `/login`。

## What I already know

- 骨架已存在：`apps/web/src/routes/_auth/login.tsx`（stub）、`apps/web/src/routes/_app/dashboard.tsx`（stub）
- `apps/web/src/lib/api.ts`：axios 实例已配置，有 request/response interceptor，但 refresh 逻辑有 bug——POST body 是空对象，而后端要求 `{ refreshToken: string }`（request body 方案，非 cookie）
- `apps/web/src/routeTree.gen.ts`：手写 stub，有 root/login/dashboard 三条路由
- `apps/web/src/main.tsx`：QueryClient + HeroUIProvider + RouterProvider 已配置
- 后端 auth 端点：`POST /api/auth/login` → `{ accessToken, refreshToken, user: UserProfile }`
- Token 策略：access token 存 sessionStorage，refresh token 存 localStorage（跨 tab 共享）
- HeroUI LLM 参考：https://heroui.com/react/llms.txt

## Requirements

### 1. Token 存储修正
- Access token：`sessionStorage`（已有）
- Refresh token：`localStorage`（持久化，跨 tab）
- 修复 `api.ts` 的 refresh 逻辑：POST body 带 `{ refreshToken: localStorage.getItem('refresh_token') }`
- 登出时清除两者

### 2. Auth 状态管理
- `apps/web/src/stores/auth.store.ts`：React Context + useReducer
  - state: `{ user: UserProfile | null, isLoading: boolean }`
  - actions: `setUser`, `clearUser`
- `apps/web/src/hooks/useAuth.ts`：封装 auth context，暴露 `user`, `isAuthenticated`, `login`, `logout`
- `apps/web/src/hooks/useLogin.ts`：TanStack Query `useMutation`，调用 `POST /api/auth/login`，成功后存 token、更新 auth context、跳转 dashboard
- `apps/web/src/hooks/useLogout.ts`：调用 `POST /api/auth/logout`，清除 token，跳转 login

### 3. 路由守卫
- `apps/web/src/routes/_app.tsx`：`_app` layout route，`beforeLoad` 检查 access token，无 token 则 `redirect('/login')`
- `apps/web/src/routes/_auth.tsx`：`_auth` layout route，已登录则 `redirect('/dashboard')`
- 更新 `routeTree.gen.ts` 以反映新的 layout 结构

### 4. 登录页 UI（`routes/_auth/login.tsx`）
设计要求：
- 移动端优先，居中卡片布局，最大宽度 400px
- 顶部 Logo/品牌名 "Wabi · 侘"，副标题"记录生活，感受当下"
- HeroUI `Card` + `CardBody`
- Email 输入框（HeroUI `Input`，type="email"，label="邮箱"）
- 密码输入框（HeroUI `Input`，type="password"，可切换显示/隐藏，label="密码"）
- 登录按钮（HeroUI `Button`，fullWidth，color="primary"，loading 状态）
- 错误提示（HeroUI `Chip` 或行内文字，color="danger"）
- 表单用 Zod 验证（email 格式、密码非空）
- 整体风格：简洁、留白充足、不花哨

### 5. Dashboard 占位页（`routes/_app/dashboard.tsx`）
暂时只需要：
- 顶部导航栏：左侧"Wabi"品牌名，右侧头像 + 用户名 + 登出按钮
- 主体区域：欢迎语 "你好，{name}" + "Dashboard 正在建设中"
- 使用 HeroUI `Navbar`、`Avatar`、`Button`

## Acceptance Criteria

- [ ] 访问 `/` 或 `/dashboard` 未登录时自动跳转 `/login`
- [ ] 登录成功后跳转 `/dashboard`，刷新页面不丢失登录状态（refresh token 自动续期）
- [ ] 登录失败显示错误提示（401 → "邮箱或密码错误"）
- [ ] 登出后清除 token，跳转 `/login`
- [ ] 登录页在 375px 宽度下正常显示
- [ ] 密码输入框可切换显示/隐藏

## Out of Scope

- 注册页（后端已有接口，前端暂不做）
- 忘记密码
- 记住我 / 自动登录选项

## Technical Notes

- TanStack Router 的 `beforeLoad` 用于路由守卫，不用 `useEffect` 做跳转
- `_app` layout 的 `beforeLoad`：有 refresh token 但无 access token 时，先调 `/api/auth/refresh` 换 token，再放行（静默刷新，刷新页面无感知）
- `_app` 和 `_auth` 是 pathless layout routes（path 不含实际 segment）
- `routeTree.gen.ts` 是手写 stub（项目未配置 TanStack Router Vite plugin 的 file-based routing），需手动维护
- HeroUI 参考：https://heroui.com/react/llms.txt
