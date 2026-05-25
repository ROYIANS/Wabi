# State Management

> How state is managed in this project.

---

## Overview

State is divided into four categories. Each category has a designated tool. Do not mix them.

| Category | Tool | Examples |
|----------|------|---------|
| Server state | TanStack Query | Weight records, habits, mood, schedule items, moments |
| URL state | TanStack Router search params | Calendar date, active tab, pagination cursor |
| Local UI state | `useState` / `useReducer` | Modal open/close, form field values, accordion expanded |
| Global client state | React Context | Authenticated user info, theme preference |

No Redux. No Zustand. If a clear need for Zustand emerges (e.g., complex cross-route client state), add it then — do not add it preemptively.

---

## Server State (TanStack Query)

All data that comes from the API is server state. It lives in TanStack Query's cache, not in `useState`.

- Fetch with `useQuery`, mutate with `useMutation`
- Cache is configured in `lib/query-client.ts` with `staleTime: 1000 * 60` (1 minute default)
- After mutations, call `queryClient.invalidateQueries` to refresh affected data
- Do not copy server state into `useState` — read it directly from `useQuery`'s `data`

```ts
// Good — read directly from query
const { data: records } = useWeightRecords();

// Bad — copying server state into local state
const [records, setRecords] = useState([]);
useEffect(() => { fetchRecords().then(setRecords); }, []);
```

---

## URL State (TanStack Router)

Filters, selected dates, and pagination cursors belong in the URL so they survive refresh and can be shared.

```ts
// routes/_app/schedule/index.tsx
import { useSearch, useNavigate } from '@tanstack/react-router';

const { date } = useSearch({ from: '/_app/schedule/' });
const navigate = useNavigate();

function handleDateChange(newDate: string) {
  navigate({ search: { date: newDate } });
}
```

Define search param schemas in the route file using TanStack Router's `validateSearch`:

```ts
export const Route = createFileRoute('/_app/schedule/')({
  validateSearch: (search) => ({
    date: (search.date as string) ?? new Date().toISOString().slice(0, 10),
  }),
  component: SchedulePage,
});
```

---

## Local UI State

Use `useState` for ephemeral UI state that does not need to survive navigation or be shared across components.

Good candidates for `useState`:
- Modal open/close
- Form input values (before submission)
- Accordion / tab selection within a single page
- Hover / focus states not handled by HeroUI

Use `useReducer` when local state has multiple sub-values that update together (e.g., a multi-step form).

---

## Global Client State (React Context)

Only two things live in global React Context:

1. **Auth user info** — the decoded JWT payload (userId, displayName). Set on login, cleared on logout. Components read this via `useCurrentUser()` from `hooks/use-auth.ts`.
2. **Theme preference** — `'light' | 'dark'`, persisted to `localStorage`.

Context is defined in `stores/auth-context.tsx`. Keep it minimal — do not add feature-specific state to the auth context.

```tsx
// stores/auth-context.tsx
interface AuthContextValue {
  user: { id: string; displayName: string } | null;
  setUser: (user: AuthContextValue['user']) => void;
}
```

---

## PWA Push Subscription State

Push subscription state (endpoint, keys) is stored in the backend (`PushSubscription` table). The frontend reads it via TanStack Query (`usePushSubscription`). There is no local state for push subscriptions — the source of truth is always the server.

---

## When to Promote State

Promote state up or to a different category when:

- Two sibling components need the same state → lift to parent or URL
- State needs to survive navigation → move to URL or server
- State is needed in 3+ unrelated components → move to Context (if auth/theme) or server

Do not create new Context providers for feature-specific state. If feature state needs to be shared, reconsider whether it should be server state (fetched via TanStack Query) instead.

---

## Common Mistakes

- Storing API data in `useState` instead of letting TanStack Query manage it
- Using `useEffect` to sync server state into local state — creates stale data bugs
- Putting feature-specific state in the auth context — keep context minimal
- Not using URL state for filters — users lose their place on refresh
- Creating a Zustand store for something that is just server state with a different shape
