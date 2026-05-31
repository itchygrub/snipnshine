"use client"

import { useEffect, useState } from "react"
import { getReviewById } from "@/actions/reviews"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Star } from "lucide-react"
import { format } from "date-fns"
import { ReviewResponseForm } from "./review-response-form"
import type { AdminReviewWithRelations } from "./review-columns"

// Status styles matching review-columns.tsx
const reviewStatusStyles = {
  published: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200" },
  hidden: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
}

interface ReviewDetailProps {
  reviewId: string
  onStatusChange: () => void
}

export function ReviewDetail({ reviewId, onStatusChange }: ReviewDetailProps) {
  const [review, setReview] = useState<AdminReviewWithRelations | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showResponseForm, setShowResponseForm] = useState(false)

  useEffect(() => {
    async function fetchReview() {
      setIsLoading(true)
      setError(null)
      try {
        const result = await getReviewById(reviewId)
        if (result && "id" in result) {
          setReview(result as unknown as AdminReviewWithRelations)
        } else if (result && "error" in result) {
          setError((result as { error: string }).error)
        }
      } catch {
        setError("Failed to load review details")
      } finally {
        setIsLoading(false)
      }
    }

    fetchReview()
  }, [reviewId])

  if (isLoading) {
    return (
      <div className="space-y-4 px-4 pb-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    )
  }

  if (error || !review) {
    return (
      <div className="px-4 pb-4">
        <p className="text-sm text-destructive">{error || "Review not found"}</p>
      </div>
    )
  }

  const statusStyle = review.isPublished ? reviewStatusStyles.published : reviewStatusStyles.hidden

  return (
    <div className="space-y-6 px-4 pb-4">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold">Review Details</h2>
        <p className="text-sm text-muted-foreground">
          Submitted {format(new Date(review.createdAt), "EEEE, MMMM d, yyyy")}
        </p>
      </div>

      <Separator />

      {/* Client Info */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Client</h3>
        <div className="space-y-1">
          <p className="font-medium">{review.client.firstName} {review.client.lastName}</p>
          <p className="text-sm text-muted-foreground">{review.client.email}</p>
        </div>
      </div>

      <Separator />

      {/* Rating */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Rating</h3>
        <div className="flex items-center gap-2">
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-5 w-5 ${star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-slate-300"}`}
              />
            ))}
          </div>
          <span className="text-sm text-muted-foreground">
            {review.rating} out of 5 stars
          </span>
        </div>
      </div>

      <Separator />

      {/* Comment */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Comment</h3>
        <div className="rounded-md bg-slate-50 p-3">
          <p className="text-sm">{review.comment}</p>
        </div>
      </div>

      {/* Service & Specialist */}
      {(review.service || review.specialist) && (
        <>
          <Separator />
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">Appointment Details</h3>
            <div className="grid grid-cols-2 gap-4">
              {review.service && (
                <div>
                  <p className="text-sm text-muted-foreground">Service</p>
                  <p className="font-medium">{review.service.name}</p>
                </div>
              )}
              {review.specialist && (
                <div>
                  <p className="text-sm text-muted-foreground">Specialist</p>
                  <p className="font-medium">{review.specialist.name}</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Booking Date */}
      {review.booking && (
        <>
          <Separator />
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">Appointment Date</h3>
            <p className="font-medium">
              {format(new Date(review.booking.date), "MMMM d, yyyy")}
            </p>
          </div>
        </>
      )}

      <Separator />

      {/* Status */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Status</h3>
        <div className="flex items-center gap-3">
          <Badge className={`${statusStyle.bg} ${statusStyle.text} ${statusStyle.border} border font-medium text-sm`}>
            {review.isPublished ? "Published" : "Hidden"}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={onStatusChange}
          >
            {review.isPublished ? "Hide Review" : "Approve Review"}
          </Button>
        </div>
      </div>

      {/* Admin Response */}
      <Separator />
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground">Your Response</h3>

        {review.adminResponse ? (
          <div className="rounded-md bg-violet-50 border border-violet-200 p-3">
            <p className="text-sm font-medium text-violet-700 mb-1">Posted response:</p>
            <p className="text-sm text-slate-700">{review.adminResponse}</p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 text-violet-600 hover:text-violet-700 hover:bg-violet-100"
              onClick={() => setShowResponseForm(true)}
            >
              Edit Response
            </Button>
          </div>
        ) : (
          <div>
            <p className="text-sm text-muted-foreground mb-2">
              Add a public response to show you value customer feedback.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowResponseForm(true)}
            >
              Add Response
            </Button>
          </div>
        )}

        {showResponseForm && (
          <ReviewResponseForm
            reviewId={review.id}
            existingResponse={review.adminResponse}
            onSuccess={() => {
              setShowResponseForm(false)
              onStatusChange()
            }}
            onCancel={() => setShowResponseForm(false)}
          />
        )}
      </div>
    </div>
  )
}