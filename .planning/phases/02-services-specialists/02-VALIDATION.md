---
phase: 2
slug: services-specialists
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-05-28
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest |
| **Config file** | vitest.config.ts (to be created if not from Phase 1) |
| **Quick run command** | `npx vitest run --passWithNoTests` |
| **Full suite command** | `npx vitest run` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run --passWithNoTests`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 02-01-01 | 01 | 1 | SERV-01 | T-2-01 | Auth guard on category CRUD; Zod strips unknown fields | unit | `npx vitest run tests/actions/services` | ❌ W0 | ⬜ pending |
| 02-01-02 | 01 | 1 | SERV-02 | T-2-01 | Auth guard on service CRUD; Zod validates price format | unit | `npx vitest run tests/actions/services` | ❌ W0 | ⬜ pending |
| 02-01-03 | 01 | 1 | SERV-03 | T-2-02 | Junction table sync in $transaction; no partial updates | unit | `npx vitest run tests/actions/specialists` | ❌ W0 | ⬜ pending |
| 02-02-01 | 02 | 2 | SPEC-01 | T-2-03 | Soft deactivate specialist (not hard delete); auth guard | unit | `npx vitest run tests/actions/specialists` | ❌ W0 | ⬜ pending |
| 02-02-02 | 02 | 2 | SPEC-02 | — | WorkingHours JSON matches Zod schema; at least 1 day open | unit | `npx vitest run tests/lib/validations/specialists` | ❌ W0 | ⬜ pending |
| 02-02-03 | 02 | 2 | SPEC-03 | T-2-02 | Same as SERV-03 — junction table transaction | unit | `npx vitest run tests/actions/specialists` | ❌ W0 | ⬜ pending |
| 02-03-01 | 03 | 2 | SERV-04 | — | Public catalog fetches active services by category | integration | `npx vitest run tests/components/service-catalog` | ❌ W0 | ⬜ pending |
| 02-03-02 | 03 | 2 | SPEC-04 | — | Public specialist cards show services offered | integration | `npx vitest run tests/components/specialist-section` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `vitest.config.ts` — Vitest configuration with Next.js + TypeScript support (if not created in Phase 1)
- [ ] `tests/actions/services.test.ts` — stubs for SERV-01, SERV-02
- [ ] `tests/actions/specialists.test.ts` — stubs for SPEC-01, SPEC-02, SPEC-03
- [ ] `tests/lib/validations/services.test.ts` — Zod schema validation tests
- [ ] `tests/lib/validations/specialists.test.ts` — Zod schema validation tests
- [ ] Test infrastructure: mocked Prisma client, auth session mock

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Admin slide-over form opens/closes correctly | SERV-01, SERV-02, SPEC-01 | Sheet animation and focus trap require visual verification | Login as admin → click "Add Service" → verify Sheet slides in from right → press Escape → verify Sheet closes |
| Working hours grid renders with toggles | SPEC-02 | Switch toggle + time picker interaction requires browser | Login as admin → edit specialist → verify 7-day grid with Switch toggles → toggle a day closed → verify time pickers hide |
| Public service catalog tabs switch correctly | SERV-04 | Tab switching animation and content rendering | Visit /services → click each category tab → verify service cards update |
| Specialist cards display below catalog | SPEC-04 | Layout and responsive behavior | Visit /services → scroll below catalog → verify "Meet Our Specialists" section with cards |
| Category delete blocked when services exist | SERV-01 | Error toast/message requires visual check | Login as admin → try deleting category with services → verify error message appears |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
