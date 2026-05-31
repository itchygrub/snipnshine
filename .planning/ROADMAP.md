# Roadmap: snipNshine

**Created:** 2026-05-27
**Granularity:** Standard (5-8 phases)
**Mode:** MVP — each phase delivers an end-to-end user capability
**Total v1 Requirements:** 33

## Phase 1: Foundation & Admin Auth

**Goal:** Working project with database, admin authentication, and base layout — the foundation everything else builds on.
**Mode:** mvp

**Success Criteria:**
1. Admin can log in and see the dashboard shell
2. Database schema is set up with all core tables
3. Admin authentication works (login, logout, session persistence)
4. Base layout renders with sidebar navigation
5. Project deploys to Vercel with Neon PostgreSQL connected

**Requirements:** DASH-03, CAL-02

**Plans:** 2/2 plans complete

Plans:
- [x] 01-01-PLAN.md — Walking Skeleton: project scaffold, Prisma schema, Auth.js, login page, basic layouts
- [x] 01-02-PLAN.md — Admin sidebar navigation, client homepage hero, business hours config, test infrastructure

---

## Phase 2: Services & Specialists

**Goal:** Admin can manage services and specialists; client can browse them on the public site — the catalog that bookings depend on.
**Mode:** mvp

**Success Criteria:**
1. Admin can create, edit, and delete service categories
2. Admin can create, edit, and delete services with name, description, duration, and price
3. Admin can assign services to specialists
4. Admin can create, edit, and deactivate specialist profiles with working hours
5. Client can browse services organized by category on the public site
6. Client can see specialist profiles and which services they offer

**Requirements:** SERV-01, SERV-02, SERV-03, SERV-04, SPEC-01, SPEC-02, SPEC-03, SPEC-04

**Plans:** 3/3 plans complete

Plans:
- [x] 02-01-PLAN.md — Admin service & category CRUD: DataTable + Sheet pattern, Zod schemas, server actions, category/service management
- [x] 02-02-PLAN.md — Admin specialist management: working hours grid, service checkboxes, junction table sync, soft deactivation
- [x] 02-03-PLAN.md — Public service catalog: category tabs, service cards, specialist profiles, client navigation

---

## Phase 3: Online Booking

**Goal:** Client can book appointments end-to-end — the core value proposition. Admin can see bookings in a basic list.
**Mode:** mvp

**Success Criteria:**
1. Client can select a service, specialist, and date/time and book without creating an account
2. Available time slots are calculated from specialist hours, service duration, and existing bookings
3. Client receives email confirmation after booking
4. Client can reschedule or cancel via confirmation link
5. Booking status tracks through pending, confirmed, completed, cancelled, no-show
6. Client profile is auto-created when a new client books
7. Admin can see a list of all bookings

**Requirements:** BOOK-01, BOOK-02, BOOK-04, BOOK-05, BOOK-06, CLNT-04

**Plans:** 4/4 plans complete

Plans:
- [x] 03-01-PLAN.md — Booking data layer: Prisma schema, availability algorithm, email utility, Zustand store, server actions
- [x] 03-02-PLAN.md — Client booking wizard: multi-step flow, time slot selection, contact form, confirmation page, reschedule/cancel via token
- [x] 03-03-PLAN.md — Admin booking list: DataTable with status badges, status change actions, booking detail Sheet
- [x] 03-04-PLAN.md — Booking system tests: availability algorithm unit tests, status transition tests, end-to-end wizard tests

---

## Phase 4: Admin Dashboard & Calendar

**Goal:** Admin has a full dashboard with calendar, booking management, and quick actions — the command center for running the business.
**Mode:** mvp

**Success Criteria:**
1. Admin dashboard shows today's bookings, total revenue, and client count
2. Admin dashboard shows recent bookings with quick actions (confirm, cancel, view)
3. Admin can view all appointments on a daily and weekly calendar
4. Admin can confirm, cancel, and manage bookings from the dashboard
5. Client receives email reminder before their appointment
6. Admin can access all management sections from sidebar navigation

**Requirements:** BOOK-03, BOOK-07, CAL-01, CAL-03, CAL-04, DASH-01, DASH-02, DASH-03

**Key Tasks:**
- Build admin dashboard overview with stats cards
- Build recent bookings list with quick action buttons
- Build daily and weekly calendar views
- Implement booking management actions (confirm, cancel, reschedule)
- Set up email reminder system (scheduled before appointment)
- Wire up sidebar navigation to all sections
- Add dashboard data aggregation queries

**Plans:** 3/3 plans complete

