# Architecture Research: snipNshine Salon Management

**Researched:** 2026-05-27
**Domain:** Home-based hair salon management website
**Confidence:** High

## System Overview

snipNshine is a two-sided web application:
- **Client-facing**: Public booking page, service browsing, gallery, reviews
- **Admin-facing**: Dashboard, booking management, client management, inventory, promotions

## Component Boundaries

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js App Router                     │
├────────────────────────┬────────────────────────────────┤
│   Client-Facing Routes │    Admin Routes (Protected)     │
│   / (home)             │    /admin (dashboard)            │
│   /book (booking flow) │    /admin/bookings              │
│   /services            │    /admin/clients                │
│   /gallery             │    /admin/services               │
│   /reviews             │    /admin/specialists            │
│                        │    /admin/calendar               │
│                        │    /admin/inventory              │
│                        │    /admin/promotions              │
│                        │    /admin/gallery                │
│                        │    /admin/reviews                 │
├────────────────────────┴────────────────────────────────┤
│                    Server Layer                           │
│   Server Actions │ API Routes │ Middleware (Auth)        │
├─────────────────────────────────────────────────────────┤
│                    Data Layer                             │
│   Prisma ORM → PostgreSQL                                │
├─────────────────────────────────────────────────────────┤
│                    External Services                      │
│   Vercel Blob (images) │ Resend (email)                  │
└─────────────────────────────────────────────────────────┘
```

## Data Model (Core Entities)

```
User (admin)
 ├── id, email, password_hash, name, role
 └── Auth.js managed

Specialist
 ├── id, name, bio, photo_url, is_active
 ├── working_hours (JSON or separate table)
 └── SpecialistService (many-to-many with Service)

Service
 ├── id, name, description, duration_minutes, price
 ├── category_id → ServiceCategory
 └── SpecialistService (many-to-many with Specialist)

ServiceCategory
 ├── id, name, description, sort_order
 └── Service[]

Client
 ├── id, first_name, last_name, email, phone
 ├── notes, tags
 └── Booking[], Review[]

Booking
 ├── id, client_id, specialist_id, service_id
 ├── date, start_time, end_time
 ├── status (pending/confirmed/completed/cancelled/no-show)
 ├── payment_status (unpaid/paid/partial/refunded)
 ├── total_price, notes
 └── Invoice[], Reminder[]

Invoice
 ├── id, booking_id, amount, issued_date, pdf_url
 └── payment_method, paid_date

Promotion
 ├── id, code, discount_type (percentage/fixed)
 ├── discount_value, valid_from, valid_until
 ├── usage_limit, times_used, is_active
 └── BookingPromotion[]

Product
 ├── id, name, category, description
 ├── price, quantity, low_stock_threshold
 └── is_active

GalleryItem
 ├── id, title, service_id, specialist_id
 ├── before_image_url, after_image_url
 ├── description, is_published, sort_order
 └── category

Review
 ├── id, client_id, booking_id, specialist_id
 ├── rating (1-5), comment, is_published
 └── admin_response, created_at

Reminder
 ├── id, booking_id, type (email/sms)
 ├── status (pending/sent/failed)
 └── scheduled_for, sent_at
```

## Data Flow

### Booking Flow (Client)
```
Client visits /book
  → Selects service category
  → Selects service
  → Selects specialist (or "any available")
  → Selects date/time from available slots
  → Enters contact info (name, email, phone)
  → Booking created (status: pending)
  → Confirmation email sent
  → Admin sees booking in dashboard
  → Admin confirms → status: confirmed
  → Reminder sent before appointment
  → After appointment → review prompt
```

### Admin Flow
```
Admin logs in → Dashboard
  → View today's bookings, revenue stats
  → Manage bookings (confirm, cancel, reschedule)
  → View calendar (daily/weekly)
  → Manage services, specialists, clients
  → View inventory, low stock alerts
  → Manage promotions
  → Upload gallery photos
  → Moderate reviews
```

## Suggested Build Order

Based on dependencies and complexity:

1. **Foundation** — Project setup, database schema, auth, base layout
2. **Services & Specialists** — CRUD for services, categories, specialists (low complexity, establishes patterns)
3. **Client Booking** — The core booking flow (high complexity, depends on services + specialists)
4. **Admin Dashboard & Booking Management** — Admin views, booking CRUD, calendar
5. **Client Profiles & History** — Client management, visit history, payment tracking
6. **Gallery & Reviews** — Photo upload, carousel, review system
7. **Invoices, Promotions & Inventory** — Invoice generation, promo codes, product stock
8. **Reminders & Polish** — Email reminders, dashboard analytics, final polish

## Key Architecture Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Auth approach | Auth.js with credentials provider | Simple admin auth; client booking doesn't require accounts initially |
| Data mutations | Server Actions | Next.js 15 best practice; type-safe, no API boilerplate |
| Data fetching | Server Components + TanStack Query | Server Components for initial load, TanStack Query for client-side mutations |
| Image storage | Vercel Blob | Simple integration, no separate CDN setup |
| Email | Resend | Transactional email for confirmations/reminders |
| Form handling | React Hook Form + Zod | Performant forms with shared client/server validation |
| Calendar UI | Full custom or react-big-calendar | Calendar component for appointment scheduling |
| Admin layout | Separate route group `(admin)/` | Different layout (sidebar) from client pages |

## Route Structure

```
app/
├── layout.tsx                    # Root layout
├── page.tsx                      # Home/landing page
├── (client)/                     # Client-facing route group
│   ├── book/page.tsx             # Booking flow
│   ├── services/page.tsx         # Service catalog
│   ├── gallery/page.tsx          # Before/after gallery
│   └── reviews/page.tsx          # Public reviews
├── (admin)/                      # Admin route group (protected)
│   ├── layout.tsx                # Admin layout (sidebar)
│   ├── dashboard/page.tsx        # Dashboard overview
│   ├── bookings/page.tsx         # Booking management
│   ├── clients/page.tsx          # Client profiles
│   ├── services/page.tsx         # Service CRUD
│   ├── specialists/page.tsx      # Specialist management
│   ├── calendar/page.tsx         # Calendar view
│   ├── inventory/page.tsx        # Product inventory
│   ├── promotions/page.tsx       # Promo codes
│   ├── gallery/page.tsx          # Gallery management
│   └── reviews/page.tsx          # Review moderation
├── api/
│   └── auth/[...nextauth]/       # Auth.js route
└── actions/                      # Server Actions
    ├── bookings.ts
    ├── clients.ts
    ├── services.ts
    ├── specialists.ts
    ├── gallery.ts
    ├── reviews.ts
    ├── inventory.ts
    └── promotions.ts
```

---
*Architecture research completed: 2026-05-27*