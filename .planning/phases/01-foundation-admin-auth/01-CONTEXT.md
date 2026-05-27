# Phase 1: Foundation & Admin Auth - Context

**Gathered:** 2026-05-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Set up the project foundation: Next.js 15 App Router project with TypeScript, Tailwind CSS, shadcn/ui, Prisma + PostgreSQL (Neon), and Auth.js. Create the full database schema, implement admin authentication (email/password, single admin, persistent sessions), and build the base layouts — sidebar layout for admin, branded layout for client-facing pages. Deploy to Vercel with Neon PostgreSQL connected.

</domain>

<decisions>
## Implementation Decisions

### Admin Auth
- **D-01:** Email & password credentials login (Auth.js credentials provider)
- **D-02:** Single admin account for the salon owner (no multi-user or role system in v1)
- **D-03:** Persistent 30-day sessions (not short-lived re-auth)
- **D-04:** Redirect to dashboard overview after login

### Layout & Navigation
- **D-05:** Sidebar navigation for admin (always visible on desktop, collapsible hamburger on mobile)
- **D-06:** Completely separate layouts for client vs admin — client pages feel like a salon website, admin feels like a management tool
- **D-07:** Client homepage: Book Now hero section with services and gallery below the fold

### Database Strategy
- **D-08:** Full schema upfront — all core tables in initial Prisma migration (User, Specialist, Service, ServiceCategory, Client, Booking, Invoice, Promotion, Product, GalleryItem, Review, Reminder)
- **D-09:** Realistic seed data — sample services (Haircut $35, Color $85, etc.), one specialist (the owner), business hours, and a few sample bookings
- **D-10:** Prisma singleton with globalThis pattern to prevent connection pool exhaustion in dev

### Project Structure
- **D-11:** Route groups: `(admin)/` with sidebar layout, `(client)/` with branded layout — no URL prefix for client pages
- **D-12:** Feature-based organization with shared layer: `components/ui/` (shadcn), `components/shared/` (reusable), `actions/` (server actions by domain), `lib/` (utilities), `types/` (TypeScript types)
- **D-13:** Standard Prisma location: `prisma/schema.prisma` at root, `lib/prisma.ts` for singleton client

### the agent's Discretion
- Multiple admin accounts: agent chose single admin (matches home-based salon reality)
- Admin session duration: agent chose persistent 30-day sessions (single user, low security risk)
- Post-login redirect: agent chose dashboard (command center pattern)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Context
- `.planning/PROJECT.md` — Project definition, core value, constraints, key decisions
- `.planning/REQUIREMENTS.md` — All v1 requirements with REQ-IDs and traceability
- `.planning/ROADMAP.md` — Phase structure, goals, success criteria
- `.planning/STATE.md` — Current project state and phase status

### Research
- `.planning/research/STACK.md` — Technology stack recommendations and rationale
- `.planning/research/FEATURES.md` — Feature categories, table stakes, differentiators
- `.planning/research/ARCHITECTURE.md` — Data model, route structure, build order
- `.planning/research/PITFALLS.md` — Common mistakes and prevention strategies

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- None — greenfield project, no existing code

### Established Patterns
- None yet — Phase 1 establishes the patterns that all subsequent phases follow

### Integration Points
- `.next/cache/` exists from a previous Next.js attempt — should be cleaned up during project initialization
- `requirement.md` exists at root — original requirements document, superseded by REQUIREMENTS.md

</code_context>

<specifics>
## Specific Ideas

- Client homepage should lead with a "Book Now" call-to-action — the whole point is getting clients to book
- Admin dashboard should feel like a command center — everything the owner needs at a glance
- Seed data should feel realistic — actual service names and prices, not "Test Service 1"

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 1-foundation-admin-auth*
*Context gathered: 2026-05-27*