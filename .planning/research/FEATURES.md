# Features Research: snipNshine Salon Management

**Researched:** 2026-05-27
**Domain:** Home-based hair salon management website
**Confidence:** High

## Feature Categories

### Booking & Appointments

**Table stakes (must have):**
- Online booking page — clients select service, specialist, date/time and book instantly
- Booking management (admin) — view, filter, confirm, cancel bookings
- Appointment calendar — daily/weekly visual calendar view
- Booking status tracking — pending, confirmed, completed, cancelled, no-show
- Reschedule/cancel — clients can modify bookings
- Booking time slots — service duration-based availability
- Booking buffer — configurable time between appointments

**Differentiators:**
- Recurring appointments — clients book repeat visits
- Waitlist — fill cancelled slots automatically
- Express booking — returning clients book in fewer steps

**Anti-features (deliberately NOT building):**
- AI-powered booking suggestions — over-engineered for v1
- Marketplace/discovery booking — this is a single salon, not a platform

### Services & Pricing

**Table stakes:**
- Service catalog — list of services with name, description, duration, price
- Service categories — group services (Haircuts, Coloring, Treatments, etc.)
- Service-specialist assignment — which specialists offer which services
- Price display — clients see prices before booking

**Differentiators:**
- Add-on services — clients can add extras to their booking
- Service packages — bundle multiple services at a discount

**Anti-features:**
- Dynamic pricing — too complex for v1

### Specialist Management

**Table stakes:**
- Specialist profiles — name, bio, photo, specialties
- Specialist availability — working hours, days off
- Specialist-service mapping — which services each specialist provides

**Differentiators:**
- Specialist ratings — clients rate their experience per specialist
- Specialist portfolio — link to gallery items

**Anti-features:**
- Specialist commission tracking — business finance feature, not v1

### Client Profiles & History

**Table stakes:**
- Client profile — name, email, phone, notes
- Visit history — list of past appointments per client
- Payment status per booking — paid, pending, overdue

**Differentiators:**
- Client preferences — hair type, product preferences, notes
- Client tags/labels — VIP, new, regular

**Anti-features:**
- Client self-service portal — v1 is admin-focused; clients interact via booking page

### Calendar & Reminders

**Table stakes:**
- Visual calendar — daily/weekly view of all appointments
- Reminder status per booking — sent, pending, failed
- Business hours configuration — set available days/times

**Differentiators:**
- SMS/email reminders — automated appointment reminders
- Calendar sync — iCal/Google Calendar integration

**Anti-features:**
- Multi-location calendar — single salon, single location

### Invoices & Promotions

**Table stakes:**
- Invoice/receipt generation — for completed bookings
- Payment tracking — mark bookings as paid, track amounts

**Differentiators:**
- Promotional codes — discount codes for services
- Loyalty program — points per visit, redeem for discounts

**Anti-features:**
- Online payment processing (Stripe) — deferred to v2; manual payment tracking for v1

### Product Inventory

**Table stakes:**
- Product catalog — name, category, quantity, price
- Stock level tracking — current inventory counts
- Low stock alerts — notification when items are running low

**Differentiators:**
- Product usage per appointment — track which products were used
- Auto-reorder suggestions — suggest restocking based on usage patterns

**Anti-features:**
- E-commerce/online shop — selling products online is v2+

### Gallery

**Table stakes:**
- Before/after photo upload — admin uploads photos
- Gallery display — carousel-style photo viewer
- Gallery categories — organize by service type

**Differentiators:**
- Client-visible gallery — public portfolio showcasing work
- Before/after comparison — side-by-side or slider view

**Anti-features:**
- Client photo uploads — only admin uploads for v1

### Reviews & Feedback

**Table stakes:**
- Post-service review — clients rate and review after appointment
- Review display — show ratings on service/specialist pages
- Admin review management — view, moderate, respond to reviews

**Differentiators:**
- Review reminders — prompt clients to review after appointment
- Star ratings — 1-5 star system with text feedback

**Anti-features:**
- Public review API — not needed for single salon

### Admin Dashboard

**Table stakes:**
- Dashboard overview — key stats (today's bookings, revenue, clients)
- Recent bookings list — quick view of latest appointments
- Quick actions — confirm, cancel, reschedule from dashboard

**Differentiators:**
- Revenue charts — visual revenue over time
- Client growth metrics — new vs returning clients
- Popular services report — which services are most booked

**Anti-features:**
- Multi-location dashboard — single salon only
- Staff payroll — not v1

## Feature Dependencies

```
Services & Categories → Booking (can't book without services)
Specialist Management → Booking (can't book without specialists)
Client Profiles → Booking (bookings belong to clients)
Booking → Calendar (calendar shows bookings)
Booking → Invoices (invoices generated from bookings)
Booking → Reviews (reviews follow completed bookings)
Gallery → (independent — can build early)
Inventory → (independent — can build early)
Dashboard → depends on all above (aggregates data)
```

## Complexity Assessment

| Feature Area | Complexity | Notes |
|--------------|-----------|-------|
| Services & Categories | Low | Standard CRUD |
| Specialist Management | Low | CRUD + availability scheduling |
| Booking & Appointments | High | Core feature, complex scheduling logic |
| Client Profiles | Medium | CRUD + relationships to bookings |
| Calendar & Reminders | Medium | Visual calendar + notification system |
| Invoices & Promotions | Medium | Invoice generation + promo code logic |
| Product Inventory | Low | Standard CRUD + stock alerts |
| Gallery | Low | Image upload + carousel display |
| Reviews & Feedback | Medium | Rating system + moderation |
| Admin Dashboard | Medium | Aggregation queries + charts |

---
*Features research completed: 2026-05-27*