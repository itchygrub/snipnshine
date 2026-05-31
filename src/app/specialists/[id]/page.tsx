import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ReviewsList, type PublishedReview } from "@/components/review/reviews-list"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarImage } from "@/components/ui/avatar"

interface SpecialistPageProps {
  params: Promise<{ id: string }>
}

export default async function SpecialistPage({ params }: SpecialistPageProps) {
  const { id } = await params

  const specialist = await prisma.specialist.findUnique({
    where: { id },
    include: {
      services: {
        include: {
          service: {
            select: { id: true, name: true, price: true, durationMinutes: true },
          },
        },
      },
    },
  })

  if (!specialist || !specialist.isActive) {
    notFound()
  }

  // Fetch published reviews for this specialist
  const reviews = await prisma.review.findMany({
    where: {
      isPublished: true,
      specialistId: id,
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
        {/* Specialist Header */}
        <div className="flex items-start gap-6 mb-8">
          {specialist.photoUrl && (
            <Avatar className="size-24">
              <AvatarImage src={specialist.photoUrl} alt={specialist.name} />
            </Avatar>
          )}
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-violet-900 mb-2">
              {specialist.name}
            </h1>
            {specialist.bio && (
              <p className="text-muted-foreground mb-4">{specialist.bio}</p>
            )}
            {reviews.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-lg font-medium">{avgRating.toFixed(1)}</span>
                <span className="text-muted-foreground">/ 5 average</span>
                <span className="text-muted-foreground">({reviews.length} reviews)</span>
              </div>
            )}
          </div>
        </div>

        {/* Services Section */}
        {specialist.services.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Services Offered</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {specialist.services.map((ss) => (
                <Card key={ss.service.id}>
                  <CardContent className="pt-4">
                    <div className="font-medium">{ss.service.name}</div>
                    <div className="text-sm text-muted-foreground">
                      ${Number(ss.service.price).toFixed(2)} • {ss.service.durationMinutes} min
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div>
          <h2 className="text-xl font-semibold mb-6">Client Reviews</h2>
          {reviews.length > 0 ? (
            <ReviewsList reviews={reviews as PublishedReview[]} showEmpty={false} />
          ) : (
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">
                  No reviews yet for this specialist.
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
  const specialists = await prisma.specialist.findMany({
    where: { isActive: true },
    select: { id: true },
  })

  return specialists.map((specialist) => ({
    id: specialist.id,
  }))
}