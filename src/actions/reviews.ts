"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { reviewSchema } from "@/lib/validations/reviews"

// =============================================================================
// PUBLIC ACTIONS (No auth required)
// =============================================================================

/**
 * Get all published reviews (public - no auth required)
 */
export async function getPublishedReviews() {
  return prisma.review.findMany({
    where: { isPublished: true },
    include: {
      client: { select: { firstName: true } },
      specialist: { select: { name: true } },
      booking: { include: { service: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
  })
}

/**
 * Get published reviews for a specific service (public - no auth required)
 */
export async function getPublishedReviewsByService(serviceId: string) {
  return prisma.review.findMany({
    where: { isPublished: true, booking: { serviceId } },
    include: {
      client: { select: { firstName: true } },
      specialist: { select: { name: true } },
      booking: { include: { service: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
  })
}

/**
 * Get published reviews for a specific specialist (public - no auth required)
 */
export async function getPublishedReviewsBySpecialist(specialistId: string) {
  return prisma.review.findMany({
    where: { isPublished: true, specialistId },
    include: {
      client: { select: { firstName: true } },
      specialist: { select: { name: true } },
      booking: { include: { service: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
  })
}

/**
 * Submit a review for a completed booking (public - no auth required)
 */
export async function submitReview(formData: FormData) {
  const raw = {
    bookingToken: formData.get("bookingToken") as string,
    rating: Number(formData.get("rating")),
    comment: (formData.get("comment") as string) || undefined,
  }

  let data
  try {
    data = reviewSchema.parse(raw)
  } catch (error) {
    return { error: "Invalid review data. Please check your inputs." }
  }

  // Find booking by confirmation token
  const booking = await prisma.booking.findUnique({
    where: { confirmationToken: data.bookingToken },
    include: { client: true, specialist: true, service: true },
  })

  if (!booking) {
    return { error: "Booking not found." }
  }

  // Check booking status is COMPLETED
  if (booking.status !== "COMPLETED") {
    return { error: "Reviews can only be submitted for completed appointments." }
  }

  // Check if review already exists for this booking (bookingId has unique constraint)
  const existingReview = await prisma.review.findUnique({
    where: { bookingId: booking.id },
  })

  if (existingReview) {
    return { error: "You have already submitted a review for this appointment." }
  }

  try {
    const review = await prisma.review.create({
      data: {
        clientId: booking.clientId,
        specialistId: booking.specialistId,
        bookingId: booking.id,
        rating: data.rating,
        comment: data.comment,
        isPublished: false, // Reviews start unpublished, admin approves
      },
    })

    return { success: true, reviewId: review.id }
  } catch (error) {
    console.error("Failed to create review:", error)
    return { error: "Failed to submit review. Please try again." }
  }
}

// =============================================================================
// ADMIN ACTIONS (Auth required)
// =============================================================================

/**
 * Get all reviews (admin only)
 */
export async function getAllReviews() {
  await requireAuth()

  return prisma.review.findMany({
    include: {
      client: { select: { firstName: true, lastName: true, email: true } },
      specialist: { select: { name: true } },
      booking: { include: { service: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
  })
}

/**
 * Get single review by ID (admin only)
 */
export async function getReviewById(id: string) {
  await requireAuth()

  return prisma.review.findUnique({
    where: { id },
    include: {
      client: { select: { firstName: true, lastName: true, email: true } },
      specialist: { select: { name: true } },
      booking: { include: { service: { select: { name: true } } } },
    },
  })
}

/**
 * Update review publish status (admin only)
 */
export async function updateReviewStatus(id: string, isPublished: boolean) {
  await requireAuth()

  try {
    await prisma.review.update({
      where: { id },
      data: { isPublished },
    })

    revalidatePath("/admin/reviews")
    return { success: true }
  } catch (error) {
    return { error: "Failed to update review status." }
  }
}

/**
 * Add admin response to a review (admin only)
 */
export async function respondToReview(id: string, response: string) {
  await requireAuth()

  try {
    await prisma.review.update({
      where: { id },
      data: { adminResponse: response },
    })

    revalidatePath("/admin/reviews")
    return { success: true }
  } catch (error) {
    return { error: "Failed to add response to review." }
  }
}