# Stack Research: snipNshine Salon Management

**Researched:** 2026-05-27
**Domain:** Home-based hair salon management website
**Confidence:** High

## Recommended Stack

| Layer | Technology | Version | Rationale |
|-------|-----------|---------|-----------|
| Framework | Next.js (App Router) | 15.x | User's chosen stack; best React framework for full-stack apps with SSR, API routes, and Server Components |
| Language | TypeScript | 5.x | User's chosen stack; type safety critical for a first project — catches errors at compile time |
| Styling | Tailwind CSS | 4.x | User's chosen stack; utility-first CSS, rapid prototyping, pairs perfectly with shadcn/ui |
| Component Library | shadcn/ui | latest | User's chosen stack; copy-paste components, fully customizable, not a dependency lock-in |
| State Management | Zustand | 5.x | User's chosen stack; lightweight, simple API, perfect for client-side state (cart, filters, UI state) |
| Data Fetching | TanStack Query | 5.x | User's chosen stack; server state management, caching, optimistic updates, essential for booking data |
| Forms | React Hook Form + Zod | latest | User's chosen stack; performant forms with runtime validation; Zod schemas double as API validation |
| Database | PostgreSQL | 16.x | User's chosen stack; robust relational DB, perfect for booking/appointment data with complex relationships |
| ORM | Prisma | 6.x | User's chosen stack; type-safe DB access, migrations, Prisma Studio for admin; best DX for first projects |
| Authentication | Auth.js (NextAuth v5) | 5.x | User's chosen stack (optional for admin); handles admin auth; client booking can be email-only initially |
| Icons | Lucide React | latest | User's chosen stack; tree-shakeable, consistent icon set |
| Date Handling | date-fns | 4.x | User's chosen stack; modular, lightweight date manipulation for calendar/scheduling |

## Hosting & Deployment

| Service | Recommendation | Rationale |
|---------|---------------|-----------|
| Hosting | Vercel | First-class Next.js support, free tier generous enough for MVP, automatic deployments from git |
| Database | Neon or Supabase | Serverless PostgreSQL with connection pooling; Neon has best free tier for solo devs |
| Domain | snipNshine.hair via Porkbun or Cloudflare | .hair TLD available; Porkbun has best prices, Cloudflare for DNS management |
| Email | Resend | Transactional email for booking confirmations/reminders; generous free tier |
| Image Storage | Vercel Blob or Cloudflare R2 | For gallery before/after photos; R2 has no egress fees |

## What NOT to Use

| Technology | Why Not |
|-----------|---------|
| Redux | Overkill for this app; Zustand is simpler and sufficient |
| MongoDB | Relational data (bookings, clients, services) fits PostgreSQL better |
| Express.js separate backend | Next.js API routes/Server Actions eliminate the need |
| Material UI | Heavy, hard to customize; shadcn/ui is lighter and more flexible |
| Moment.js | Deprecated; date-fns is the modern standard |
| Stripe (for v1) | Payment processing adds complexity; track payments manually first |

## Confidence Levels

| Choice | Confidence | Notes |
|--------|-----------|-------|
| Next.js 15 App Router | High | Industry standard, excellent DX, user's choice |
| Prisma + PostgreSQL | High | Perfect for relational booking data, great DX |
| shadcn/ui + Tailwind | High | Best-in-class for rapid UI development |
| Vercel hosting | High | Zero-config Next.js deployment |
| Neon PostgreSQL | Medium | Best free tier but Supabase also viable |
| Auth.js | Medium | Optional for v1; can start with simple admin auth |

---
*Stack research completed: 2026-05-27*