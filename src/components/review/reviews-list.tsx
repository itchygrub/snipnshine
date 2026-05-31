"use client"

import { Rating } from "@/components/ui/rating"
import { Card, CardContent } from "@/components/ui/card"
import { format } from "date-fns"

export interface PublishedReview {
  id: string
  rating: number
  comment: string | null
  createdAt: Date
  adminResponse: string | null
  client: {
    firstName: string
  }
  specialist: {
    name: string
  } | null
  booking: {
    service: {
      name: string
    }
  }
}

interface ReviewsListProps {
  reviews: PublishedReview[]
  showEmpty?: boolean
}

export function ReviewsList({ reviews, showEmpty = false }: ReviewsListProps) {
  if (reviews.length === 0 && showEmpty) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg">No reviews yet</p>
        <p className="text-sm">Be the first to review!</p>
      </div>
    )
  }

  if (reviews.length === 0) {
    return null
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {reviews.map((review) => (
        <Card key={review.id} className="overflow-hidden">
          <CardContent className="pt-6">
            {/* Header: Rating and Date */}
            <div className="flex items-start justify-between mb-3">
              <Rating value={review.rating} totalStars={5} size={16} />
              <span className="text-xs text-muted-foreground">
                {format(review.createdAt, "MMM d, yyyy")}
              </span>
            </div>

            {/* Client Name */}
            <p className="text-sm font-medium mb-2">
              — {review.client.firstName}, Verified Client
            </p>

            {/* Comment */}
            {review.comment && (
              <p className="text-sm text-muted-foreground mb-3">
                {review.comment}
              </p>
            )}

            {/* Service and Specialist */}
            <div className="text-xs text-muted-foreground space-y-1">
              <p>{review.booking.service.name}</p>
              {review.specialist && (
                <p>with {review.specialist.name}</p>
              )}
            </div>

            {/* Admin Response */}
            {review.adminResponse && (
              <div className="mt-4 p-3 rounded-lg bg-muted/50 border-l-4 border-violet-500">
                <p className="text-xs font-medium text-violet-700 dark:text-violet-300 mb-1">
                  Salon Response:
                </p>
                <p className="text-sm text-muted-foreground">
                  {review.adminResponse}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}