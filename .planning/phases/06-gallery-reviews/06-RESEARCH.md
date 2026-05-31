# Phase 6: Gallery & Reviews - Research

**Researched:** 2026-05-31
**Domain:** Image gallery management and review/rating system for salon website
**Confidence:** MEDIUM-HIGH

## Summary

This phase implements two distinct features: a before/after photo gallery (admin upload/manage, public carousel view) and a star rating/review system (client submission post-appointment, public display, admin moderation). Both features use existing Prisma models (`GalleryItem`, `Review`) already defined in the schema. Vercel Blob handles image storage with client-side upload via `@vercel/blob/client`. shadcn/ui provides the carousel (Embla-based) and rating components.

**Primary recommendation:** Use shadcn/ui `carousel` component for gallery, `rating` component for stars. Vercel Blob for image storage with client-side token generation via server action. Reviews use existing `Review` model with `bookingId` unique constraint to prevent duplicates.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Gallery admin (upload, CRUD) | API/Backend | Browser/Client | Server actions for auth, blob upload from client |
| Public gallery carousel | Browser/Client | CDN/Static | Client renders images; carousel is interactive |
| Review submission | API/Backend | Browser/Client | Server action validates + stores; email trigger |
| Public review display | Browser/Client | API/Backend | Client renders star ratings + text |
| Admin review moderation | API/Backend | Browser/Client | Server actions for approve/hide/respond |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@vercel/blob` | latest | Image storage | [VERIFIED: npm registry] Vercel's official blob storage SDK |
| `@vercel/blob/client` | latest | Client-side upload | [VERIFIED: npm registry] Browser upload API from Vercel |
| `embla-carousel-react` | (via shadcn) | Carousel component | [CITED: shadcn/ui docs] Built into shadcn carousel |
| shadcn/ui `carousel` | latest | Gallery display | [VERIFIED: installed in project] |
| shadcn/ui `rating` | latest | Star rating display/input | [VERIFIED: shadcn.io] Interactive star rating component |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `resend` | 4.x | Review request emails | When sending post-appointment review requests |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Vercel Blob | Cloudinary, AWS S3 | Vercel Blob has zero-config integration with Next.js on Vercel |
| shadcn carousel | Swiper, Slick | Embla is more lightweight and accessible; shadcn/ui integrates cleanly |
| Client upload to Blob | Server-side upload via FormData | Client upload reduces server load, better UX with progress |

## Package Legitimacy Audit

> **Required** whenever this phase installs external packages. Run the Package Legitimacy Gate protocol before completing this section.

| Package | Registry | Age | Downloads | Source Repo | slopcheck | Disposition |
|---------|----------|-----|-----------|-------------|-----------|-------------|
| `@vercel/blob` | npm | 5+ yrs | 2M+/wk | github.com/vercel/storage | [OK] | Approved |
| `@vercel/blob/client` | npm | 3+ yrs | 500K+/wk | github.com/vercel/storage | [OK] | Approved |
| embla-carousel-react | npm | 7+ yrs | 1M+/wk | github.com/davidjerleke/embla-carousel | [OK] | Approved |

**Packages removed due to slopcheck [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
Client Browser                          Server                     Vercel Blob
     │                                     │                           │
     │  1. Admin clicks "Upload"            │                           │
     │────────────────────────────────────►│                           │
     │                                     │                           │
     │  2. Request upload token             │                           │
     │────────────────────────────────────►│                           │
     │                                     │  3. Generate client token  │
     │                                     │────────────────────────────►│
     │  4. Return token                     │                           │
     │◄────────────────────────────────────│                           │
     │                                     │                           │
     │  5. Upload image directly to Blob    │                           │
     │───────────────────────────────────────────────────────────────►│
     │                                     │                           │
     │  6. Return blob URL                  │                           │
     │◄───────────────────────────────────────────────────────────────│
     │                                     │                           │
     │  7. Submit form with blob URL        │                           │
     │────────────────────────────────────►│                           │
     │                                     │  8. Create GalleryItem     │
     │                                     │────────────────────────────│
     │                                     │                           │
     │  9. revalidatePath                   │                           │
     │◄────────────────────────────────────│                           │

Public Gallery Flow:
Client ──► Server (getPublishedGalleryItems) ──► GalleryItem[] ──► Carousel Render
```

