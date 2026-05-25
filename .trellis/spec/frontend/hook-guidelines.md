# Hook Guidelines

> How hooks are used in this project.

---

## Overview

All server data fetching goes through TanStack Query (`useQuery`, `useMutation`). Custom hooks wrap these calls and live in `hooks/`. Components never call `fetch`, `axios`, or use `useEffect` for data fetching.

API calls go through the shared axios instance at `lib/api.ts`, which handles JWT attachment and token refresh automatically.

---

## Custom Hook Patterns

Each domain has one hook file in `hooks/`. The file exports multiple hooks, one per operation.

Naming: `use[Resource][Action]` — `useWeightRecords`, `useCreateWeightRecord`, `useCompleteHabit`.

```ts
// hooks/use-weight.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { WeightRecord, CreateWeightRecordDto } from '@wabi/shared';
import { addToast } from '@heroui/react';

export function useWeightRecords(limit = 30) {
  return useQuery({
    queryKey: ['weight', { limit }],
    queryFn: () => api.get<WeightRecord[]>('/weight', { params: { limit } }).then(r => r.data),
  });
}

export function useCreateWeightRecord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateWeightRecordDto) =>
      api.post<WeightRecord>('/weight', data).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weight'] });
    },
    onError: () => {
      addToast({ title: 'Failed to save weight record', color: 'danger' });
    },
  });
}
```

---

## Query Key Convention

Query keys follow the pattern `[resource, params?]`:

| Hook | Query Key |
|------|-----------|
| `useWeightRecords(30)` | `['weight', { limit: 30 }]` |
| `useHabits('daily')` | `['habits', 'daily']` |
| `useHabitTemplates()` | `['habits', 'templates']` |
| `useMoodRecords()` | `['mood']` |
| `useScheduleItems(date)` | `['schedule', { date }]` |
| `useMoments()` | `['moments']` |
| `useCurrentUser()` | `['auth', 'me']` |

When invalidating after a mutation, invalidate by the resource prefix to catch all related queries:

```ts
queryClient.invalidateQueries({ queryKey: ['habits'] });
```

---

## Data Fetching

Never use `useEffect` + `fetch` or `useEffect` + `axios` for data fetching. Always use `useQuery`.

```ts
// Good
const { data: records, isLoading } = useWeightRecords();

// Bad — never do this
useEffect(() => {
  fetch('/api/weight').then(r => r.json()).then(setRecords);
}, []);
```

---

## Optimistic Updates

Habit completion toggles use optimistic updates to feel instant on mobile:

```ts
export function useCompleteHabit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (templateId: string) =>
      api.post(`/habits/${templateId}/complete`).then(r => r.data),
    onMutate: async (templateId) => {
      await queryClient.cancelQueries({ queryKey: ['habits', 'daily'] });
      const previous = queryClient.getQueryData(['habits', 'daily']);
      queryClient.setQueryData(['habits', 'daily'], (old: HabitDailyStatus[]) =>
        old.map(h => h.templateId === templateId ? { ...h, completed: true } : h)
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(['habits', 'daily'], context?.previous);
      addToast({ title: 'Failed to complete habit', color: 'danger' });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['habits', 'daily'] });
    },
  });
}
```

Use optimistic updates only for toggle/completion actions where the user expects immediate feedback. For creates and deletes, `invalidateQueries` on success is sufficient.

---

## Error Handling

All mutations use `onError` to show a HeroUI toast notification. Do not show raw error messages from the API — use a friendly string.

```ts
onError: () => {
  addToast({ title: 'Something went wrong. Please try again.', color: 'danger' });
},
```

For queries, use the `isError` flag from `useQuery` to render an error state in the component.

---

## Auth Hook

The auth hook is special — it reads from React Context (decoded JWT) rather than making an API call on every render:

```ts
// hooks/use-auth.ts
export function useCurrentUser() {
  const { user } = useAuthContext(); // from stores/auth-context.tsx
  return user; // null if not logged in
}

export function useLogin() {
  return useMutation({
    mutationFn: (data: LoginDto) => api.post('/auth/login', data).then(r => r.data),
    onSuccess: (data) => {
      // JWT is set as httpOnly cookie by the server
      // Decode and store user info in AuthContext
    },
  });
}
```

---

## Common Mistakes

- Using `useEffect` for data fetching — always use `useQuery`
- Calling `axios` or `fetch` directly in a component — go through `lib/api.ts`
- Not invalidating related queries after a mutation — stale data stays on screen
- Forgetting `onError` in mutations — silent failures confuse users
- Using `queryClient.refetchQueries` instead of `invalidateQueries` — prefer invalidate, which respects stale time
- Naming hooks `useGetWeight` instead of `useWeightRecords` — use the resource-first convention
