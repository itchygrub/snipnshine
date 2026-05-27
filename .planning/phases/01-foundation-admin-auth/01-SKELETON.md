# Walking Skeleton — snipNshine

**Phase:** 1
**Generated:** 2026-05-27

## Capability Proven End-to-End

> Admin can log in with email/password and see the dashboard with sidebar navigation — proving the full stack (Next.js → Auth.js → Prisma → PostgreSQL) works.

## Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Next.js 15 App Router | User's choice; Server Components, Server Actions, route groups for dual layouts |
| Data layer | Prisma 6 + PostgreSQL (Neon) | Type-safe ORM; Neon for serverless PostgreSQL with pooled/direct connections; v6 simpler config than v7 per D-13 |
| Auth | Auth.js v5 (JWT + Credentials) | Credentials provider for email/password login per D-01; JWT sessions mandatory with Credentials provider; 30-day persistence per D-03 |
| Deployment target | Vercel + Neon | First-class Next.js support; Neon free tier sufficient for single-admin MVP; auto-deploy from git |
| Directory layout | Route groups: (admin)/ + (client)/ | Separate layouts without URL prefixes per D-11; (admin)/ has sidebar layout, (client)/ has branded salon layout |

## Stack Touched in Phase 1

- [x] Project scaffold (Next.js 15, TypeScript, Tailwind CSS 4, shadcn/ui New York preset, ESLint)
- [x] Routing — /login, /dashboard, /bookings, /calendar, /clients, /services, /specialists, /gallery, /reviews, /inventory, /promotions, /settings (admin); / (client homepage)
- [x] Database — Prisma schema with 16 models pushed to Neon; seed writes admin user, specialist, services, business hours; auth() reads User for login; business hours page reads and writes BusinessHours
- [x] UI — Login form (email/password) submits to server action → Auth.js validates against DB → redirects to dashboard; sidebar navigation links route between admin pages; Book Now CTA on client homepage
- [x] Deployment — Local dev server (`npm run dev`) exercises full stack; Vercel deployment requires Neon account setup (user_setup)

## Out of Scope (Deferred to Later Slices)

- Full dashboard with stats cards and recent bookings (Phase 4)
- Service and specialist CRUD management (Phase 2)
- Online booking flow (Phase 3)
- Client profiles and payment tracking (Phase 5)
- Gallery upload and carousel (Phase 6)
- Invoice generation and inventory management (Phase 7)
- Rate limiting on login endpoint
- SessionProvider for client-side session access
- Vercel production deployment (requires user Neon + Vercel account setup)

## Subsequent Slice Plan

Each later phase adds one vertical slice on top of this skeleton without altering its architectural decisions:

- Phase 2: Admin manages services and specialists; client browses the service catalog
- Phase 3: Client books appointments end-to-end (the core value proposition)
- Phase 4: Admin dashboard with calendar views, booking management, and stats
- Phase 5: Client profiles and payment status tracking per booking
- Phase 6: Before/after gallery with carousel and client review system
- Phase 7: Invoice generation and product inventory with stock alerts
