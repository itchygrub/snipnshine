---
phase: 01-foundation-admin-auth
plan: 02
subsystem: ui
tags: [sidebar, navigation, homepage, vitest, business-hours, shadcn-ui]

# Dependency graph
requires:
  - phase: 01-foundation-admin-auth
    provides: auth infrastructure, layouts, Prisma schema, shadcn/ui components
provides:
  - Admin sidebar navigation with 10 sections + Settings + Sign Out
  - Client homepage with Book Now hero section and preview sections
  - Business hours configuration page and server action
  - Vitest test infrastructure with 6 test stubs
  - Mobile-responsive sidebar with Sheet overlay
affects: [02-services-specialists, 03-online-booking, 04-admin-dashboard-calendar]

# Tech tracking
tech-stack:
  added: [vitest, @vitejs/plugin-react, jsdom, @testing-library/react, @testing-library/jest-dom, @testing-library/user-event]
  patterns: [sidebar-layout-with-mobile-overlay, server-component-top-nav, business-hours-upsert-action]

key-files:
  created: [src/components/admin/sidebar-nav.tsx, src/components/shared/sidebar.tsx, src/components/shared/mobile-sidebar.tsx, src/hooks/use-mobile.ts, src/app/(admin)/bookings/page.tsx, src/app/(admin)/calendar/page.tsx, src/app/(admin)/clients/page.tsx, src/app/(admin)/services/page.tsx, src/app/(admin)/specialists/page.tsx, src/app/(admin)/gallery/page.tsx, src/app/(admin)/reviews/page.tsx, src/app/(admin)/inventory/page.tsx, src/app/(admin)/promotions/page.tsx, src/components/shared/top-nav.tsx, src/app/(admin)/settings/page.tsx, src/actions/business-hours.ts, vitest.config.ts, tests/setup.ts, tests/components/sidebar-nav.test.tsx, tests/lib/business-hours.test.ts, tests/auth/login.test.ts, tests/auth/session.test.ts, tests/schema.test.ts, tests/lib/prisma.test.ts]
  modified: [src/app/(admin)/layout.tsx, src/app/(client)/layout.tsx, src/app/(client)/page.tsx, package.json, package-lock.json]

key-decisions:
  - "Used base-ui render prop instead of asChild for Button/Link composition (base-ui pattern differs from Radix)"
  - "Business hours form action returns void instead of { success: true } to satisfy form action type signature"
  - "useMobile hook uses matchMedia with 768px breakpoint per UI-SPEC responsive breakpoints"

patterns-established:
  - "Sidebar layout: Server Component shell (Sidebar) wrapping Client Component nav (SidebarNav)"
  - "Mobile sidebar: Sheet from left with useMobile hook for auto-close on viewport change"
  - "Server action form actions: void return type for simple form submissions without useActionState"
  - "Test stubs: describe/todo pattern per VALIDATION.md Wave 0 requirements"

requirements-completed: [DASH-03, CAL-02]

# Metrics
duration: 15min
completed: 2026-05-28
---

# Phase 1 Plan 02: Sidebar Navigation, Homepage & Test Infrastructure Summary

**Admin sidebar with 10 nav items + Settings + Sign Out, client homepage with Book Now hero, business hours config, and Vitest test infrastructure**

## Performance

- **Duration:** 15 min
- **Started:** 2026-05-28T06:46:44Z
- **Completed:** 2026-05-28T07:02:17Z
- **Tasks:** 2
- **Files modified:** 25

## Accomplishments
- Admin sidebar with responsive layout (256px desktop, Sheet overlay on mobile) with 10 navigation items, Settings link, and Sign Out button wired to logoutAction
- Client homepage with full hero section (violet gradient, "Book Your Appointment" heading, Book Now CTA), services preview cards, gallery and reviews placeholder sections
- Business hours admin page at /settings with 7-day configuration form and updateBusinessHours server action with Prisma upsert
- Vitest test infrastructure configured with jsdom, @testing-library, and 6 test stub files per VALIDATION.md Wave 0

## Task Commits

Each task was committed atomically:

1. **Task 1: Admin sidebar layout + navigation + stub pages** - `f997ae7` (feat)
2. **Task 2: Client homepage + business hours config + test infrastructure** - `74d3559` (feat)

