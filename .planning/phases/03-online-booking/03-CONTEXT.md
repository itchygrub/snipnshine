# Phase 3: Online Booking - Context

**Gathered:** 2026-05-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Build the core booking flow — the value proposition of the entire application. Clients can book appointments end-to-end without creating an account, receive email confirmation, and reschedule or cancel via a secure link. Admin can see and manage bookings in a list view. This phase delivers the minimum viable booking experience that makes the website useful for the salon owner and their clients.

**What this phase delivers:**
- Client-facing multi-step booking wizard (service → specialist → date/time → contact info → confirm)
- Time slot availability algorithm (working hours + service duration - existing bookings)
- Booking confirmation email via Resend
- Client reschedule/cancel flow via secure confirmation token
- Booking status state machine (pending → confirmed → completed / cancelled / no-show)
- Auto-creation of client profile on first booking
- Admin booking list with status management

**What this phase does NOT deliver:**
- Visual calendar view (Phase 4)
- Dashboard stats and quick actions (Phase 4)
- Email reminders before appointments (Phase 4)
- Payment processing (v2)
- Recurring bookings, waitlists (v2)

</domain>

<decisions>
## Implementation Decisions

### Booking Flow UX
- **D-01:** Multi-step wizard on `/book` page — 4 steps: (1) Select service, (2) Select specialist, (3) Select date & time, (4) Enter contact info & confirm. Each step on its own panel with progress indicator. No page reloads between steps — client component with state management.

### Guest Booking (No Account Required)
- **D-02:** Guest booking with email + name + phone only — per PITFALLS.md #2, 25% abandonment rate with forced account creation. Client profile is auto-created in the background when a new email is used. No login wall, no password, no account creation step.

### Specialist Selection
- **D-03:** "Any available" option as default — per Phase 2 D-07, this was deferred to Phase 3. When "any available" is selected, the system picks the specialist with the earliest available slot for the chosen service and date. The client can also explicitly choose a specific specialist.

### Time Slot Display
- **D-04:** 30-minute slot grid with availability indicators — show time slots in 30-minute increments within the specialist's working hours. Available slots are those where the full service duration fits without overlapping existing bookings. Past slots and today's past slots are disabled.

### Booking Confirmation Token
- **D-05:** Cryptographic token for reschedule/cancel links — generate a unique `confirmationToken` (crypto.randomUUID) stored on the Booking record. The confirmation email contains links like `/booking/{token}?action=cancel` and `/booking/{token}?action=reschedule`. No auth required — the token IS the auth for that specific booking.

### Email via Resend
- **D-06:** Resend for transactional email — booking confirmation, reschedule, and cancellation emails. Install `resend` npm package. Create a `src/lib/email.ts` utility. Requires `RESEND_API_KEY` env var. From address: `SnipNshine <noreply@snipnshine.hair>` (or configured domain).

### Booking Status State Machine
- **D-07:** Status transitions: `PENDING → CONFIRMED → COMPLETED` and `PENDING/CONFIRMED → CANCELLED`. Admin can also set `NO_SHOW`. Clients can only cancel (not change to confirmed or completed). New bookings default to `PENDING`. Admin confirms manually (no auto-confirm in v1).

### Client Auto-Creation
- **D-08:** Auto-create Client record on first booking — when a booking comes in with an email not yet in the Client table, create a new Client with firstName, lastName, email, phone from the booking form. If the email already exists, link to the existing Client. This is done inside the booking creation transaction.

### Prisma Schema Addition
- **D-09:** Add `confirmationToken` field to Booking model — nullable String field with @unique. Generated at booking creation time. Used for reschedule/cancel link auth. Requires a Prisma migration.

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
- `.planning/phases/01-foundation-admin-auth/01-UI-SPEC.md` — Design system, color palette, typography, component patterns, status badge colors
- `.planning/phases/01-foundation-admin-auth/01-RESEARCH.md` — Technical patterns (Prisma singleton, auth config, etc.)

### Phase 2 Context (patterns to follow)
- `.planning/phases/02-services-specialists/02-CONTEXT.md` — Phase 2 decisions (DataTable + Sheet pattern, admin CRUD conventions)
- `.planning/phases/02-services-specialists/02-RESEARCH.md` — Phase 2 patterns (server action CRUD, Zod validation, DataTable, Sheet forms)

