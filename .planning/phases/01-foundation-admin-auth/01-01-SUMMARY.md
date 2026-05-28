---
phase: 01-foundation-admin-auth
plan: 01
subsystem: auth
tags: [nextjs, authjs, prisma, postgresql, jwt, credentials, middleware, shadcn-ui]

# Dependency graph
requires:
  - phase: none
    provides: greenfield project
provides:
  - Next.js 15 App Router project with TypeScript and Tailwind CSS v4
  - Prisma 6 schema with all 16 models and 5 enums on Neon PostgreSQL
  - Auth.js v5 split config with Credentials provider and JWT sessions
  - Middleware protecting admin routes at edge
  - Admin layout with auth() server-side check (defense-in-depth)
  - Client layout with branded footer
  - Login page with email/password form and error handling
  - Idempotent seed script with admin user, specialist, services, business hours
affects: [02-services-specialists, 03-online-booking, 04-admin-dashboard-calendar]

# Tech tracking
tech-stack:
  added: [next@15, authjs@5-beta, prisma@6, @auth/prisma-adapter, bcryptjs, zod@4, shadcn/ui]
  patterns: [auth-split-config, prisma-singleton, route-groups, jwt-sessions, useActionState]

key-files:
  created: [src/lib/auth.ts, src/lib/auth.config.ts, src/lib/validations.ts, src/middleware.ts, src/types/next-auth.d.ts, src/actions/auth.ts, src/app/login/page.tsx, src/app/(admin)/layout.tsx, src/app/(admin)/dashboard/page.tsx, src/app/(client)/layout.tsx, src/app/(client)/page.tsx, prisma/seed.ts]
  modified: [src/app/layout.tsx, .gitignore, .env.example]

key-decisions:
  - "Zod v4 email validation uses z.email() instead of deprecated z.string().email()"
  - "Login form uses useActionState (React 19) for server action error handling"
  - "Admin layout force-dynamic to prevent static generation failure during build"
  - "Seed script uses findFirst+create pattern for non-unique fields and upsert for unique fields"

patterns-established:
  - "Auth.js split config: edge-safe auth.config.ts for middleware, full auth.ts for server components"
  - "Server actions with useActionState pattern for form submissions with error handling"
  - "Route groups: (admin)/ for protected sidebar layout, (client)/ for public branded layout"
  - "Defense-in-depth: middleware blocks at edge, server component auth() blocks if bypassed"

requirements-completed: [DASH-03, CAL-02]

# Metrics
duration: 23min
completed: 2026-05-28
---

# Phase 1 Plan 01: Foundation & Admin Auth Summary

**Auth.js v5 split config with Credentials provider, JWT sessions, Prisma schema with 16 models, and login-to-dashboard walking skeleton**

## Performance

- **Duration:** 23 min
- **Started:** 2026-05-28T06:19:30Z
- **Completed:** 2026-05-28T06:42:40Z
- **Tasks:** 3
- **Files modified:** 19

## Accomplishments
- Full Next.js 15 project scaffold with Prisma 6, shadcn/ui (base-nova), and violet-600 branding
- Auth.js v5 credentials authentication with JWT sessions (30-day) and bcryptjs password hashing
- Middleware protecting all admin routes including /settings per CAL-02
- Login page with "Welcome back" heading, email/password form, and error display
- Admin/client route groups with separate layouts and auth protection
- Idempotent seed script with admin user, specialist, services, and business hours

## Task Commits

Each task was committed atomically:

1. **Task 1a: Project scaffold + database** - `1e470c5` (feat)
2. **Task 1b: Auth infrastructure + middleware** - `843a53e` (feat)
3. **Task 2: Login page + server actions + admin/client layouts + dashboard** - `d9c6c98` (feat)

## Files Created/Modified
- `prisma/schema.prisma` - Full database schema with 16 models and 5 enums
- `prisma/seed.ts` - Idempotent seed script with admin, specialist, services, business hours
- `src/lib/auth.config.ts` - Edge-safe Auth.js config for middleware
- `src/lib/auth.ts` - Full Auth.js config with PrismaAdapter, Credentials provider, JWT callbacks
- `src/lib/validations.ts` - Zod v4 signInSchema for email and password
- `src/app/api/auth/[...nextauth]/route.ts` - Auth.js route handler
- `src/types/next-auth.d.ts` - TypeScript type augmentations for session user.id
- `src/middleware.ts` - Route protection for all admin paths including /settings
- `src/actions/auth.ts` - loginAction and logoutAction server actions
- `src/app/login/page.tsx` - Login page with Card, form, error display
- `src/app/(admin)/layout.tsx` - Admin layout with auth() check and force-dynamic
- `src/app/(admin)/dashboard/page.tsx` - Dashboard welcome page
- `src/app/(client)/layout.tsx` - Client layout with footer
- `src/app/(client)/page.tsx` - Client homepage with Book Now CTA
- `src/app/layout.tsx` - Updated metadata to snipNshine branding
- `.gitignore` - Added !.env.example exception for env template tracking
- `.env.example` - Placeholder values for DATABASE_URL, DIRECT_URL, AUTH_SECRET

