"use client"

import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { reviewSchema, type ReviewInput } from "@/lib/validations/reviews"
import { submitReview } from "@/actions/reviews"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Rating } from "@/components/ui/rating"
import { useState } from "react"

interface ReviewFormProps {
  bookingToken: string
  onSuccess: () => void
}

export function ReviewForm({ bookingToken, onSuccess }: ReviewFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ReviewInput>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      bookingToken,
      rating: 0,
      comment: "",
    },
  })

  async function onSubmit(data: ReviewInput) {
    setError(null)
    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append("bookingToken", data.bookingToken)
      formData.append("rating", String(data.rating))
      if (data.comment) {
        formData.append("comment", data.comment)
      }

      const result = await submitReview(formData)

      if (result.error) {
        setError(result.error)
        setIsSubmitting(false)
        return
      }

      setShowSuccess(true)
      onSuccess()
    } catch (err) {
      setError("Something went wrong. Please try again.")
      setIsSubmitting(false)
    }
  }

  if (showSuccess) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white rounded-xl shadow-md text-center">
        <div className="text-4xl mb-4">Thank you!</div>
        <h3 className="text-xl font-semibold mb-2">Review Submitted</h3>
        <p className="text-muted-foreground">
          Thank you for your feedback. Your review helps us improve our services.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-xl shadow-md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Rating Field */}
        <div className="space-y-2">
          <Label htmlFor="rating" className="text-base font-medium">
            Your Rating
          </Label>
          <Controller
            name="rating"
            control={control}
            render={({ field }) => (
              <div className="space-y-2">
                <Rating
                  value={field.value}
                  totalStars={5}
                  size={32}
                  asInput={true}
                  onValueChange={field.onChange}
                />
                <p className="text-sm text-muted-foreground">
                  {field.value > 0
                    ? `${field.value} out of 5 stars`
                    : "Select your rating"}
                </p>
              </div>
            )}
          />
          {errors.rating && (
            <p className="text-sm text-destructive">{errors.rating.message}</p>
          )}
        </div>

        {/* Comment Field */}
        <div className="space-y-2">
          <Label htmlFor="comment" className="text-base font-medium">
            Your Review (optional)
          </Label>
          <Controller
            name="comment"
            control={control}
            render={({ field }) => (
              <Textarea
                id="comment"
                placeholder="Share your experience (optional)"
                maxLength={1000}
                className="min-h-[100px]"
                {...field}
                value={field.value ?? ""}
              />
            )}
          />
          {errors.comment && (
            <p className="text-sm text-destructive">{errors.comment.message}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Maximum 1000 characters
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? "Submitting..." : "Submit Review"}
        </Button>
      </form>
    </div>
  )
}