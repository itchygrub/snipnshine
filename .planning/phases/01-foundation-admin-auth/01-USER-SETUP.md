# Phase 1: User Setup Required

**Generated:** 2026-05-28
**Phase:** 01-foundation-admin-auth
**Status:** Incomplete

Complete these items for the database and authentication to function. The agent automated everything possible; these items require human access to external dashboards/accounts.

## Environment Variables

| Status | Variable | Source | Add to |
|--------|----------|--------|--------|
| [x] | `DATABASE_URL` | Neon Console → Dashboard → Connection Details → Pooled connection string | `.env` |
| [x] | `DIRECT_URL` | Neon Console → Dashboard → Connection Details → Direct connection string | `.env` |
| [x] | `AUTH_SECRET` | Generated with `openssl rand -base64 32` | `.env` |

> **Note:** These are already configured in `.env`. If setting up on a new machine, follow the steps below.

## Account Setup

- [ ] **Create Neon project** (if needed)
  - URL: https://neon.com → Sign up → Create Project
  - Skip if: Already have Neon project with DATABASE_URL and DIRECT_URL

## Dashboard Configuration

- [ ] **Copy connection strings from Neon**
  - Location: Neon Console → Dashboard → Connection Details
  - Copy Pooled connection string → set as `DATABASE_URL` in `.env`
  - Copy Direct connection string → set as `DIRECT_URL` in `.env`
  - Notes: Pooled connection (`-pooler` hostname) is for runtime queries; direct connection is for Prisma CLI (migrations, db push)

- [ ] **Generate AUTH_SECRET**
  - Run: `openssl rand -base64 32`
  - Copy output → set as `AUTH_SECRET` in `.env`

## Verification

After completing setup:

```bash
# Check env vars are set
grep -E "DATABASE_URL|DIRECT_URL|AUTH_SECRET" .env

# Verify Prisma can connect and schema is valid
npx prisma validate
npx prisma db push

# Verify seed data exists
npx prisma db seed

# Build the app
npm run build
```

Expected: Prisma validate succeeds, db push reports "in sync", seed creates data, build succeeds.

---

**Once all items complete:** Mark status as "Complete" at top of file.