## Files Created/Modified
- `src/hooks/use-mobile.ts` - Client hook for mobile detection at 768px breakpoint
- `src/components/admin/sidebar-nav.tsx` - Sidebar navigation with 10 items, Settings, and Sign Out
- `src/components/shared/sidebar.tsx` - Desktop sidebar container (Server Component)
- `src/components/shared/mobile-sidebar.tsx` - Mobile sidebar using Sheet component
- `src/components/shared/top-nav.tsx` - Client top navigation with snipNshine logo and Book CTA
- `src/app/(admin)/layout.tsx` - Updated with Sidebar + MobileSidebar + md:ml-64 offset
- `src/app/(admin)/bookings/page.tsx` through `promotions/page.tsx` - 9 admin stub pages
- `src/app/(client)/layout.tsx` - Updated with TopNav + footer
- `src/app/(client)/page.tsx` - Full homepage with hero, services, gallery, reviews sections
- `src/app/(admin)/settings/page.tsx` - Business hours configuration page
- `src/actions/business-hours.ts` - Server action with auth check and Prisma upsert
- `vitest.config.ts` - Vitest configuration with jsdom, setup files, @/ alias
- `tests/setup.ts` - Testing Library jest-dom import
- `tests/components/sidebar-nav.test.tsx` - Stub: sidebar nav tests
- `tests/lib/business-hours.test.ts` - Stub: business hours tests
- `tests/auth/login.test.ts` - Stub: login tests
- `tests/auth/session.test.ts` - Stub: session tests
- `tests/schema.test.ts` - Stub: Prisma schema tests
- `tests/lib/prisma.test.ts` - Stub: Prisma singleton tests

## Decisions Made
- **base-ui render prop:** Used `render` prop instead of `asChild` for Button/Link composition — the new base-ui shadcn/ui components use base-ui patterns, not Radix patterns
- **Void return for form actions:** Changed `updateBusinessHours` to return `Promise<void>` instead of `{ success: true }` — Next.js form action expects `void | Promise<void>`, matching the type signature
- **useMobile hook pattern:** Simple boolean hook with matchMedia listener for 768px breakpoint per UI-SPEC responsive breakpoints

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed base-ui Sheet and Button component API differences**
- **Found during:** Task 1 (mobile sidebar) and Task 2 (top nav, homepage CTA)
- **Issue:** Plan used Radix `asChild` pattern but shadcn/ui base-nova uses `@base-ui/react` which uses `render` prop instead of `asChild`
- **Fix:** Changed `asChild` to `render` prop for SheetTrigger and Button components (e.g., `<Button render={<Link href="/book" />}>Book</Button>`)
- **Files modified:** src/components/shared/mobile-sidebar.tsx, src/components/shared/top-nav.tsx, src/app/(client)/page.tsx
- **Verification:** TypeScript compilation passes, build succeeds
- **Committed in:** f997ae7 and 74d3559

**2. [Rule 1 - Bug] Fixed form action type mismatch for updateBusinessHours**
- **Found during:** Task 2 (business hours server action)
- **Issue:** `updateBusinessHours` returned `{ success: true }` but form action expects `(formData: FormData) => void | Promise<void>`
- **Fix:** Changed return type to `Promise<void>` and removed the return object
- **Files modified:** src/actions/business-hours.ts
- **Verification:** TypeScript compilation passes with no errors
- **Committed in:** 74d3559

---

**Total deviations:** 2 auto-fixed (2 bugs)
**Impact on plan:** Both fixes necessary for correct component behavior with base-ui shadcn/ui. No scope creep.

## Issues Encountered
- Pre-existing ESLint config import path issue (`eslint-config-next/core-web-vitals` vs `.js` extension) — not blocking, out of scope per deviation rules

## User Setup Required
None - no external service configuration required for this plan.

## Next Phase Readiness
- Admin sidebar navigation complete with all 10 sections + Settings + Sign Out
- Client homepage fully styled with hero section, service preview, and placeholder sections
- Business hours admin page functional with Prisma upsert
- Vitest test infrastructure ready for Wave 0+ test implementation
- All admin stub pages in place for future phase development

## Self-Check: PASSED

- All key files verified on disk
- Both task commits found in git log
- Build succeeds with zero errors
- Vitest runs with 9 todo tests across 6 test files

---
*Phase: 01-foundation-admin-auth*
*Completed: 2026-05-28*