# Research Summary: snipNshine Salon Management

**Synthesized:** 2026-05-27
**Sources:** STACK.md, FEATURES.md, ARCHITECTURE.md, PITFALLS.md

## Stack Summary

The chosen stack (Next.js 15 App Router, TypeScript, Tailwind CSS, shadcn/ui, Zustand, TanStack Query, React Hook Form + Zod, Prisma + PostgreSQL, Auth.js, Lucide React, date-fns) is well-suited for this project. Key additions:

- **Vercel** for hosting (free tier, zero-config Next.js deployment)
- **Neon** for PostgreSQL (serverless, connection pooling, generous free tier)
- **Vercel Blob** for image storage (gallery photos)
- **Resend** for transactional email (booking confirmations, reminders)

## Table Stakes (Must-Have for v1)

These are features users expect from any salon management system. Missing them means the product doesn't feel complete:

1. **Online booking** — Select service, specialist, date/time, book instantly (no account required)
2. **Booking management** — Admin can view, filter, confirm, cancel bookings
3. **Service catalog** — Services with categories, pricing, duration
4. **Specialist profiles** — Name, bio, photo, working hours, service assignments
5. **Client profiles** — Contact info, visit history, notes
6. **Appointment calendar** — Daily/weekly visual view
7. **Payment tracking** — Status per booking (not online payments)
8. **Booking confirmations** — Email confirmation when booking is made
9. **Admin dashboard** — Key stats, recent bookings, quick actions

## Differentiators (Competitive Advantage)

Features that make snipNshine stand out from generic booking tools:

1. **Before/after gallery** — Carousel showcasing salon work (key growth tool)
2. **Client reviews** — Post-service ratings and feedback
3. **Promotional codes** — Discount codes for services
4. **Product inventory** — Stock tracking with low-stock alerts
5. **Invoice generation** — Receipts for completed bookings

## Watch Out For

The top 3 risks that could derail the project:

1. **Over-engineering the booking system** — Start simple (time slots from working hours). Don't build recurring bookings, waitlists, or AI scheduling until basic booking works end-to-end.
2. **Forcing account creation** — 25% of users abandon when forced to create accounts. Allow guest booking with just name, email, phone.
3. **Feature creep before core validation** — The core value is "clients can book online, owner can manage the business." Validate this before building promotions, inventory, or reviews.

## Build Order Recommendation

Based on dependencies and risk:

1. **Foundation** — Setup, schema, auth, base layout, patterns
2. **Services & Specialists** — CRUD (establishes patterns, low risk)
3. **Client Booking** — Core booking flow (high complexity, depends on services)
4. **Admin Dashboard & Booking Management** — Admin views, calendar, booking CRUD
5. **Client Profiles & History** — Client management, payment tracking
6. **Gallery & Reviews** — Photo upload, carousel, review system
7. **Invoices, Promotions & Inventory** — Invoice generation, promo codes, stock
8. **Reminders & Polish** — Email reminders, analytics, final polish

---
*Research synthesis completed: 2026-05-27*