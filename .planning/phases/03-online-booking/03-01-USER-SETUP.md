---
phase: 03-online-booking
plan: 01
type: user-setup
status: incomplete
---

# Phase 03-01: Online Booking Data Layer - User Setup

**Status:** Incomplete - requires manual configuration

## Overview

Plan 03-01 delivered the booking data layer (validation schemas, availability algorithm, email utilities, booking server actions, Zustand store). Before the booking flow can send confirmation emails, you need to configure the Resend integration.

---

## Required Setup Tasks

### 1. Add RESEND_API_KEY to .env

**What:** Get your Resend API key and add it to the `.env` file.

**Steps:**
1. Go to [resend.com](https://resend.com) and sign up (free tier allows 100 emails/day)
2. Navigate to **API Keys** in your Resend dashboard
3. Create a new API key
4. Add to your `.env` file:
   ```
   RESEND_API_KEY="re_xxxxxxxxxxxx"
   ```

**Verification:**
```bash
# Test that your API key works by sending a test email via the email utility
```

---

### 2. Configure EMAIL_FROM address

**What:** Set the sender email address for booking confirmation emails.

**Options:**
- **Development:** Use `onboarding@resend.dev` (pre-verified, emails will send immediately)
- **Production:** After verifying your domain `snipnshine.hair`, use `SnipNshine <noreply@snipnshine.hair>`

**Steps:**
1. For development, add to `.env`:
   ```
   EMAIL_FROM="onboarding@resend.dev"
   ```

2. For production (after domain verification):
   ```
   EMAIL_FROM="SnipNshine <noreply@snipnshine.hair>"
   ```

**Note:** Resend requires domain verification before using custom from addresses. Until then, emails will only send from `onboarding@resend.dev`.

---

### 3. Set NEXT_PUBLIC_BASE_URL

**What:** Set the public URL used for generating booking confirmation links.

**Development:**
```
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
```

**Production (after deployment):**
```
NEXT_PUBLIC_BASE_URL="https://snipnshine.hair"
```

**Important:** This must be the public-facing URL, not `localhost`, for email links to work correctly in production.

---

### 4. Database Schema (Already Applied)

The Prisma migration for `confirmationToken` has been applied via `prisma db push --force-reset`. No action needed unless you want to create formal migration files:

```bash
npx prisma migrate dev --name add-confirmation-token
```

---

## Verification Commands

```bash
# Verify build still works
npm run build

# Verify Prisma client is up to date
npx prisma generate

# Verify database schema includes confirmationToken
npx prisma db execute --stdin <<< "SELECT column_name FROM information_schema.columns WHERE table_name = 'Booking' AND column_name = 'confirmationToken';"
```

---

## Troubleshooting

### Emails not sending?
- Check `RESEND_API_KEY` is correctly set in `.env`
- Check Resend dashboard for any rejected emails
- Verify `EMAIL_FROM` is a valid sender (use `onboarding@resend.dev` for testing)

### Build fails?
- Run `npx prisma generate` to update Prisma client types
- Check that `resend` is in `package.json` dependencies

---

## Next Steps

Once this setup is complete, Plan 03-02 (booking wizard UI) can be executed to create the client-facing booking flow.

---
*User setup created: 2026-05-30*
*Status: Awaiting RESEND_API_KEY configuration*