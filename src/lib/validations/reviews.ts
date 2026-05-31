import { z } from "zod"

export const reviewSchema = z.object({
  bookingToken: z.string().min(1, "Booking token is required"),
  rating: z.number().int().min(1).max(5, "Rating must be between 1 and 5 stars"),
  comment: z.string().max(1000, "Comment must be under 1000 characters").optional(),
})

export type ReviewInput = z.infer<typeof reviewSchema>