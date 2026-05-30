---
phase: 1
slug: foundation-admin-auth
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-05-27
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | vitest.config.ts (Wave 0 installs) |
| **Quick run command** | `npx vitest run --reporter=verbose` |
| **Full suite command** | `npx vitest run` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run --reporter=verbose`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 01-01-01 | 02 | 2 | DASH-03 | — | Sidebar renders all nav items with correct links | unit | `npx vitest run tests/components/sidebar-nav.test.tsx` | ❌ W0 | ⬜ pending |
| 01-01-02 | 02 | 2 | DASH-03 | — | Sidebar highlights active route | unit | `npx vitest run tests/components/sidebar-nav.test.tsx` | ❌ W0 | ⬜ pending |
| 01-01-03 | 02 | 2 | CAL-02 | — | Business hours are stored and retrievable | unit | `npx vitest run tests/lib/business-hours.test.ts` | ❌ W0 | ⬜ pending |
| 01-02-01 | 02 | 2 | D-01 | T-1-01 | Admin can log in with valid credentials | integration | `npx vitest run tests/auth/login.test.ts` | ❌ W0 | ⬜ pending |
| 01-02-02 | 02 | 2 | D-01 | T-1-01 | Invalid credentials are rejected | integration | `npx vitest run tests/auth/login.test.ts` | ❌ W0 | ⬜ pending |
| 01-02-03 | 02 | 2 | D-03 | T-1-02 | Session persists for 30 days | integration | `npx vitest run tests/auth/session.test.ts` | ❌ W0 | ⬜ pending |
| 01-02-04 | 02 | 2 | D-04 | — | Redirect to dashboard after login | integration | `npx vitest run tests/auth/login.test.ts` | ❌ W0 | ⬜ pending |
| 01-03-01 | 02 | 2 | D-08 | — | All core tables exist in Prisma schema | unit | `npx vitest run tests/schema.test.ts` | ❌ W0 | ⬜ pending |
| 01-03-02 | 02 | 2 | D-10 | T-1-03 | Prisma singleton prevents multiple instances in dev | unit | `npx vitest run tests/lib/prisma.test.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `vitest.config.ts` — test framework configuration
- [ ] `tests/components/sidebar-nav.test.tsx` — stubs for DASH-03
- [ ] `tests/lib/business-hours.test.ts` — stubs for CAL-02
- [ ] `tests/auth/login.test.ts` — stubs for D-01, D-04
- [ ] `tests/auth/session.test.ts` — stubs for D-03
- [ ] `tests/schema.test.ts` — stubs for D-08
- [ ] `tests/lib/prisma.test.ts` — stubs for D-10
- [ ] Framework install: `npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Admin login flow end-to-end | D-01 | Requires running server + browser session | 1. Start dev server 2. Navigate to /login 3. Enter admin@snipnshine.hair / admin123 4. Verify redirect to /dashboard |
| Mobile sidebar toggle | D-05 | Responsive behavior requires viewport resize | 1. Open admin page on mobile viewport 2. Click hamburger icon 3. Verify sidebar slides in/out |
| Vercel deployment | Success Criteria 5 | Deployment is external service | 1. Push to GitHub 2. Verify Vercel auto-deploys 3. Verify Neon DB connection works in production |
| Client homepage renders | D-07 | Visual layout verification | 1. Navigate to / 2. Verify Book Now hero section 3. Verify services/gallery sections below fold |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
