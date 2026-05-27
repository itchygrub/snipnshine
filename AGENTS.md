<!-- GSD:project-start source:PROJECT.md -->
## Project

**snipNshine**

A salon management website for snipNshine — a home-based hair salon. Two sides: a client-facing experience where customers can book appointments, browse services, view before/after gallery photos, and leave reviews; and an admin dashboard where the salon owner manages bookings, clients, services, inventory, promotions, and business operations. Built as a first project to learn by building something real that helps the business grow.

**Core Value:** Clients can book appointments online and the salon owner can manage the entire business from one place.

### Constraints

- **Tech Stack**: Next.js 15 App Router, TypeScript, Tailwind CSS, shadcn/ui, Prisma, PostgreSQL — chosen for learning and ecosystem
- **Experience Level**: First project — need clear patterns and good defaults, avoid over-engineering
- **Hosting**: Best-fit hosting solution to be determined (Vercel likely for Next.js)
- **Domain**: snipNshine.hair — to be purchased
- **Scope**: Website only for v1, mobile app deferred to v2
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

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
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
