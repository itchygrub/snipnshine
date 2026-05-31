"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { DataTable } from "@/components/shared/data-table"
import { reviewColumns, type AdminReviewWithRelations } from "@/components/admin/reviews/review-columns"
import { ReviewDetail } from "@/components/admin/reviews/review-detail"
import { updateReviewStatus } from "@/actions/reviews"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Filter } from "lucide-react"

interface ReviewsPageClientProps {
  reviews: AdminReviewWithRelations[]
}

export function ReviewsPageClient({ reviews }: ReviewsPageClientProps) {
  const router = useRouter()
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null)
  const [showPublishedOnly, setShowPublishedOnly] = useState(false)

  const displayedReviews = showPublishedOnly
    ? reviews.filter((r) => r.isPublished)
    : reviews

  const publishedCount = reviews.filter((r) => r.isPublished).length

  function handleViewReview(reviewId: string) {
    setSelectedReviewId(reviewId)
  }

  async function handleTogglePublish(reviewId: string) {
    const review = reviews.find((r) => r.id === reviewId)
    if (!review) return

    await updateReviewStatus(reviewId, !review.isPublished)
    router.refresh()
  }

  function handleStatusChange() {
    setSelectedReviewId(null)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Reviews</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {reviews.length} total, {publishedCount} published
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowPublishedOnly(!showPublishedOnly)}
        >
          <Filter className="mr-2 h-4 w-4" />
          {showPublishedOnly ? "Show All" : "Published Only"}
        </Button>
      </div>

      {/* Reviews Table */}
      <DataTable
        columns={reviewColumns({
          onView: handleViewReview,
          onTogglePublish: handleTogglePublish,
        })}
        data={displayedReviews}
        searchKey="comment"
        searchPlaceholder="Search reviews..."
      />

      {/* Review Detail Sheet */}
      <Sheet
        open={selectedReviewId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedReviewId(null)
        }}
      >
        <SheetContent side="right" className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Review Details</SheetTitle>
            <SheetDescription>
              View and moderate customer reviews
            </SheetDescription>
          </SheetHeader>
          {selectedReviewId && (
            <ReviewDetail
              reviewId={selectedReviewId}
              onStatusChange={handleStatusChange}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}