# Phase 1: Foundation & Admin Auth - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-27
**Phase:** 1-foundation-admin-auth
**Areas discussed:** Admin Auth, Layout & Navigation, Database Strategy, Project Structure

---

## Admin Auth

| Option | Description | Selected |
|--------|-------------|----------|
| Email & password | Simple credentials login, one admin account | ✓ |
| Magic link | Passwordless login via email link | |
| You decide | Agent picks best approach | |

**User's choice:** Email & password
**Notes:** Simple and straightforward for a first project with a single admin user

| Option | Description | Selected |
|--------|-------------|----------|
| Single admin | One salon owner account | ✓ |
| Multiple admins | Support for multiple admin accounts | |
| You decide | Agent picks | |

**User's choice:** You decide → Agent chose single admin
**Notes:** Matches home-based salon reality — one owner

| Option | Description | Selected |
|--------|-------------|----------|
| Persistent session (30 days) | Stay logged in for 30 days | ✓ |
| Short session | Expire after a few hours | |
| You decide | Agent picks | |

**User's choice:** Persistent session (30 days)
**Notes:** Single user, low security risk, less friction

| Option | Description | Selected |
|--------|-------------|----------|
| Redirect to dashboard | Straight to dashboard overview | ✓ |
| Redirect to calendar | Go straight to today's calendar | |
| You decide | Agent picks | |

**User's choice:** Redirect to dashboard
**Notes:** Dashboard is the command center — see everything at a glance

---

## Layout & Navigation

| Option | Description | Selected |
|--------|-------------|----------|
| Sidebar navigation | Fixed sidebar on left with icon + text links | ✓ |
| Top navigation | Horizontal nav bar at top | |
| You decide | Agent picks | |

**User's choice:** Sidebar navigation
**Notes:** Classic admin pattern, scales well as sections grow

| Option | Description | Selected |
|--------|-------------|----------|
| Always visible (desktop), collapsible (mobile) | Full sidebar on desktop, hamburger on mobile | ✓ |
| Always collapsible | Can collapse to icon-only on any screen | |
| You decide | Agent picks | |

**User's choice:** Always visible on desktop, collapsible on mobile
**Notes:** Practical and responsive

| Option | Description | Selected |
|--------|-------------|----------|
| Completely separate layouts | Client gets branded layout, admin gets sidebar | ✓ |
| Shared header, different body | Same top nav, different content areas | |
| You decide | Agent picks | |

**User's choice:** Completely separate layouts
**Notes:** Client pages should feel like a salon website, not a management app

| Option | Description | Selected |
|--------|-------------|----------|
| Book Now hero | Big CTA front and center, services/gallery below | ✓ |
| Gallery showcase hero | Before/after photos as hero, secondary Book Now | |
| You decide | Agent picks | |

**User's choice:** Book Now hero
**Notes:** The whole point is getting clients to book — make it the first thing they see

---

## Database Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Full schema upfront | All core tables in initial migration | ✓ |
| Incremental migrations | Only tables needed for current phase | |
| You decide | Agent picks | |

**User's choice:** Full schema upfront
**Notes:** We have the complete data model from research — set it up right from the start

| Option | Description | Selected |
|--------|-------------|----------|
| Realistic seed data | Sample services, specialist, business hours, bookings | ✓ |
| Minimal seed data | Just admin user and empty categories | |
| You decide | Agent picks | |

**User's choice:** Realistic seed data
**Notes:** Makes development feel real, lets you see how things look with actual content

| Option | Description | Selected |
|--------|-------------|----------|
| Singleton with globalThis | Standard Next.js pattern, prevents connection exhaustion | ✓ |
| Singleton per request | New client per request | |
| You decide | Agent picks | |

**User's choice:** Singleton with globalThis
**Notes:** Standard pattern, prevents the most common Next.js + Prisma gotcha

---

## Project Structure

| Option | Description | Selected |
|--------|-------------|----------|
| Route groups `(admin)/` and `(client)/` | Separate layouts, no URL prefix for client pages | ✓ |
| `/admin/` prefix | All admin routes under /admin/ | |
| You decide | Agent picks | |

**User's choice:** Route groups
**Notes:** Clean separation without URL pollution

| Option | Description | Selected |
|--------|-------------|----------|
| Feature-based with shared layer | `components/ui/`, `components/shared/`, `actions/`, `lib/`, `types/` | ✓ |
| Flat structure | All components in `components/`, all actions in `actions/` | |
| You decide | Agent picks | |

**User's choice:** Feature-based with shared layer
**Notes:** Organized enough to scale, simple enough for a first project

| Option | Description | Selected |
|--------|-------------|----------|
| Standard location | `prisma/schema.prisma` at root, `lib/prisma.ts` for client | ✓ |
| `src/` directory | Everything in `src/` including Prisma | |
| You decide | Agent picks | |

**User's choice:** Standard location
**Notes:** Follow conventions, especially for a first project

---

## the agent's Discretion

- Multiple admin accounts → chose single admin (matches home-based salon reality)
- Admin session duration → chose persistent 30-day sessions (single user, low risk)
- Post-login redirect → chose dashboard (command center pattern)

## Deferred Ideas

None — discussion stayed within phase scope