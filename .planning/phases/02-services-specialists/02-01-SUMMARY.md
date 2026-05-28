---
phase: 02-services-specialists
plan: 01
subsystem: api
tags: [tanstack-table, shadcn-ui, prisma, zod, react-hook-form, server-actions, data-table, sheet]

# Dependency graph
requires:
  - phase: 01-foundation-admin-auth
    provides: Auth.js v5 auth, admin layout, sidebar, shadcn/ui base components, Prisma singleton
provides:
  - Reusable DataTable component with sorting, filtering, pagination
  - Server action CRUD pattern with requireAuth guard
  - Zod validation schemas for ServiceCategory and Service
  - Admin services page with category and service data tables + Sheet forms
  - Slide-over Sheet form pattern for add/edit
affects: [03-online-booking, 04-admin-dashboard, 06-gallery-reviews, 07-invoices-inventory]

# Tech tracking
tech-stack:
  added: [@tanstack/react-table, shadcn/table, shadcn/select, shadcn/checkbox, shadcn/switch, shadcn/tabs, shadcn/textarea]
  patterns: [DataTable+Sheet admin CRUD pattern, server action auth guard, Zod schema without .default() for zodResolver compat, Prisma Decimal serialization in Server Components]

key-files:
  created: [src/lib/validations/services.ts, src/actions/services.ts, src/components/shared/data-table.tsx, src/app/(admin)/services/services-page-client.tsx, src/components/admin/services/category-columns.tsx, src/components/admin/services/category-form.tsx, src/components/admin/services/service-columns.tsx, src/components/admin/services/service-form.tsx]
  modified: [src/lib/auth.ts, src/app/(admin)/services/page.tsx, package.json]

key-decisions:
  - "Removed Zod .default() to fix zodResolver type compatibility — defaults handled in form defaultValues and server action FormData parsing"
  - "Used base-ui render prop pattern (not Radix asChild) for DropdownMenuTrigger and Select"
  - "Serialized Prisma Decimal to number in Server Component before passing to client"
  - "Used SheetState discriminated union type to track which sheet is open"

patterns-established:
  - "DataTable + Sheet admin CRUD: Server Component fetches data → Client Component renders DataTable + Sheet forms → server actions handle mutations → router.refresh() updates UI"
  - "requireAuth() guard on every server action as first line"
  - "Soft deactivation (isActive=false) for entities with booking history"
  - "Dependency check before deleting parent entities (categories with services)"

requirements-completed: [SERV-01, SERV-02]

# Metrics
duration: 13min
completed: 2026-05-28
---

# Phase 2 Plan 01: Admin Service & Category CRUD Summary

**Admin services page with category/service data tables, Sheet-based CRUD forms, reusable DataTable, and server actions with auth guards**

## Performance

- **Duration:** 13 min
- **Started:** 2026-05-28T07:09:26Z
- **Completed:** 2026-05-28T07:23:03Z
- **Tasks:** 2
- **Files modified:** 15

## Accomplishments
- Built reusable generic DataTable component wrapping TanStack Table v8 + shadcn Table with sorting, filtering, and pagination
- Implemented complete admin CRUD for service categories and services with server actions, Zod validation, and auth guards
- Established the admin CRUD pattern (DataTable + Sheet) that all subsequent phases inherit
- Service price field correctly uses inputMode="decimal" instead of type="number" per anti-pattern

## Task Commits

Each task was committed atomically:

1. **Task 1: Install dependencies + reusable DataTable + auth guard + validation schemas + server actions** - `7d1cc5a` (feat)
2. **Task 2: Admin services page — category and service data tables with add/edit/delete Sheet forms** - `d41dd2e` (feat)

## Files Created/Modified
- `src/lib/auth.ts` - Added requireAuth() helper for server action auth guards
- `src/lib/validations/services.ts` - Zod schemas for ServiceCategory and Service validation
- `src/actions/services.ts` - Server actions for category/service CRUD with auth guards
- `src/components/shared/data-table.tsx` - Reusable generic DataTable component with TanStack Table v8
- `src/app/(admin)/services/page.tsx` - Server Component fetching categories/services with auth check
- `src/app/(admin)/services/services-page-client.tsx` - Client Component with Sheet state management
- `src/components/admin/services/category-columns.tsx` - Category DataTable column definitions with actions
- `src/components/admin/services/category-form.tsx` - Category add/edit form with React Hook Form + Zod
- `src/components/admin/services/service-columns.tsx` - Service DataTable column definitions with Badge status
- `src/components/admin/services/service-form.tsx` - Service add/edit form with Select, Switch, inputMode="decimal"
- `src/components/ui/table.tsx` - shadcn Table component
- `src/components/ui/select.tsx` - shadcn Select component (base-ui)
- `src/components/ui/checkbox.tsx` - shadcn Checkbox component
- `src/components/ui/switch.tsx` - shadcn Switch component
- `src/components/ui/tabs.tsx` - shadcn Tabs component
- `src/components/ui/textarea.tsx` - shadcn Textarea component
- `package.json` - Added @tanstack/react-table dependency

## Decisions Made
- Removed Zod `.default()` from categorySchema and serviceSchema to fix zodResolver type compatibility — defaults handled in form defaultValues and server action FormData parsing
- Used base-ui `render` prop pattern (not Radix `asChild`) for DropdownMenuTrigger and Select components
- Serialized Prisma `Decimal` to `number` in Server Component before passing to client component
- Used `SheetState` discriminated union type to cleanly track which sheet (category vs service) is open

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Removed Zod .default() for zodResolver compatibility**
- **Found during:** Task 2 (category form creation)
- **Issue:** zodResolver type inference fails with `z.number().default(0)` and `z.boolean().default(true)` — input type has optional fields but CategoryInput/ServiceInput use output type with required fields
- **Fix:** Removed `.default()` from both schemas; defaults handled in form `defaultValues` and server action FormData parsing (`|| 0` for sortOrder, `=== "on"` for isActive)
- **Files modified:** src/lib/validations/services.ts, src/components/admin/services/category-form.tsx
- **Verification:** Build succeeds, no TypeScript errors
- **Committed in:** d41dd2e (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Necessary fix for form validation type compatibility. No scope creep.

## Issues Encountered
None

## Next Phase Readiness
- DataTable + Sheet admin CRUD pattern established and ready for reuse in specialists, bookings, clients, etc.
- Server action auth guard pattern (requireAuth) ready for all future admin actions
- Category dependency check pattern ready for other parent/child relationships
- Next plan (02-02) will build specialist management using the same DataTable + Sheet pattern

## Self-Check: PASSED

All key files verified on disk. Both task commits found in git history. npm run build succeeds. Vitest runs without errors.

---
*Phase: 02-services-specialists*
*Completed: 2026-05-28*
