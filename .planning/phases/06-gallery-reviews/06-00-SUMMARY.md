# Phase 6 Summary: Gallery & Reviews

**Created:** 2026-05-31
**Requirements:** GAL-01, GAL-02, GAL-03, REV-01, REV-02, REV-03

## Wave Structure

| Wave | Plan | Focus | Requirements | Dependencies |
|------|------|-------|--------------|--------------|
| 1 | 06-01 | Gallery data layer + admin upload | GAL-01, GAL-03 | None |
| 2 | 06-02 | Public gallery carousel | GAL-02 | 06-01 |
| 3 | 06-03 | Review submission + display | REV-01, REV-02 | 06-01 |
| 4 | 06-04 | Admin review moderation | REV-03 | 06-03 |

## Files to be Created

### Wave 1 (Gallery Foundation)
- `src/lib/validations/gallery.ts` — Zod schemas for gallery CRUD
- `src/lib/blob.ts` — Vercel Blob upload utility
- `src/actions/gallery.ts` — Server actions for gallery management
- `src/components/admin/gallery/gallery-columns.tsx` — DataTable columns
- `src/components/admin/gallery/gallery-form.tsx` — Upload form
- `src/app/admin/gallery/gallery-page-client.tsx` — Admin gallery page

### Wave 2 (Public Gallery)
- `src/app/gallery/page.tsx` — Public gallery server page
- `src/app/gallery/gallery-client.tsx` — Main client orchestrator
- `src/components/gallery/gallery-carousel.tsx` — Before/after carousel
- `src/components/gallery/gallery-filters.tsx` — Category filter tabs

### Wave 3 (Review Submission)
- `src/lib/validations/reviews.ts` — Zod schema for reviews
- `src/actions/reviews.ts` — Review server actions
- `src/components/review/review-form.tsx` — 5-star rating form
- `src/app/review/[token]/page.tsx` — Review submission page
- `src/components/review/reviews-list.tsx` — Public review display
- `src/app/services/[id]/page.tsx` — Service page with reviews
- `src/app/specialists/[id]/page.tsx` — Specialist page with reviews

### Wave 4 (Review Moderation)
- `src/components/admin/reviews/review-columns.tsx` — DataTable columns
- `src/components/admin/reviews/review-detail.tsx` — Sheet detail view
- `src/components/admin/reviews/review-response-form.tsx` — Response form
- `src/app/admin/reviews/reviews-page-client.tsx` — Admin reviews page

## Existing Schema (No Changes Needed)

The Prisma schema already has GalleryItem and Review models:
- `GalleryItem`: beforeImageUrl, afterImageUrl, title, description, isPublished, sortOrder, category, serviceId, specialistId
- `Review`: clientId, specialistId, bookingId (unique), rating (1-5), comment, isPublished, adminResponse

## Key Patterns to Follow

1. **Server/Client Component Split**: Server components for data fetch + auth, client components for UI
2. **DataTable + Sheet Pattern**: Use existing services/admin pattern
3. **Fire-and-forget Emails**: Errors logged, don't block operations
4. **requireAuth on Admin Actions**: All admin server actions protected
5. **Render Prop Pattern**: For DropdownMenuTrigger, Select components (NOT asChild)
6. **Base-UI Components**: All UI components from @/components/ui/* use base-ui

## Notes

- Vercel Blob for image storage (lazy import pattern to avoid build failures)
- Review email triggered on booking COMPLETED status change
- One review per booking enforced via bookingId unique constraint
- Public gallery shows only isPublished=true items
- Admin moderation required before reviews appear publicly