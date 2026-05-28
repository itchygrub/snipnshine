# Requirements: snipNshine

**Defined:** 2026-05-27
**Core Value:** Clients can book appointments online and the salon owner can manage the entire business from one place.

## v1 Requirements

### Booking & Appointments

- [ ] **BOOK-01**: Client can book an appointment by selecting service, specialist, and date/time without creating an account
- [ ] **BOOK-02**: Client can reschedule or cancel their booking via confirmation link
- [ ] **BOOK-03**: Admin can view, filter, confirm, and cancel bookings from the dashboard
- [ ] **BOOK-04**: Booking status tracks through pending, confirmed, completed, cancelled, and no-show states
- [ ] **BOOK-05**: Available time slots are calculated from specialist working hours, service duration, and existing bookings
- [ ] **BOOK-06**: Client receives email confirmation after booking
- [ ] **BOOK-07**: Admin can view appointments on a visual daily and weekly calendar

### Services & Categories

- [ ] **SERV-01**: Admin can create, edit, and delete service categories (e.g., Haircuts, Coloring, Treatments)
- [ ] **SERV-02**: Admin can create, edit, and delete services with name, description, duration, and price
- [ ] **SERV-03**: Admin can assign services to one or more specialists
- [ ] **SERV-04**: Client can browse services organized by category on the public booking page

### Specialist Management

- [ ] **SPEC-01**: Admin can create, edit, and deactivate specialist profiles with name, bio, and photo
- [ ] **SPEC-02**: Admin can set specialist working hours and days off
- [ ] **SPEC-03**: Admin can assign which services each specialist provides
- [ ] **SPEC-04**: Client can select a specific specialist or "any available" when booking

### Client Profiles & Payment

- [ ] **CLNT-01**: Admin can view and edit client profiles with name, email, phone, and notes
- [ ] **CLNT-02**: Admin can view a client's complete visit history (all past bookings)
- [ ] **CLNT-03**: Admin can track payment status per booking (unpaid, paid, partial, refunded)
- [ ] **CLNT-04**: Client profile is automatically created when a new client makes a booking

### Calendar & Reminders

- [ ] **CAL-01**: Admin can view all appointments on a daily and weekly calendar
- [x] **CAL-02**: Admin can configure business hours (opening/closing times, days open)
- [ ] **CAL-03**: Client receives email confirmation immediately after booking
- [ ] **CAL-04**: Client receives email reminder before their appointment

### Invoices & Payment Tracking

- [ ] **INV-01**: Admin can generate an invoice/receipt for a completed booking
- [ ] **INV-02**: Admin can mark bookings as paid and record payment amount and method
- [ ] **INV-03**: Invoice includes booking details, services rendered, and total amount

### Product Inventory

- [ ] **PROD-01**: Admin can add, edit, and deactivate products with name, category, quantity, and price
- [ ] **PROD-02**: Admin can update stock levels for products
- [ ] **PROD-03**: Admin receives low stock alerts when product quantity falls below threshold

### Gallery

- [ ] **GAL-01**: Admin can upload before and after photos organized by service category
- [ ] **GAL-02**: Client can browse a carousel-style gallery of before/after photos on the public site
- [ ] **GAL-03**: Admin can publish, unpublish, reorder, and delete gallery items

### Reviews & Feedback

- [ ] **REV-01**: Client can submit a star rating (1-5) and text review after a completed appointment
- [ ] **REV-02**: Reviews are displayed on public service and specialist pages
- [ ] **REV-03**: Admin can moderate reviews (approve, hide, respond)

### Admin Dashboard

- [ ] **DASH-01**: Admin dashboard shows today's bookings, total revenue, and client count at a glance
- [ ] **DASH-02**: Admin dashboard shows recent bookings with quick actions (confirm, cancel, view)
- [x] **DASH-03**: Admin can access all management sections from a sidebar navigation

## v2 Requirements

### Booking Enhancements

- **BOOK-08**: Client can book recurring appointments
- **BOOK-09**: Waitlist automatically fills cancelled appointment slots
- **BOOK-10**: Returning clients can use express booking with saved details

### Services Enhancements

- **SERV-05**: Admin can create add-on services that attach to a main service
- **SERV-06**: Admin can create service packages bundling multiple services at a discount

### Specialist Enhancements