### Research
- `.planning/research/STACK.md` — Technology stack recommendations and rationale
- `.planning/research/FEATURES.md` — Feature categories, table stakes, differentiators
- `.planning/research/ARCHITECTURE.md` — Data model, route structure, build order
- `.planning/research/PITFALLS.md` — Common mistakes and prevention strategies

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets from Phase 1 & 2
- `prisma/schema.prisma` — Full schema exists with Booking, Client, BookingStatus, PaymentStatus, Reminder models. **Missing:** `confirmationToken` field on Booking (needs migration per D-09).
- `prisma/seed.ts` — Realistic seed data: admin user, 1 specialist with working hours, 5 services, 3 categories, business hours. **Missing:** sample bookings for testing.
- `src/lib/prisma.ts` — Prisma singleton with globalThis pattern
- `src/lib/auth.ts` — `requireAuth()` helper for admin server actions
- `src/lib/validations/services.ts` — Zod schema pattern (categorySchema, serviceSchema)
- `src/lib/validations/specialists.ts` — Zod schema pattern with workingHours JSON validation
- `src/actions/services.ts` — Server action CRUD pattern with requireAuth, FormData parsing, revalidatePath
- `src/actions/specialists.ts` — Server action pattern with $transaction for junction table sync
- `src/actions/business-hours.ts` — Business hours server action
- `src/components/shared/data-table.tsx` — Reusable DataTable component (TanStack Table + shadcn Table)
- `src/components/ui/` — shadcn/ui components: button, input, label, card, sheet, avatar, badge, separator, dropdown-menu, table, tabs, select, checkbox, switch, form, textarea

### Established Patterns (from Phase 1 & 2)
- Route groups: `(admin)/` with sidebar layout, `(client)/` with branded layout
- Feature-based organization: `actions/`, `lib/`, `types/`, `components/shared/`
- Server Actions for mutations (no separate API routes)
- React Hook Form + Zod for form validation
- shadcn/ui + Tailwind with violet-600 accent (oklch)
- Inter font, Lucide icons
- Admin CRUD pattern: DataTable + Sheet slide-over form
- Status Badge Colors from UI-SPEC: Pending=amber, Confirmed=green, Completed=blue, Cancelled=red, No-show=slate

### Integration Points
- Client homepage already has "Book Now" button linking to `/book` (no page exists yet)
- Client top nav already has "Book" button linking to `/book`
- Service catalog cards already have "Book Now" links to `/book?service={id}`
- Admin sidebar already has "Bookings" link to `/admin/bookings` (stub page exists)
- Specialist.workingHours is JSON: `{ tue: { start: "09:00", end: "17:00" }, ... }`
- BusinessHours table stores global salon hours (separate from specialist hours)
- Booking model already has: clientId, specialistId, serviceId, date, startTime, endTime, status, paymentStatus, totalPrice, notes

### Key Schema Details
- BookingStatus enum: PENDING, CONFIRMED, COMPLETED, CANCELLED, NO_SHOW
- PaymentStatus enum: UNPAID, PAID, PARTIAL, REFUNDED
- Booking.totalPrice is Decimal @db.Decimal(10, 2) — set from Service.price at booking creation
- Booking.startTime and endTime are Strings (e.g., "09:00", "10:30") — not DateTime
- Client.email is @unique — used for auto-creation dedup per D-08
- Specialist.workingHours is Json — day keys: mon, tue, wed, thu, fri, sat, sun

</code_context>

<specifics>
## Specific Ideas

- The booking wizard should pre-select the service if the URL has `?service={id}` (from service catalog "Book Now" links)
- Time slot algorithm must handle: specialist working hours, service duration, existing bookings, and buffer time (no explicit buffer in v1 — just no overlap)
- The "any available" specialist option should show the specialist with the most available slots for the selected service and date
- Booking confirmation email should include: service name, specialist name, date, time, price, and cancel/reschedule links
- The cancel/reschedule page should show the current booking details and allow the client to pick a new time or confirm cancellation
- Admin booking list should use the same DataTable + Sheet pattern from Phase 2 for consistency
- Booking status changes should be logged (for now, just updatedAt timestamp — full audit log is v2)

</specifics>

<deferred>
## Deferred Ideas

- **Auto-confirm bookings** — v1 requires admin to manually confirm; auto-confirm is a Phase 4 enhancement
- **Email reminders before appointments** — Phase 4 (requires scheduled/cron jobs)
- **Visual calendar view** — Phase 4 (Admin Dashboard & Calendar)
- **Dashboard stats** — Phase 4 (today's bookings, revenue, client count)
- **Booking buffer time between appointments** — v1 uses simple no-overlap; configurable buffer is v2
- **Recurring bookings** — v2 (BOOK-08)
- **Waitlist for cancelled slots** — v2 (BOOK-09)
- **Express booking for returning clients** — v2 (BOOK-10)
- **SMS reminders** — v2 (CAL-05)
- **Online payment / deposit** — v2 (PAY-01, PAY-02)

---

*Phase: 3-online-booking*
*Context gathered: 2026-05-28*