## Decisions Made
- **Zod v4 API:** Used `z.email()` instead of deprecated `z.string().email()` — Zod v4 moved format validators to top-level namespace
- **useActionState for forms:** Login form uses React 19's `useActionState` instead of direct form action — handles server action return values (error messages) properly
- **Admin layout force-dynamic:** Added `export const dynamic = "force-dynamic"` to admin layout — prevents static generation failure during build since auth() requires database access
- **Idempotent seed script:** Used upsert for unique fields (email, day, composite keys) and findFirst+create for non-unique fields (service names) — allows re-running seed without errors

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Made seed script idempotent**
- **Found during:** Task 1a (database seed)
- **Issue:** Original seed script used `create()` which fails on re-run with unique constraint violations
- **Fix:** Changed BusinessHours to `upsert` by day, Specialist to `upsert` by fixed ID, ServiceCategory/Service to findFirst+create pattern, SpecialistService to upsert by composite key
- **Files modified:** prisma/seed.ts
- **Verification:** `npx prisma db seed` succeeds on re-run
- **Committed in:** 1e470c5 (Task 1a commit)

**2. [Rule 2 - Missing Critical] Track .env.example in git**
- **Found during:** Task 1a (git staging)
- **Issue:** `.env*` gitignore pattern excluded `.env.example` — developers need to see required env vars
- **Fix:** Added `!.env.example` exception to .gitignore
- **Files modified:** .gitignore
- **Verification:** `git add .env.example` succeeds without -f flag
- **Committed in:** 1e470c5 (Task 1a commit)

**3. [Rule 2 - Missing Critical] Admin layout force-dynamic**
- **Found during:** Task 2 (build verification)
- **Issue:** `next build` hung during static page generation — admin layout calls `auth()` which requires database access during pre-render
- **Fix:** Added `export const dynamic = "force-dynamic"` to admin layout
- **Files modified:** src/app/(admin)/layout.tsx
- **Verification:** Build completes in ~4s with dynamic /dashboard route
- **Committed in:** d9c6c98 (Task 2 commit)

**4. [Rule 1 - Bug] Login form action return type mismatch**
- **Found during:** Task 2 (login page implementation)
- **Issue:** Server action returning `{ error: string }` doesn't match Next.js form action type `(formData: FormData) => void | Promise<void>`
- **Fix:** Changed to `useActionState` pattern — loginAction accepts prevState parameter, form uses bound action from useActionState
- **Files modified:** src/actions/auth.ts, src/app/login/page.tsx
- **Verification:** TypeScript compiles without errors, login form renders correctly
- **Committed in:** d9c6c98 (Task 2 commit)

---

**Total deviations:** 4 auto-fixed (2 missing critical, 1 missing critical/build-blocking, 1 bug)
**Impact on plan:** All auto-fixes necessary for correctness, idempotency, and build success. No scope creep.

## Issues Encountered
- ESLint config import path issue (`eslint-config-next/core-web-vitals` vs `.js` extension) — pre-existing from scaffold, not blocking build. Out of scope per deviation rules.

## User Setup Required

**External services require manual configuration.** See [01-USER-SETUP.md](./01-USER-SETUP.md) for:
- Neon PostgreSQL database connection strings
- AUTH_SECRET generation
- Verification commands

## Next Phase Readiness
- Walking skeleton complete: login → auth → dashboard flow works end-to-end
- Prisma schema with all models ready for service/specialist CRUD in Plan 02
- Admin layout shell ready for sidebar component in Plan 02
- Client layout ready for top navigation and hero section in Plan 02
- Middleware and auth infrastructure stable for all future protected routes

## Self-Check: PASSED

All 13 key files verified on disk. All 3 task commits found in git log. Build succeeds with zero errors.

---
*Phase: 01-foundation-admin-auth*
*Completed: 2026-05-28*