Plans:
- [x] 04-01-PLAN.md — Dashboard stats + recent bookings list + admin email notifications
- [x] 04-02-PLAN.md — Daily and weekly calendar views with booking details popover
- [x] 04-03-PLAN.md — Email reminder scheduling system with cron job

---

## Phase 5: Client Profiles & Payment Tracking

**Goal:** Admin can manage client relationships and track payments — turning bookings into lasting client relationships.
**Mode:** mvp

**Success Criteria:**
1. Admin can view and edit client profiles with name, email, phone, and notes
2. Admin can view a client's complete visit history
3. Admin can track payment status per booking (unpaid, paid, partial, refunded)
4. Admin can mark bookings as paid and record payment amount and method

**Requirements:** CLNT-01, CLNT-02, CLNT-03, INV-02

**Plans:** 2/2 plans complete

Plans:
- [x] 05-01-PLAN.md — Client profile list + detail Sheet with visit history + edit form
- [x] 05-02-PLAN.md — Payment recording UI (record payment action, form, wired into booking/client detail)

---

## Phase 6: Gallery & Reviews

**Goal:** Before/after gallery showcases salon work; clients can leave reviews — the growth engine for attracting new clients.
**Mode:** mvp

**Success Criteria:**
1. Admin can upload before/after photos organized by service category
2. Client can browse a carousel-style gallery on the public site
3. Admin can publish, unpublish, reorder, and delete gallery items
4. Client can submit a star rating and text review after a completed appointment
5. Reviews are displayed on public service and specialist pages
6. Admin can moderate reviews (approve, hide, respond)

**Requirements:** GAL-01, GAL-02, GAL-03, REV-01, REV-02, REV-03

**Plans:** 4/6 plans complete

Plans:
- [x] 06-01-PLAN.md — Gallery admin: DataTable, image upload, category assignment, publish/reorder/delete
- [x] 06-02-PLAN.md — Public gallery carousel: category tabs, before/after display, service/specialist linking
- [x] 06-03-PLAN.md — Review submission: post-appointment review request, star rating + comment form, getPublishedReviews action
- [x] 06-04-PLAN.md — Admin review moderation: DataTable columns, detail Sheet, approve/hide toggle, admin response form
- [ ] 06-05-PLAN.md — Review display: public reviews on service/specialist pages, aggregate ratings
- [ ] 06-06-PLAN.md — Vercel Blob integration: gallery image upload, optimization, CDN delivery

**Key Tasks:**
- Build gallery upload with image optimization (admin)
- Build public gallery carousel with category filtering
- Build gallery management (publish, reorder, delete)
- Build review submission flow (post-appointment)
- Build public review display on service/specialist pages
- Build review moderation interface (admin)
- Set up Vercel Blob for image storage

---

## Phase 7: Invoices & Inventory

**Goal:** Admin can generate invoices and manage product inventory — completing the business operations toolkit.
**Mode:** mvp

**Success Criteria:**
1. Admin can generate an invoice/receipt for a completed booking
2. Invoice includes booking details, services rendered, and total amount
3. Admin can add, edit, and deactivate products with stock levels
4. Admin receives low stock alerts when product quantity falls below threshold

**Requirements:** INV-01, INV-03, PROD-01, PROD-02, PROD-03

**Key Tasks:**
- Build invoice generation from booking data
- Build invoice PDF/download or printable view
- Build product CRUD with categories (admin)
- Build stock level management with low stock alerts
- Add inventory section to admin sidebar
- Create invoice template with salon branding

---

## Phase Summary

| # | Phase | Goal | Requirements | Success Criteria |
|---|-------|------|--------------|------------------|
| 1 | Foundation & Admin Auth | 2/2 | Complete   | 2026-05-28 |
| 2 | Services & Specialists | Manage and browse services/specialists | SERV-01–04, SPEC-01–04 | 6 |
| 3 | Online Booking | 3/3 | Complete   | 2026-05-30 |
| 4 | Admin Dashboard & Calendar | 3/3 | Complete   | 2026-05-30 |
| 5 | Client Profiles & Payment | Manage client relationships and payments | CLNT-01–03, INV-02 | 4 |
| 6 | Gallery & Reviews | Showcase work and collect feedback | GAL-01–03, REV-01–03 | 6 |
| 7 | Invoices & Inventory | Complete business operations | INV-01,03, PROD-01–03 | 4 |

**Total: 7 phases | 33 requirements mapped | All v1 requirements covered ✓**

---
*Roadmap created: 2026-05-27*