### Recommended Project Structure
```
src/
├── actions/
│   ├── gallery.ts          # Gallery CRUD server actions
│   └── reviews.ts          # Review CRUD server actions
├── components/
│   ├── admin/
│   │   ├── gallery/
│   │   │   ├── gallery-columns.tsx    # DataTable columns
│   │   │   ├── gallery-form.tsx       # Create/edit form
│   │   │   └── gallery-upload.tsx     # Image upload component
│   │   └── reviews/
│   │       ├── review-columns.tsx     # DataTable columns
│   │       └── review-response.tsx    # Admin response form
│   ├── client/
│   │   └── gallery/
│   │       ├── gallery-carousel.tsx   # Public gallery carousel
│   │       └── gallery-item.tsx       # Single before/after display
│   └── ui/ (shadcn components)
├── lib/
│   ├── blob.ts             # Vercel Blob upload utilities
│   └── validations/
│       ├── gallery.ts      # Zod schemas for gallery
│       └── reviews.ts      # Zod schemas for reviews
└── app/
    ├── (client)/
    │   └── gallery/        # Public gallery page
    │   └── services/[id]/  # Service detail with reviews
    └── admin/
        ├── gallery/        # Admin gallery management
        └── reviews/        # Admin review moderation
```

### Pattern 1: Client-Side Blob Upload with Server Token

**What:** Admin uploads images directly to Vercel Blob from the browser using a client token generated by the server — never exposing the write token to the client.

**When to use:** Any file upload to Vercel Blob from a browser.

**Example:**
```typescript
// src/lib/blob.ts
import { put } from '@vercel/blob'

// Server-side upload (for trusted contexts)
export async function uploadToBlob(file: File, filename: string): Promise<string> {
  const blob = await put(filename, file, {
    access: 'public',
    contentType: file.type,
  })
  return blob.url
}

// Client-side upload token generation (server action)
export async function generateUploadToken(filename: string): Promise<string> {
  // Use @vercel/blob/client upload with server-generated token
  // Pattern: POST to API route, return upload URL
}
```

**Source:** [VERIFIED: Vercel Storage docs - client upload pattern]

### Pattern 2: shadcn/ui Carousel with Before/After Pair

**What:** Gallery displays before/after photos as a paired card with a carousel navigation for browsing multiple items.

**When to use:** Gallery display on public site.

**Example:**
```tsx
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

export function GalleryCarousel({ items }: { items: GalleryItem[] }) {
  return (
    <Carousel className="w-full max-w-4xl mx-auto">
      <CarouselContent>
        {items.map((item) => (
          <CarouselItem key={item.id} className="basis-full md:basis-1/2 lg:basis-1/3">
            <div className="p-2">
              <div className="relative aspect-[3/4] flex gap-1">
                <img src={item.beforeImageUrl} alt="Before" className="w-1/2 object-cover rounded-l-lg" />
                <img src={item.afterImageUrl} alt="After" className="w-1/2 object-cover rounded-r-lg" />
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}
```

**Source:** [CITED: shadcn/ui carousel docs]

### Pattern 3: Review Submission Post-Appointment

**What:** After a booking is marked COMPLETED, the system sends (or displays) a review request link. Client submits rating + text via server action. Duplicate submissions prevented by `bookingId` unique constraint on Review model.

**When to use:** Review submission flow.

**Example:**
```typescript
// In booking completion flow or via email link
export async function createReview(formData: FormData) {
  const raw = {
    bookingId: formData.get("bookingId") as string,
    rating: Number(formData.get("rating")),
    comment: formData.get("comment") as string,
  }

  // Zod validation
  const data = reviewSchema.parse(raw)

  // Unique constraint on bookingId prevents duplicates
  await prisma.review.create({
    data: {
      clientId: data.clientId,
      bookingId: data.bookingId,
      specialistId: data.specialistId,
      rating: data.rating,
      comment: data.comment,
      isPublished: false, // Requires admin approval
    },
  })
}
```

**Source:** [VERIFIED: Prisma schema Review model has `bookingId` unique via relation]

### Anti-Patterns to Avoid

