import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ReviewsList, type PublishedReview } from "@/components/review/reviews-list"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface ServicePageProps {
  params: Promise<{ id: string }>
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { id } = await params

  const service = await prisma.service.findUnique({
    where: { id },
    include: {
      category: true,
      specialists: {
        include: {
          specialist: {
            select: { id: true, name: true },
          },
        },
      },
    },
  })

  if (!service || !service.isActive) {
    notFound()
  }

  // Fetch published reviews for this service
  // First get booking IDs for this service, then filter reviews
  const serviceBookingIds = await prisma.booking.findMany({
    where: { serviceId: id },
    select: { id: true },
  })
  const bookingIds = serviceBookingIds.map((b) => b.id)

  const reviews = await prisma.review.findMany({
    where: {
      isPublished: true,
      bookingId: { in: bookingIds },
    },
    include: {
      client: { select: { firstName: true } },
      specialist: { select: { name: true } },
      booking: { include: { service: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
  })

  // Calculate average rating
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 to-white">
      <div className="mx-auto max-w-4xl px-6 py-12">
        {/* Service Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary">{service.category.name}</Badge>
          </div>
          <h1 className="text-3xl font-bold text-violet-900 mb-4">
            {service.name}
          </h1>
          {service.description && (
            <p className="text-muted-foreground mb-6">{service.description}</p>
          )}

          {/* Service Details */}
          <div className="flex gap-6 text-sm">
            <div>
              <span className="text-muted-foreground">Price:</span>{" "}
              <span className="font-medium">${Number(service.price).toFixed(2)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Duration:</span>{" "}
              <span className="font-medium">{service.durationMinutes} minutes</span>
            </div>
            {reviews.length > 0 && (
              <div>
                <span className="text-muted-foreground">Rating:</span>{" "}
                <span className="font-medium">{avgRating.toFixed(1)} / 5</span>
                <span className="text-muted-foreground"> ({reviews.length} reviews)</span>
              </div>
            )}
          </div>
        </div>

        {/* Specialists Section */}
        {service.specialists.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Our Specialists</h2>
            <div className="flex flex-wrap gap-2">
              {service.specialists.map((ss) => (
                <Badge key={ss.specialist.id} variant="outline">
                  {ss.specialist.name}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div>
          <h2 className="text-xl font-semibold mb-6">Customer Reviews</h2>
          {reviews.length > 0 ? (
            <ReviewsList reviews={reviews as PublishedReview[]} showEmpty={false} />
          ) : (
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">
                  No reviews yet for this service.
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Be the first to share your experience!
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export async function generateStaticParams() {
  const services = await prisma.service.findMany({
    where: { isActive: true },
    select: { id: true },
  })

  return services.map((service) => ({
    id: service.id,
  }))
}