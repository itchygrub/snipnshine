---
phase: 1
slug: foundation-admin-auth
status: approved
shadcn_initialized: false
preset: new-york
created: 2026-05-27
---

# Phase 1 — UI Design Contract

> Visual and interaction contract for the Foundation & Admin Auth phase. Defines the design system, layouts, and component patterns that all subsequent phases inherit.

---

## Design System

| Property | Value |
|----------|-------|
| Tool | shadcn/ui |
| Preset | New York |
| Component library | Radix UI (via shadcn/ui) |
| Icon library | Lucide React |
| Font | Inter (via Google Fonts / next/font) |

**Rationale:** shadcn/ui with the New York preset provides a professional, clean aesthetic appropriate for a salon management tool. Inter is a highly readable sans-serif that works well at both display and body sizes. Lucide React provides consistent, tree-shakeable icons that pair well with shadcn/ui.

---

## Spacing Scale

Declared values (must be multiples of 4):

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Icon gaps, inline padding, tight spacing |
| sm | 8px | Compact element spacing, form field gaps |
| md | 16px | Default element spacing, card padding |
| lg | 24px | Section padding, card gaps |
| xl | 32px | Layout gaps, sidebar padding |
| 2xl | 48px | Major section breaks, page sections |
| 3xl | 64px | Page-level spacing, hero padding |

Exceptions: none

---

## Typography

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Body | 14px | 400 (Regular) | 1.5 (21px) |
| Label | 12px | 500 (Medium) | 1.5 (18px) |
| Heading | 24px | 600 (Semi-bold) | 1.3 (31px) |
| Display | 36px | 700 (Bold) | 1.2 (43px) |

**Admin sidebar nav items:** 14px, weight 500, line-height 1.0
**Admin page titles:** 24px, weight 600 (Heading)
**Client hero heading:** 36px, weight 700 (Display)
**Client section headings:** 24px, weight 600 (Heading)

---

## Color

### Admin Palette

| Role | Value | Usage |
|------|-------|-------|
| Dominant (60%) | #FFFFFF | Page backgrounds, content areas |
| Secondary (30%) | #F8FAFC (slate-50) | Sidebar background, card backgrounds, hover states |
| Accent (10%) | #7C3AED (violet-600) | Primary buttons, active nav items, links, selected states |
| Destructive | #DC2626 (red-600) | Delete actions, error states, cancel confirmations only |

Accent reserved for: primary CTA buttons, active sidebar items, selected booking states, link text, focus rings

### Client Palette

| Role | Value | Usage |
|------|-------|-------|
| Dominant (60%) | #FFFFFF | Page backgrounds |
| Secondary (30%) | #F5F3FF (violet-50) | Section backgrounds, card backgrounds, subtle highlights |
| Accent (10%) | #7C3AED (violet-600) | Book Now CTA, primary buttons, links |
| Destructive | #DC2626 (red-600) | Cancel booking, error states only |

Accent reserved for: Book Now CTA, primary action buttons, links, focus rings

### Semantic Colors

| Role | Value | Usage |
|------|-------|-------|
| Success | #16A34A (green-600) | Confirmed bookings, completed status |
| Warning | #D97706 (amber-600) | Pending status, low stock alerts |
| Info | #2563EB (blue-600) | Informational notices, tips |
| Muted | #94A3B8 (slate-400) | Disabled states, placeholder text, secondary labels |

---

## Copywriting Contract

### Admin

| Element | Copy |
|---------|------|
| Primary CTA | "Book Appointment" (not "Create" or "Add New") |
| Empty state heading | "No bookings yet" |
| Empty state body | "When clients book appointments, they'll appear here. Share your booking page to get started." |
| Error state | "Something went wrong. Try refreshing the page, or contact support if the problem continues." |
| Destructive confirmation | "Cancel booking: This will cancel the appointment and notify the client." |
| Login heading | "Welcome back" |
| Login CTA | "Sign in" |
| Sidebar sections | Dashboard, Bookings, Calendar, Clients, Services, Specialists, Gallery, Reviews, Inventory, Promotions |

### Client

| Element | Copy |
|---------|------|
| Primary CTA | "Book Now" |
| Hero heading | "Book Your Appointment" |
| Hero subheading | "Professional hair care, conveniently scheduled online" |
| Empty state heading | "No services available yet" |
| Empty state body | "Check back soon — we're setting up our online booking." |
| Error state | "Something went wrong. Please try again or call us directly." |
| Booking confirmation | "You're booked! We'll send a confirmation to your email." |

---

## Layout Specifications

### Admin Layout