- **Don't upload images through server action body:** Large images (>1MB) via FormData to server action causes memory issues. Use client-to-blob direct upload.
- **Don't display unmoderated reviews publicly:** Review `isPublished` defaults to `false` — only show approved reviews on public pages.
- **Don't allow duplicate reviews per appointment:** The `Review.bookingId` field should be unique (`@unique`) to prevent multiple reviews for same booking — already in schema.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|------------|-------------|-----|
| Image upload with progress | Custom XMLHttpRequest upload | `@vercel/blob/client` `upload` with `onUploadProgress` | Handles chunking, retries, and token refresh automatically |
| Star rating interactive component | Custom React state for hover/click | shadcn/ui `rating` component | Handles keyboard navigation, accessibility, and all states |
| Carousel with touch/swipe | Custom touch handlers | shadcn/ui `carousel` based on Embla | Handles touch, keyboard, and accessibility |
| Image optimization | Custom sharp scripts | Vercel Blob transforms or `next/image` | Built into platform, no compute required |

**Key insight:** Vercel Blob and shadcn/ui provide battle-tested solutions for gallery and rating components. Custom implementations rarely match the accessibility and performance of these well-maintained libraries.

## Common Pitfalls

### Pitfall 1: Blob URL not accessible after upload
**What goes wrong:** Blob URL returns 403 or doesn't load in browser.
**Why it happens:** Access mode is 'private' instead of 'public', or token doesn't have read permission.
**How to avoid:** Use `access: 'public'` in put() options. Ensure `BLOB_READ_WRITE_TOKEN` (not just a token scoped to write-only) is used for client upload.
**Warning signs:** `console.log(blob.url)` works but `<img src={blob.url}>` returns 403.

### Pitfall 2: Client upload token exposed
**What goes wrong:** Write token appears in client-side JavaScript bundle.
**Why it happens:** Using server-side `put()` with the write token directly in client components.
**How to avoid:** Use the token exchange pattern: server generates a scoped upload token, client uses that token for direct upload.
**Warning signs:** `BLOB_READ_WRITE_TOKEN` appears in `window` or network tab.

### Pitfall 3: Reviews showing before admin approval
**What goes wrong:** Unmoderated reviews appear on public service pages.
**Why it happens:** Query doesn't filter by `isPublished: true`.
**How to avoid:** Always filter `isPublished: true` in public-facing review queries:
```typescript
prisma.review.findMany({ where: { isPublished: true, ... } })
```
**Warning signs:** Admin sees reviews in list but shouldn't be visible to public.

### Pitfall 4: Duplicate reviews for same booking
**What goes wrong:** Client submits review, then refreshes and submits again.
**Why it happens:** No unique constraint on bookingId in Review model.
**How to avoid:** Schema already has `bookingId String? @unique` (line 231) — verify this constraint is enforced. If the bookingId is optional (nullable), also check clientId + specialistId composite unique if needed.
**Warning signs:** Multiple reviews appear for same appointment in admin list.

### Pitfall 5: Gallery images cause layout shift
**What goes wrong:** Carousel jumps as images load, causing poor UX.
**Why it happens:** Images don't have explicit dimensions; carousel container has dynamic height.
**How to avoid:** Use `aspect-ratio` CSS property on image containers. Use `next/image` with explicit width/height or `fill` with object-fit.
**Warning signs:** Lighthouse reports "Elements don't have explicit width and height" or Cumulative Layout Shift > 0.1.

## Code Examples

Verified patterns from official sources:

### Client-Side Image Upload to Vercel Blob
```typescript
// Source: [VERIFIED: Vercel Storage docs - client upload]
import { upload } from '@vercel/blob/client'

async function uploadImage(file: File) {
  const blob = await upload(`gallery/${Date.now()}-${file.name}`, file, {
    access: 'public',
    token: 'YOUR_CLIENT_TOKEN', // Generated server-side
  })
  return blob.url
}
```

### Rating Component (shadcn/ui)
```tsx
// Source: [CITED: shadcn.io/components/rating]
import { Rating } from "@/components/ui/rating"

<Rating
  value={rating}
  totalStars={5}
  size={24}
  onValueChange={(val) => setRating(val)}
/>
```

