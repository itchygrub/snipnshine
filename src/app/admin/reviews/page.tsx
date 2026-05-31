import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { ReviewsPageClient } from "./reviews-page-client"
import type { AdminReviewWithRelations } from "@/components/admin/reviews/review-columns"

export default async function ReviewsPage() {
  const session = await auth()
  if (!session?.user) {
    redirect("/login")
  }

  const reviewsRaw = await prisma.review.findMany({
    include: {
      client: { select: { firstName: true, lastName: true, email: true } },
      specialist: { select: { name: true } },
      service: { select: { name: true } },
      booking: { select: { date: true, confirmationToken: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  // Serialize for client component
  const reviews = reviewsRaw.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    isPublished: r.isPublished,
    adminResponse: r.adminResponse,
    createdAt: r.createdAt,
    client: {
      firstName: r.client.firstName,
      lastName: r.client.lastName,
      email: r.client.email,
    },
    specialist: r.specialist ? { name: r.specialist.name } : null,
    service: r.service ? { name: r.service.name } : null,
    booking: r.booking ? {
      date: r.booking.date,
      confirmationToken: r.booking.confirmationToken,
    } : null,
  })) as AdminReviewWithRelations[]

  return <ReviewsPageClient reviews={reviews} />
}