```
┌─────────────────────────────────────────────────────────────┐
│ ┌──────────┐ ┌────────────────────────────────────────────┐ │
│ │          │ │ Page Header                                │ │
│ │  Logo    │ │ Title + Description                        │ │
│ │          │ ├────────────────────────────────────────────┤ │
│ │ ──────── │ │                                            │ │
│ │ Dashboard│ │                                            │ │
│ │ Bookings │ │         Content Area                       │ │
│ │ Calendar │ │         (scrollable)                       │ │
│ │ Clients  │ │                                            │ │
│ │ Services │ │                                            │ │
│ │Specialist│ │                                            │ │
│ │ Gallery  │ │                                            │ │
│ │ Reviews  │ │                                            │ │
│ │Inventory │ │                                            │ │
│ │Promotions│ │                                            │ │
│ │          │ │                                            │ │
│ │ ──────── │ │                                            │ │
│ │ Settings │ │                                            │ │
│ │ Sign Out │ │                                            │ │
│ └──────────┘ └────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

- **Sidebar width:** 256px (desktop), collapsible to 64px icon-only on tablet
- **Sidebar background:** slate-50 (#F8FAFC)
- **Sidebar text:** slate-700, active item violet-600 with violet-50 background
- **Content max-width:** 1280px, centered
- **Content padding:** 24px (lg) all sides
- **Mobile:** Sidebar becomes hamburger menu overlay

### Client Layout

```
┌─────────────────────────────────────────────────────────────┐
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Logo          Home  Services  Gallery  Reviews  Book   │ │
│ └─────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │                                                         │ │
│ │              HERO SECTION                               │ │
│ │         "Book Your Appointment"                         │ │
│ │         [Book Now CTA Button]                           │ │
│ │                                                         │ │
│ ├─────────────────────────────────────────────────────────┤ │
│ │                                                         │ │
│ │              Services Preview                           │ │
│ │              (3-4 featured services)                    │ │
│ │                                                         │ │
│ ├─────────────────────────────────────────────────────────┤ │
│ │                                                         │ │
│ │              Gallery Preview                            │ │
│ │              (Before/after carousel)                    │ │
│ │                                                         │ │
│ ├─────────────────────────────────────────────────────────┤ │
│ │                                                         │ │
│ │              Reviews Preview                            │ │
│ │              (3 featured reviews)                        │ │
│ │                                                         │ │
│ ├─────────────────────────────────────────────────────────┤ │
│ │  Footer: Contact | Hours | © snipNshine                 │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

- **Top nav:** White background, sticky on scroll
- **Nav text:** slate-700, active/hover violet-600
- **Hero:** Full-width, violet gradient background (violet-600 to violet-800), white text
- **Hero CTA:** White button with violet-600 text, hover violet-50 background
- **Content max-width:** 1280px, centered
- **Section padding:** 64px (3xl) vertical, 24px (lg) horizontal
- **Mobile:** Hamburger menu, stacked sections

### Login Page

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                    ┌─────────────────┐                      │
│                    │   snipNshine     │                      │
│                    │   Logo/Wordmark  │                      │
│                    │                 │                      │
│                    │ "Welcome back"  │                      │
│                    │                 │                      │
│                    │ ┌─────────────┐ │                      │
│                    │ │ Email       │ │                      │
│                    │ └─────────────┘ │                      │
│                    │ ┌─────────────┐ │                      │
│                    │ │ Password    │ │                      │
│                    │ └─────────────┘ │                      │
│                    │                 │                      │
│                    │ [  Sign In   ]  │                      │
│                    │                 │                      │
│                    └─────────────────┘                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

- **Centered card:** max-width 400px, white background, rounded-xl, shadow-lg
- **Background:** Subtle violet gradient (violet-50 to white)
- **Card padding:** 32px (xl)
- **Input fields:** Full width, with labels above
- **Sign In button:** violet-600 background, white text, full width
- **No "Forgot password" or "Sign up" links** (single admin, no self-service)

---

## Component Patterns

### Phase 1 Components (to initialize with shadcn/ui)

| Component | Usage | shadcn/ui Block |
|-----------|-------|-----------------|
| Button | CTAs, form submits, nav actions | button |
| Input | Login form fields | input |
| Label | Form field labels | label |
| Card | Dashboard stat cards, content containers | card |
| Sheet | Mobile sidebar overlay | sheet |
| Avatar | Specialist photos, admin avatar | avatar |
| Badge | Booking status indicators | badge |
| Separator | Sidebar section dividers | separator |
| Dropdown | Admin user menu | dropdown-menu |

### Status Badge Colors

| Status | Background | Text | Border |
|--------|-----------|------|--------|
| Pending | amber-50 | amber-700 | amber-200 |
| Confirmed | green-50 | green-700 | green-200 |
| Completed | blue-50 | blue-700 | blue-200 |
| Cancelled | red-50 | red-700 | red-200 |
| No-show | slate-50 | slate-700 | slate-200 |

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn/ui official | button, input, label, card, sheet, avatar, badge, separator, dropdown-menu | not required |
| Third-party | none in Phase 1 | n/a |

---

## Responsive Breakpoints

| Breakpoint | Width | Layout |
|-----------|-------|--------|
| Mobile | < 768px | Sidebar hidden (hamburger), stacked content |
| Tablet | 768px - 1024px | Sidebar collapsed (icon-only), content full |
| Desktop | > 1024px | Sidebar expanded (256px), content full |

---

## Animation & Interaction

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Sidebar toggle | Slide in/out | 200ms | ease-out |
| Page transitions | Fade in | 150ms | ease-in |
| Button hover | Background color change | 100ms | ease |
| Card hover | Subtle shadow increase | 150ms | ease |
| Modal/Sheet | Slide from left (sidebar) or bottom (mobile) | 250ms | ease-out |
| Loading states | Skeleton pulse | 1.5s | ease-in-out, infinite |

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS
- [ ] Dimension 2 Visuals: PASS
- [ ] Dimension 3 Color: PASS
- [ ] Dimension 4 Typography: PASS
- [ ] Dimension 5 Spacing: PASS
- [ ] Dimension 6 Registry Safety: PASS

**Approval:** approved 2026-05-27