# Quality Guidelines

> Code quality standards for frontend development.

---

## Overview

These rules apply to all code in `apps/web/`. They exist to keep the codebase consistent, safe, and maintainable as a solo-developer PWA project.

---

## Auth Guard

All routes under `routes/_app/` are protected. The `_app.tsx` layout component checks for a valid JWT on mount and redirects to `/login` if none is found. Do not add per-route auth checks — the layout handles it.

```tsx
// routes/_app/_app.tsx
import { Outlet, redirect } from '@tanstack/react-router';
import { useCurrentUser } from '@/hooks/use-auth';

export function AppLayout() {
  const user = useCurrentUser();
  if (!user) throw redirect({ to: '/login' });
  return <Outlet />;
}
```

Public routes: `/login` only. Everything else requires auth.

---

## PWA Install Prompt

Show the PWA install prompt on first visit if the app is not already installed. Do not show it again if the user dismisses it (persist the dismissal in `localStorage`). Do not show it on the login page.

```ts
// Persist dismissal
localStorage.setItem('pwa-install-dismissed', 'true');
```

---

## Push Notification Permission

Never request push notification permission on page load. Request it only after the user explicitly enables a specific reminder in the Settings page. This follows browser best practices and avoids the permission being blocked.

---

## Performance

- Lazy-load all route components with `React.lazy` + `Suspense`. TanStack Router supports this via `component: lazy(() => import('./dashboard'))` in route definitions.
- Use HeroUI's `Skeleton` component for loading states — do not show blank space or spinners for data that is loading.
- Images in Moments: use `loading="lazy"` on `<img>` tags.

```tsx
// routes/_app/dashboard.tsx — lazy loaded by TanStack Router
export const Route = createFileRoute('/_app/dashboard')({
  component: lazy(() => import('./-components/DashboardPage')),
});
```

---

## Forbidden Patterns

| Pattern | Why | Alternative |
|---------|-----|-------------|
| `console.log` in committed code | Noise in production | Remove before committing; use browser devtools |
| Direct DOM manipulation (`document.querySelector`, `ref.current.style`) | Bypasses React | Use state + conditional classes |
| `window.location.href = ...` | Bypasses router | Use TanStack Router's `navigate()` |
| `useEffect` for data fetching | Causes race conditions, no caching | Use `useQuery` |
| Inline `style={{}}` | Hard to maintain, no responsive support | Tailwind classes |
| `React.FC` | Adds unnecessary wrapper type | Type function params directly |
| `any` / `@ts-ignore` | Hides type errors | Fix the type or use `unknown` |
| Importing from `@heroui/react` internals | Breaks on HeroUI updates | Import from `@heroui/react` only |

---

## Tailwind & CSS Setup

**Version**: Tailwind CSS v4 via `@tailwindcss/vite` Vite plugin (not PostCSS).

`apps/web/src/index.css`:
```css
@import "tailwindcss";
@import "@heroui/styles";
```

`apps/web/vite.config.ts` must include `tailwindcss()` plugin **before** `react()`:
```ts
import tailwindcss from '@tailwindcss/vite';
plugins: [tailwindcss(), react(), VitePWA(...)]
```

`postcss.config.js` is a no-op (Tailwind v4 bypasses PostCSS via Vite plugin). Do not add `@tailwindcss/postcss` or `autoprefixer` — they conflict.

> **Warning**: Do NOT use `@plugin "@heroui/theme"` in CSS — HeroUI v3 styles come from `@import "@heroui/styles"`, not a Tailwind plugin.

---



- All route components: default export, wrapped in TanStack Router's `createFileRoute`
- All shared components: named export, explicit props interface
- All mutations: `onError` handler with a HeroUI toast notification
- All icon-only buttons: `aria-label` attribute
- All form inputs: visible label or `aria-label` (not placeholder-only)

---

## No Console Logs

Remove all `console.log`, `console.warn`, and `console.error` calls before committing. Use the browser's network tab and React DevTools for debugging. If you need persistent logging, use a proper error boundary or error reporting service.

---

## Code Review Checklist

Before considering a feature complete:

- [ ] No `console.log` statements
- [ ] No `any` or `@ts-ignore`
- [ ] No inline styles
- [ ] All mutations have `onError` with a toast
- [ ] All icon-only buttons have `aria-label`
- [ ] Route is lazy-loaded
- [ ] Loading state uses HeroUI `Skeleton`
- [ ] Works at 375px width
- [ ] Auth guard is not bypassed
