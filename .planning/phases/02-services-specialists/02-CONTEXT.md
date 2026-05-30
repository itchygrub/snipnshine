# Phase 2: Services & Specialists - Context

**Gathered:** 2026-05-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Build the service and specialist catalog that bookings depend on. Admin can manage service categories, services, and specialist profiles (including working hours and service assignments). Clients can browse services organized by category and see specialist profiles on the public site. This phase establishes the CRUD patterns that all subsequent admin management pages will follow.

</domain>

<decisions>
## Implementation Decisions

### Admin Service Management
- **D-01:** Table + slide-over panel for all admin CRUD (services, categories, specialists) — data table with slide-over Sheet from right for add/edit forms. Establishes the reusable admin CRUD pattern for all phases.

### Specialist Photos
- **D-02:** URL field only for specialist photos — admin pastes an image URL. No upload infrastructure in this phase. Will upgrade to Vercel Blob upload when Phase 6 (Gallery) sets up image storage.

### Working Hours
- **D-03:** Day-by-day grid for specialist working hours — 7 rows (Mon–Sun), each with open/close time pickers and a "closed" toggle. Mirrors the BusinessHours table and workingHours JSON structure.

### Service Assignment
- **D-04:** Checkboxes on specialist form for service assignment — when editing a specialist, all active services shown with checkboxes. Checked = SpecialistService row exists, unchecked = row deleted. Everything about a specialist in one form.

### Public Service Catalog
- **D-05:** Category tabs + service cards on the public /services page — tabs for each category (Haircuts, Coloring, Treatments), cards show name, duration, price, and "Book" button (links to future booking flow).

### Public Specialist Profiles
- **D-06:** Specialist cards on the services page — "Meet Our Specialists" section below the service catalog. No separate /specialists page for now (1 specialist doesn't justify it). Grows naturally when more specialists are added.

### "Any Available" Specialist
- **D-07:** Deferred to Phase 3 — this is a booking flow concern, not a catalog concern. Decide when building the specialist selector in the booking flow.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Context
- `.planning/PROJECT.md` — Project definition, core value, constraints, key decisions
- `.planning/REQUIREMENTS.md` — All v1 requirements with REQ-IDs and traceability
- `.planning/ROADMAP.md` — Phase structure, goals, success criteria
- `.planning/STATE.md` — Current project state and phase status

### Phase 1 Context (patterns to follow)
- `.planning/phases/01-foundation-admin-auth/01-CONTEXT.md` — Phase 1 decisions (route groups, feature-based org, server actions, etc.)
- `.planning/phases/01-foundation-admin-auth/01-UI-SPEC.md` — Design system, color palette, typography, component patterns
- `.planning/phases/01-foundation-admin-auth/01-RESEARCH.md` — Technical patterns (Prisma singleton, auth config, etc.)

### Research
- `.planning/research/STACK.md` — Technology stack recommendations and rationale
- `.planning/research/FEATURES.md` — Feature categories, table stakes, differentiators
- `.planning/research/ARCHITECTURE.md` — Data model, route structure, build order
- `.planning/research/PITFALLS.md` — Common mistakes and prevention strategies

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `prisma/schema.prisma` — Full schema already exists with Specialist, Service, ServiceCategory, SpecialistService, BusinessHours models. No migration needed for Phase 2.
- `prisma/seed.ts` — Realistic seed data: 3 categories (Haircuts, Coloring, Treatments), 5 services, 1 specialist with working hours, specialist-service assignments, 7 business hours rows.
- `src/lib/prisma.ts` — Prisma singleton with globalThis pattern
- `src/lib/utils.ts` — shadcn cn() utility
- `src/components/ui/` — shadcn/ui components installed: button, input, label, card, sheet, avatar, badge, separator, dropdown-menu

### Established Patterns (from Phase 1)
- Route groups: `(admin)/` with sidebar layout, `(client)/` with branded layout
- Feature-based organization: `actions/`, `lib/`, `types/`, `components/shared/`
- Server Actions for mutations (no separate API routes)
- React Hook Form + Zod for form validation
- shadcn/ui + Tailwind with violet-600 accent (oklch)
- Inter font, Lucide icons

### Integration Points
- Phase 1 admin sidebar already has stub pages for `/services` and `/specialists` (from Plan 01-02 Task 1)
- Phase 1 client layout already has the base for public pages
- Specialist.workingHours is JSON — same structure as seed data: `{ tue: { start: "09:00", end: "17:00" }, ... }`
- BusinessHours table stores global salon hours (separate from specialist hours)

</code_context>

<specifics>
## Specific Ideas

- Admin CRUD pattern established here becomes the template for bookings, clients, inventory, gallery, and reviews management pages in later phases
- Service cards on the public page should include a "Book" CTA that links to `/book?service=[id]` — even though booking doesn't exist yet, this sets up the URL structure for Phase 3
- Specialist working hours should default to the salon's BusinessHours when creating a new specialist — saves the admin from re-entering the same schedule
- Category sort order should be draggable in admin — but for v1, simple up/down buttons are sufficient

</specifics>

<deferred>
## Deferred Ideas

- **"Any available" specialist selection** — deferred to Phase 3 (booking flow)
- **Specialist photo upload** — deferred to Phase 6 (Gallery sets up Vercel Blob)
- **Dedicated /specialists page** — deferred until salon has multiple specialists
- **Service add-ons and packages** — v2 feature (SERV-05, SERV-06)

</deferred>

---

*Phase: 2-services-specialists*
*Context gathered: 2026-05-28*