- **SPEC-05**: Specialist ratings are displayed based on client reviews
- **SPEC-06**: Specialist portfolio links to gallery items

### Client Enhancements

- **CLNT-05**: Admin can tag clients (VIP, new, regular) and add preferences
- **CLNT-06**: Client can view their own booking history via a self-service portal

### Calendar Enhancements

- **CAL-05**: SMS reminders sent before appointments
- **CAL-06**: Calendar sync with iCal and Google Calendar

### Promotions & Loyalty

- **PROM-01**: Admin can create promotional discount codes with expiry dates and usage limits
- **PROM-02**: Loyalty program awards points per visit redeemable for discounts

### Inventory Enhancements

- **PROD-04**: Products can be linked to appointments to track usage
- **PROD-05**: Auto-reorder suggestions based on usage patterns

### Gallery Enhancements

- **GAL-04**: Before/after comparison slider view

### Review Enhancements

- **REV-04**: Automated review reminder emails sent after appointments

### Dashboard Analytics

- **DASH-04**: Revenue charts showing trends over time
- **DASH-05**: Client growth metrics (new vs returning)
- **DASH-06**: Popular services report

### Mobile App

- **MOBL-01**: Native mobile app for clients to book and manage appointments
- **MOBL-02**: Push notifications for booking confirmations and reminders

### Online Payments

- **PAY-01**: Stripe integration for online payment at booking
- **PAY-02**: Deposit collection to reduce no-shows

## Out of Scope

| Feature | Reason |
|---------|--------|
| Real-time chat | Not core to salon booking value; adds significant complexity |
| OAuth/social login | Email/password sufficient for admin; clients book without accounts in v1 |
| Multi-location support | Single home-based salon; one location only |
| Online payment processing (Stripe) | Payment tracking only in v1; Stripe integration deferred to v2 |
| AI-powered booking suggestions | Over-engineered for a single salon |
| Marketplace/discovery platform | This is a single salon website, not a multi-salon platform |
| E-commerce/online product shop | Selling products online is a separate business model |
| Dynamic pricing | Too complex for v1; fixed pricing per service |
| Staff payroll | Business finance feature, not salon management |
| Client self-service portal | v1 focuses on admin management; client portal is v2 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| BOOK-01 | Phase 3 | Pending |
| BOOK-02 | Phase 3 | Pending |
| BOOK-03 | Phase 4 | Pending |
| BOOK-04 | Phase 3 | Pending |
| BOOK-05 | Phase 3 | Pending |
| BOOK-06 | Phase 3 | Pending |
| BOOK-07 | Phase 4 | Pending |
| SERV-01 | Phase 2 | Pending |
| SERV-02 | Phase 2 | Pending |
| SERV-03 | Phase 2 | Pending |
| SERV-04 | Phase 2 | Pending |
| SPEC-01 | Phase 2 | Pending |
| SPEC-02 | Phase 2 | Pending |
| SPEC-03 | Phase 2 | Pending |
| SPEC-04 | Phase 2 | Pending |
| CLNT-01 | Phase 5 | Pending |
| CLNT-02 | Phase 5 | Pending |
| CLNT-03 | Phase 5 | Pending |
| CLNT-04 | Phase 3 | Pending |
| CAL-01 | Phase 4 | Pending |
| CAL-02 | Phase 1 | Complete |
| CAL-03 | Phase 4 | Pending |
| CAL-04 | Phase 4 | Pending |
| INV-01 | Phase 7 | Pending |
| INV-02 | Phase 5 | Pending |
| INV-03 | Phase 7 | Pending |
| PROD-01 | Phase 7 | Pending |
| PROD-02 | Phase 7 | Pending |
| PROD-03 | Phase 7 | Pending |
| GAL-01 | Phase 6 | Pending |
| GAL-02 | Phase 6 | Pending |
| GAL-03 | Phase 6 | Pending |
| REV-01 | Phase 6 | Pending |
| REV-02 | Phase 6 | Pending |
| REV-03 | Phase 6 | Pending |
| DASH-01 | Phase 4 | Pending |
| DASH-02 | Phase 4 | Pending |
| DASH-03 | Phase 1 | Complete |

**Coverage:**
- v1 requirements: 33 total
- Mapped to phases: 33
- Unmapped: 0 ✓

---
*Requirements defined: 2026-05-27*
*Last updated: 2026-05-27 after initial definition*