"use client"

import Link from "next/link"
import { useBookingStore } from "@/lib/store/booking-store"
import { Button } from "@/components/ui/button"
import { CheckCircle2 } from "lucide-react"
import { format } from "date-fns"

interface BookingConfirmationProps {
  bookingId: string
  onBookAnother: () => void
}

export function BookingConfirmation({ bookingId, onBookAnother }: BookingConfirmationProps) {
  const { date, startTime } = useBookingStore()

  function formatTime(time: string): string {
    const [hours, minutes] = time.split(":").map(Number)
    const period = hours >= 12 ? "PM" : "AM"
    const displayHours = hours % 12 || 12
    return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`
  }

  const displayDate = date ? format(new Date(date), "EEEE, MMMM d, yyyy") : ""

  return (
    <div className="text-center py-12 space-y-6">
      <div className="flex justify-center">
        <CheckCircle2 className="h-16 w-16 text-green-500" />
      </div>

      <div>
        <h1 className="text-2xl font-semibold text-slate-900">You&apos;re booked!</h1>
        <p className="mt-2 text-slate-500">
          We&apos;ve sent a confirmation to your email. You can reschedule or cancel using the links in the email.
        </p>
      </div>

      <div className="bg-violet-50 rounded-lg p-6 mx-auto max-w-sm space-y-2">
        <p className="text-sm text-slate-500">Appointment Details</p>
        {displayDate && (
          <p className="font-medium text-slate-900">{displayDate}</p>
        )}
        {startTime && (
          <p className="font-medium text-slate-900">{formatTime(startTime)}</p>
        )}
        {bookingId && (
          <p className="text-xs text-slate-400 mt-2">Confirmation #{bookingId.slice(0, 8)}</p>
        )}
      </div>

      <div className="flex flex-col gap-3 justify-center">
        <Button
          variant="outline"
          className="border-violet-600 text-violet-600 hover:bg-violet-50"
          render={<Link href="/" />}
        >
          Back to Home
        </Button>
        <Button
          onClick={onBookAnother}
          className="bg-violet-600 hover:bg-violet-700 text-white"
        >
          Book Another Appointment
        </Button>
      </div>
    </div>
  )
}