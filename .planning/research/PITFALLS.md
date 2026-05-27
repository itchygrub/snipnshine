# Pitfalls Research: snipNshine Salon Management

**Researched:** 2026-05-27
**Domain:** Home-based hair salon management website
**Confidence:** High

## Critical Pitfalls

### 1. Over-engineering the Booking System on Day One

**Warning signs:** Spending weeks on complex scheduling algorithms before having a single booking work end-to-end.

**Prevention strategy:** Start with simple time-slot availability (specialist working hours → available slots). Don't build recurring bookings, waitlists, or AI-powered scheduling until the basic flow works. A booking system that books one appointment correctly is infinitely more valuable than a half-built system with advanced features.

**Phase to address:** Phase 1-2 (foundation and booking)

### 2. Forcing Account Creation for Client Bookings

**Warning signs:** Requiring clients to create an account before they can book an appointment.

**Prevention strategy:** Research shows 25% of users abandon when forced to create accounts (Baymard Institute). Allow guest booking with just name, email, and phone. Account creation should be optional and frictionless. The booking flow should be: select service → select time → enter contact info → confirmed. No login wall.

**Phase to address:** Phase 3 (client booking)

### 3. Ignoring Time Zone and Business Hours Logic

**Warning signs:** Storing appointment times without considering business hours, breaks, or overlapping services.

**Prevention strategy:** Define specialist working hours explicitly. Build a clear model for available time slots that accounts for: business hours, specialist schedules, existing bookings, service duration, and buffer time between appointments. Test edge cases: what happens when a 90-minute service starts 30 minutes before closing?

**Phase to address:** Phase 2-3 (services and booking)

### 4. Building Admin and Client UIs Simultaneously

**Warning signs:** Trying to build the public booking page and admin dashboard at the same time, leading to neither being usable.

**Prevention strategy:** Build admin CRUD first (services, specialists, basic booking management), then build the client-facing booking flow. Admin needs to exist before clients can book anything. The admin can manually create bookings initially, then the client flow makes it self-service.

**Phase to address:** Phase 2 (admin foundation before client booking)

### 5. Underestimating Image Handling for Gallery

**Warning signs:** Treating gallery photos like simple file uploads without considering optimization, storage, or display.

**Prevention strategy:** Use Vercel Blob or Cloudflare R2 for storage. Implement image optimization (Next.js Image component). Plan for before/after photo pairing from the data model — don't bolt it on later. Consider mobile photo uploads (admin will likely upload from phone). Set reasonable file size limits and auto-compress.

**Phase to address:** Phase 6 (gallery)

### 6. No-Show Protection Neglect

**Warning signs:** Building a booking system without any mechanism to handle missed appointments.

**Prevention strategy:** Even in v1, include: booking confirmation emails, reminder notifications (24h before), and a no-show status in the booking model. This data becomes valuable for the business owner to track patterns. Don't build deposit/payment enforcement in v1, but model the data so it's easy to add later.

**Phase to address:** Phase 3-4 (booking and reminders)

### 7. Prisma Hot-Reload Connection Pool Exhaustion

**Warning signs:** "Too many connections" errors in development, especially with Next.js dev server hot reloading.

**Prevention strategy:** Use the singleton pattern for PrismaClient in development (store on globalThis). Configure connection pooling appropriately. For production on Vercel, use Prisma Accelerate or Neon's connection pooling. This is a well-known Next.js + Prisma gotcha that catches every first-timer.

**Phase to address:** Phase 1 (foundation)

### 8. Mixing Server and Client Component Boundaries

**Warning signs:** "use client" at the top of every component, or trying to use Prisma client in a client component.

**Prevention strategy:** Establish clear patterns early: data fetching and mutations in Server Components and Server Actions; interactive UI (forms, modals, calendars) in Client Components. Create a clear boundary: `app/` routes are server-first, `components/ui/` are client components. Use TanStack Query for client-side data mutations that need optimistic updates.

**Phase to address:** Phase 1 (foundation — set up patterns)

### 9. Skipping Database Migrations Discipline

**Warning signs:** Manually editing the database schema, or using `prisma db push` in production.

**Prevention strategy:** Always use `prisma migrate dev` for schema changes in development and `prisma migrate deploy` in production. Never modify the database directly. This ensures schema changes are tracked, reversible, and consistent across environments. Create a migration workflow from day one.

**Phase to address:** Phase 1 (foundation)

### 10. Building Too Many Features Before Validating the Core

**Warning signs:** Spending time on promotions, loyalty programs, or inventory before the basic booking flow works end-to-end.

**Prevention strategy:** The core value is "clients can book appointments online and the salon owner can manage the business from one place." Validate this first. Every other feature (promotions, inventory, reviews) is secondary. Get the booking flow working, deploy it, use it, then add features based on real usage.

**Phase to address:** All phases — keep core value front and center

## Phase Mapping

| Pitfall | Phase to Address | Priority |
|---------|-----------------|----------|
| Over-engineering booking | Phase 1-2 | Critical |
| Forced account creation | Phase 3 | Critical |
| Time zone/hours logic | Phase 2-3 | High |
| Admin before client UI | Phase 2 | High |
| Image handling | Phase 6 | Medium |
| No-show protection | Phase 3-4 | Medium |
| Prisma connection pool | Phase 1 | High |
| Server/client boundaries | Phase 1 | High |
| Migration discipline | Phase 1 | High |
| Feature creep | All phases | Critical |

---
*Pitfalls research completed: 2026-05-27*