"use client"

import { format } from "date-fns"
import type { BookingWithRelations } from "@/components/admin/bookings/booking-columns"
import { statusStyles } from "@/components/admin/bookings/booking-columns"
import type { BookingStatus } from "@prisma/client"

// UI-SPEC Status Badge Colors for calendar event backgrounds (lighter versions)
const calendarStatusStyles: Record<BookingStatus, { bg: string; border: string }> = {
  PENDING: { bg: "bg-amber-50", border: "border-amber-400" },
  CONFIRMED: { bg: "bg-green-50", border: "border-green-500" },
  COMPLETED: { bg: "bg-blue-50", border: "border-blue-400" },
  CANCELLED: { bg: "bg-red-50", border: "border-red-300" },
  NO_SHOW: { bg: "bg-slate-50", border: "border-slate-400" },
}

interface CalendarEventProps {
  booking: BookingWithRelations
  onClick: (bookingId: string) => void
  style?: React.CSSProperties
}

export function CalendarEvent({ booking, onClick, style }: CalendarEventProps) {
  const statusStyle = calendarStatusStyles[booking.status]

  function formatTime(time: string): string {
    const [hours, minutes] = time.split(":").map(Number)
    const period = hours >= 12 ? "PM" : "AM"
    const displayHours = hours % 12 || 12
    return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`
  }

  return (
    <button
      type="button"
      onClick={() => onClick(booking.id)}
      className={`absolute left-0 right-0 rounded-md border-l-4 px-2 py-1 text-left cursor-pointer transition-shadow hover:shadow-md ${statusStyle.bg} ${statusStyle.border}`}
      style={style}
    >
      <div className="font-medium text-sm text-slate-900 truncate">
        {booking.client.firstName} {booking.client.lastName}
      </div>
      <div className="text-xs text-slate-600 truncate">{booking.service.name}</div>
      <div className="text-xs text-slate-500">
        {formatTime(booking.startTime)}
      </div>
    </button>
  )
}