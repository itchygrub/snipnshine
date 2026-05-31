import { notFound } from "next/navigation"
import { getBookingByToken } from "@/actions/bookings"
import { ReviewForm } from "@/components/review/review-form"
import { format } from "date-fns"
import { Card, CardContent } from "@/components/ui/card"

interface ReviewPageProps {
  params: Promise<{ token: string }>
}

export default async function ReviewPage({ params }: ReviewPageProps) {
  const { token } = await params

  const booking = await getBookingByToken(token)

  if (!booking) {
    notFound()
  }

  // Reviews can only be submitted for completed appointments
  if (booking.status !== "COMPLETED") {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <h1 className="text-2xl font-semibold mb-4">Review Not Available</h1>
            <p className="text-muted-foreground">
              Reviews can only be submitted for completed appointments.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Check if booking already has a review
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if ((booking as any).review?.id) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <h1 className="text-2xl font-semibold mb-4">Review Already Submitted</h1>
            <p className="text-muted-foreground">
              You have already submitted a review for this appointment.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 to-white flex items-center justify-center p-6">
      <div className="max-w-lg w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-violet-900 mb-2">
            How was your appointment?
          </h1>
          <p className="text-muted-foreground">
            Your feedback helps us improve our services
          </p>
        </div>

        {/* Booking Summary */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-1">
              You booked
            </div>
            <div className="font-medium">
              {booking.service.name} with {booking.specialist.name}
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              {format(booking.date, "EEEE, MMMM d, yyyy")}
            </div>
          </CardContent>
        </Card>

        {/* Review Form */}
        <ReviewForm
          bookingToken={token}
          onSuccess={() => {
            // Form shows inline success message
          }}
        />
      </div>
    </div>
  )
}

export const metadata = {
  title: "Leave a Review | snipNshine",
}