# snipNshine

## What This Is

A salon management website for snipNshine — a home-based hair salon. Two sides: a client-facing experience where customers can book appointments, browse services, view before/after gallery photos, and leave reviews; and an admin dashboard where the salon owner manages bookings, clients, services, inventory, promotions, and business operations. Built as a first project to learn by building something real that helps the business grow.

## Core Value

Clients can book appointments online and the salon owner can manage the entire business from one place.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Clients can book appointments online (select service, specialist, date/time)
- [ ] Salon owner can manage bookings (view, filter, confirm, cancel)
- [ ] Salon owner can manage services and categories (pricing, duration)
- [ ] Salon owner can manage specialist profiles and service assignments
- [ ] Clients have dedicated profiles with visit history
- [ ] Payment status tracking per booking
- [ ] Visual appointment calendar (daily/weekly view) with reminders
- [ ] Generate invoices/receipts for completed bookings
- [ ] Manage promotional offers and discounts
- [ ] Product inventory management with stock levels and alerts
- [ ] Before/after photo gallery (carousel-style) showcasing salon work
- [ ] Customer feedback and reviews system
- [ ] Admin dashboard with key stats and recent bookings at a glance

### Out of Scope

- Mobile app — website first, mobile app is v2+
- Real-time chat — not core to salon booking value
- OAuth/social login — email/password sufficient for v1
- Multi-location support — single home-based salon
- Online payment processing — payment tracking only for v1 (no Stripe/integration)

## Context

- First project — learning by building something real and useful
- Home-based hair salon, single location
- Tech stack chosen: Next.js 15 (App Router), TypeScript, Tailwind CSS + shadcn/ui, Zustand, TanStack Query, React Hook Form + Zod, Prisma + PostgreSQL, Auth.js (optional for admin), Lucide React, date-fns
- Domain: snipNshine.hair (not yet purchased)
- Current booking process is manual (calls/texts) — the website replaces this
- Gallery of before/after photos is a key growth tool for attracting new clients
- Build-it-right approach — no rush, quality over speed

## Constraints

- **Tech Stack**: Next.js 15 App Router, TypeScript, Tailwind CSS, shadcn/ui, Prisma, PostgreSQL — chosen for learning and ecosystem
- **Experience Level**: First project — need clear patterns and good defaults, avoid over-engineering
- **Hosting**: Best-fit hosting solution to be determined (Vercel likely for Next.js)
- **Domain**: snipNshine.hair — to be purchased
- **Scope**: Website only for v1, mobile app deferred to v2

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Website first, mobile app later | Core booking and management needs are web-based; mobile is a separate effort | — Pending |
| Build it right, no rush | Learning project — quality and understanding matter more than speed | — Pending |
| Payment tracking only (no online payments) | Reduces v1 complexity; salon can add Stripe integration later | — Pending |
| Single salon (no multi-location) | Home-based business with one location | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-05-27 after initialization*