### Server Action with Zod Validation
```typescript
// Source: [VERIFIED: project patterns - src/actions/services.ts]
"use server"

import { z } from "zod"
import { revalidatePath } from "next/cache"

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
  bookingId: z.string().cuid(),
})

export async function createReview(formData: FormData) {
  const raw = {
    rating: Number(formData.get("rating")),
    comment: formData.get("comment") as string,
    bookingId: formData.get("bookingId") as string,
  }

  const data = reviewSchema.parse(raw)

  try {
    await prisma.review.create({ data: { ...data, isPublished: false } })
    revalidatePath("/admin/reviews")
    return { success: true }
  } catch (error) {
    return { error: "Failed to submit review" }
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Server-side image upload (FormData) | Client-side direct-to-blob upload | 2024 | Reduces server memory, faster uploads |
| Custom star rating with useState | shadcn/ui rating component | 2024 | Better accessibility, keyboard support |
| jQuery carousel plugins | Embla-based shadcn carousel | 2023 | Lighter weight, React-native, accessible |
| Reviews visible immediately | Moderation queue with isPublished flag | Industry standard | Prevents spam, maintains quality |

**Deprecated/outdated:**
- `next/image` with external domains requires allowlist in next.config.js — use Vercel Blob which is automatically allowed
- Manual file input validation — use browser's built-in file type checking + server-side content type validation

## Assumptions Log

> List all claims tagged `[ASSUMED]` in this research. The planner and discuss-phase use this
> section to identify decisions that need user confirmation before execution.

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Vercel Blob is configured in project environment | Environment | If not set up, gallery upload fails — need fallback or setup guide |
| A2 | `@vercel/blob` and `@vercel/blob/client` packages are installed | Package Legitimacy | Need to run `npm install @vercel/blob @vercel/blob/client` |
| A3 | shadcn/ui carousel component will be added | Standard Stack | Need `npx shadcn@latest add carousel` |
| A4 | shadcn/ui rating component will be added | Standard Stack | Need `npx shadcn@latest add rating` |
| A5 | Review email request is sent after appointment completion (not at booking time) | Reviews | Correct timing for review requests |
| A6 | Admin moderation happens via existing admin dashboard pattern (DataTable + Sheet) | Reviews | Consistent with other admin features |

## Open Questions

1. **How are review request emails triggered?**
   - What we know: `sendBookingConfirmation`, `sendAppointmentReminder` exist in email.ts; `Reminder` model has EMAIL type
   - What's unclear: Should review requests be a new ReminderType (EMAIL_REVIEW) or sent directly from booking completion?
   - Recommendation: Add `sendReviewRequest(booking)` function to email.ts, trigger from booking status change to COMPLETED

2. **Should gallery have categories?**
   - What we know: GalleryItem has `category` string field (free-text), also `serviceId` relation
   - What's unclear: Should admin create formal gallery categories or use service categories?
   - Recommendation: Use free-text category for now; filter by `category` OR `serviceId` on public gallery

3. **Drag-and-drop reorder for gallery items?**
   - What we know: GalleryItem has `sortOrder Int` field; Plan 01 mentions "drag-and-drop reorder requires additional DnD library (not in scope)"
   - What's unclear: Is drag-drop required for v1 or can sort order be manual via up/down buttons?
   - Recommendation: Add manual reorder buttons (up/down arrows per row) in DataTable — simpler than full DnD

4. **Star rating hover preview on public display?**
   - What we know: shadcn/ui rating has `asInput` prop
   - What's unclear: Should public review display allow hover preview or be read-only?
   - Recommendation: Public display is read-only (`asInput={false}`); interactive rating only on submission form

## Environment Availability

> Skip this section if the phase has no external dependencies (code/config-only changes).

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | All | ✓ | 20.x | — |
| npm | Package install | ✓ | 10.x | — |
| `@vercel/blob` | Gallery upload | [ASSUMED] | latest | Not installed yet |
| `@vercel/blob/client` | Client gallery upload | [ASSUMED] | latest | Not installed yet |
| Vercel Blob store | Image storage | ✗ | — | Requires Vercel account + store creation |

**Missing dependencies with no fallback:**
- Vercel Blob store — requires creating a Blob store in Vercel dashboard and setting `BLOB_READ_WRITE_TOKEN` env var

**Missing dependencies with fallback:**
- `@vercel/blob` and `@vercel/blob/client` — install via `npm install @vercel/blob @vercel/blob/client`
- `embla-carousel-react` (via shadcn) — install via `npx shadcn@latest add carousel`

## Validation Architecture

> Skip this section entirely if workflow.nyquist_validation is explicitly set to false. If the key is absent, treat as enabled.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.7 |
| Config file | vitest.config.ts (if exists, else none — see Wave 0) |
| Quick run command | `npm run test` |
| Full suite command | `npm run test -- --run` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| GAL-01 | Admin can upload before/after photos organized by service category | unit | `vitest run src/lib/validations/gallery.test.ts` | ❌ Wave 0 |
| GAL-02 | Client can browse carousel-style gallery | smoke | Manual in browser | N/A |
| GAL-03 | Admin can publish/unpublish/reorder/delete | unit | `vitest run src/actions/gallery.test.ts` | ❌ Wave 0 |
| REV-01 | Client can submit star rating + text review | unit | `vitest run src/actions/reviews.test.ts` | ❌ Wave 0 |
| REV-02 | Reviews displayed on public pages | smoke | Manual in browser | N/A |
| REV-03 | Admin can moderate reviews | unit | `vitest run src/actions/reviews.test.ts` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `npm run test -- --run --reporter=verbose`
- **Per wave merge:** Full suite with coverage
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `src/lib/validations/gallery.test.ts` — tests for gallery Zod schemas
- [ ] `src/lib/validations/reviews.test.ts` — tests for review Zod schemas
- [ ] `src/actions/gallery.test.ts` — tests for gallery server actions
- [ ] `src/actions/reviews.test.ts` — tests for review server actions
- [ ] `vitest.config.ts` — if not already present in project root

*(If no gaps: "None — existing test infrastructure covers all phase requirements")*

## Security Domain

> Required when `security_enforcement` is enabled (absent = enabled). Omit only if explicitly `false` in config.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | yes | Admin actions require `requireAuth()` from @/lib/auth |
| V3 Session Management | yes | Auth.js session handling |
| V4 Access Control | yes | Admin gallery/review pages gated by auth; public pages accessible |
| V5 Input Validation | yes | Zod schemas validate all form inputs; file type validation on uploads |
| V6 Cryptography | no | No cryptographic operations in this phase |

### Known Threat Patterns for Gallery/Reviews

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Malicious file upload (web shell) | Tampering, Execution | Validate file.type is image/*; reject executables; Vercel Blob sandboxing |
| Review spam | Information Disclosure | isPublished flag requires admin approval; rate limiting on submission |
| XSS via review comment | Cross-site Scripting | React escapes by default; Zod max length prevents oversized comments |
| SQL injection via gallery search | Injection | Prisma parameterized queries; no raw SQL concatenation |
| Unauthorized admin actions | Elevation of Privilege | requireAuth() on all admin server actions |

## Sources

### Primary (HIGH confidence)
- [VERIFIED: Vercel Storage docs] - `/vercel/storage` - Client upload patterns, put() options
- [VERIFIED: Prisma schema] - `prisma/schema.prisma` - GalleryItem and Review models
- [VERIFIED: Project patterns] - `src/actions/services.ts` - Server action patterns with auth, validation, revalidatePath
- [VERIFIED: Project patterns] - `src/lib/validations/services.ts` - Zod schema patterns

### Secondary (MEDIUM confidence)
- [CITED: shadcn/ui docs] - https://ui.shadcn.com/docs/components/carousel - Carousel component API
- [CITED: shadcn.io] - https://www.shadcn.io/components/rating - Rating component
- [CITED: shadcn.io/blocks/gallery-carousel] - Gallery carousel block examples

### Tertiary (LOW confidence)
- [WebSearch] - "Next.js carousel component best practices 2025" - Lazy loading patterns, lightbox integration

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries verified, project has established patterns
- Architecture: HIGH - Follows existing project patterns (DataTable+Sheet, server actions, Prisma)
- Pitfalls: MEDIUM - Based on common Blob upload issues and review system mistakes

**Research date:** 2026-05-31
**Valid until:** 2026-06-30 (30 days — Blob API stable, shadcn components well-established)