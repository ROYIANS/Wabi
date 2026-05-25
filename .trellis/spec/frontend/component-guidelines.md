# Component Guidelines

> How components are built in this project.

---

## Overview

Components use HeroUI as the primary component library, with Tailwind CSS for layout and overrides. All components are written in TypeScript with explicit prop interfaces. Route components (pages) use default exports; all other components use named exports.

HeroUI LLM reference: https://heroui.com/react/llms.txt — always consult this for HeroUI component APIs before writing custom implementations.

---

## Component File Structure

```tsx
// components/weight/WeightForm.tsx

import { Button, Input } from '@heroui/react';
import type { CreateWeightRecordDto } from '@wabi/shared';

interface WeightFormProps {
  onSubmit: (data: CreateWeightRecordDto) => void;
  isLoading?: boolean;
}

export function WeightForm({ onSubmit, isLoading = false }: WeightFormProps) {
  // ...
}
```

Order within a file:
1. Imports
2. Props interface
3. Component function
4. No default export (unless it is a route file)

---

## Props Conventions

- Always define an explicit TypeScript interface named `[ComponentName]Props`
- Never use `React.FC<Props>` — just type the function parameters directly
- Optional props get a default value in the destructuring, not `??` inside the body
- Event handler props are named `on[Event]` — `onSubmit`, `onChange`, `onDelete`
- Boolean props that default to `false` are written as flags: `<HabitCheckItem completed />` not `completed={true}`

```tsx
// Good
interface HabitCheckItemProps {
  name: string;
  completed?: boolean;
  onToggle: (id: string) => void;
}

export function HabitCheckItem({ name, completed = false, onToggle }: HabitCheckItemProps) { ... }

// Bad — never do this
const HabitCheckItem: React.FC<{ name: string }> = ({ name }) => { ... }
```

---

## HeroUI Usage

**Version**: HeroUI v3 (`@heroui/react` + `@heroui/styles`). Always consult https://heroui.com/react/llms.txt for current API.

> **Warning**: HeroUI v3 has breaking changes from v2. Do NOT use v2 patterns.

### v3 Key Differences from v2

| Feature | v2 (wrong) | v3 (correct) |
|---|---|---|
| Provider | `<HeroUIProvider>` required | **No Provider needed** |
| Card sub-components | `CardBody`, `CardHeader` | `Card.Content`, `Card.Header` (compound) |
| Button color | `color="primary"` | `variant="primary"` |
| Button loading | `isLoading` | `isDisabled` + `<Spinner>` |
| Input variant | `variant="bordered"` | no variant prop — use `TextField` compound |
| Avatar initials | `name="ROYIANS"` | `<Avatar><Avatar.Fallback>R</Avatar.Fallback></Avatar>` |
| Navbar | `Navbar`, `NavbarBrand`, etc. | **Removed** — use semantic HTML + Tailwind |
| Toast trigger | `addToast({...})` | `toast.success(msg)` / `toast.danger(msg)` |
| Toast setup | `<ToastProvider />` in main.tsx | `<ToastProvider placement="top end" />` (space-separated placement) |
| Event handlers | `onClick` | `onPress` |

### Button Variants (v3)
`primary` | `secondary` | `tertiary` | `ghost` | `outline` | `danger` | `danger-soft`

### Toast
```tsx
// main.tsx — required once at app root
import { ToastProvider } from '@heroui/react';
<ToastProvider placement="top end" />

// In hooks/components
import { toast } from '@heroui/react';
toast.success('保存成功');
toast.danger('操作失败');
```

### Card (v3 compound)
```tsx
import { Card } from '@heroui/react';
<Card>
  <Card.Header><h2>Today's Habits</h2></Card.Header>
  <Card.Content>...</Card.Content>
</Card>
```

### Form Input (v3 — use TextField compound)
```tsx
import { TextField, Label, Input, FieldError } from '@heroui/react';
<TextField name="email" isRequired>
  <Label>邮箱</Label>
  <Input type="email" />
  <FieldError />
</TextField>
```

---

## Styling Patterns

- Tailwind CSS utility classes for all layout, spacing, and typography
- HeroUI `className` prop for component-level overrides
- No custom CSS files — if Tailwind cannot express it, use HeroUI's `style` prop as a last resort
- No inline `style={{}}` objects
- Mobile-first: start with base styles for 375px, add `sm:` / `md:` breakpoints for larger screens

```tsx
// Good
<div className="flex flex-col gap-3 px-4 py-6">
  <WeightForm className="w-full" />
</div>

// Bad
<div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
```

---

## Accessibility

HeroUI handles most accessibility automatically (ARIA roles, keyboard navigation, focus management). Additional requirements:

- Icon-only buttons must have `aria-label`:
  ```tsx
  <Button isIconOnly aria-label="Delete habit" onPress={handleDelete}>
    <TrashIcon />
  </Button>
  ```
- Form inputs must have visible labels or `aria-label` — use HeroUI `Input` with `label` prop, not placeholder-only
- Color alone must not convey meaning — pair color with text or icon

---

## Mobile-First

All components must work at 375px minimum width (PWA target). Test layout at 375px before considering larger breakpoints. Use HeroUI's responsive props where available.

```tsx
// Good — stacks on mobile, side-by-side on sm+
<div className="flex flex-col sm:flex-row gap-3">
```

---

## Common Mistakes

- Using `React.FC` — just type the function parameters
- Adding inline styles instead of Tailwind classes
- Importing from `@heroui/react` internals (e.g., `@heroui/button/dist/...`) — always import from `@heroui/react`
- Creating a custom wrapper component when HeroUI already has a compound component for the pattern
- Forgetting `aria-label` on icon-only buttons
- Using `default export` for shared components — only route files use default export
