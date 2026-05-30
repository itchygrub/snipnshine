import { notFound } from "next/navigation"
import { getBookingByToken } from "@/actions/bookings"
import { BookingManage } from "@/components/client/booking/booking-manage"

interface BookingTokenPageProps {
  params: Promise<{ token: string }>
  searchParams: Promise<{ action?: string }>
}

export default async function BookingTokenPage({ params, searchParams }: BookingTokenPageProps) {
  const { token } = await params
  const { action } = await searchParams

  const booking = await getBookingByToken(token)

  if (!booking) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-2xl px-6 py-12">
        <BookingManage
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          booking={booking as any}
          initialAction={(action === "cancel" || action === "reschedule") ? action : null}
        />
      </div>
    </div>
  )
}