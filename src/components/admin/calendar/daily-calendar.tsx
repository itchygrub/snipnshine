"use client"

import { useMemo } from "react"
import { isSameDay } from "date-fns"
import { CalendarEvent } from "./calendar-event"
import { timeToPosition, durationToHeight } from "@/lib/utils"
import type { BookingWithRelations } from "@/components/admin/bookings/booking-columns"

interface DailyCalendarProps {
  date: Date
  bookings: BookingWithRelations[]
  onViewBooking: (bookingId: string) => void
}

// Salon hours: 7am to 8pm (13 hours = 26 x 30-min slots = 1040px total)
const SALON_OPEN_HOUR = 7
const SALON_CLOSE_HOUR = 20 // 8pm
const SLOT_HEIGHT = 40 // pixels per 30-min slot
const TOTAL_SLOTS = ((SALON_CLOSE_HOUR - SALON_OPEN_HOUR) * 60) / 30
const TOTAL_HEIGHT = TOTAL_SLOTS * SLOT_HEIGHT // 1040px
const TIME_COLUMN_WIDTH = 60 // px
const HOURS = Array.from({ length: SALON_CLOSE_HOUR - SALON_OPEN_HOUR + 1 }, (_, i) => SALON_OPEN_HOUR + i)

function formatHour(hour: number): string {
  const period = hour >= 12 ? "PM" : "AM"
  const displayHour = hour % 12 || 12
  return `${displayHour} ${period}`
}

export function DailyCalendar({ date, bookings, onViewBooking }: DailyCalendarProps) {
  const dayBookings = useMemo(
    () => bookings.filter((b) => isSameDay(new Date(b.date), date)),
    [bookings, date]
  )

  // Current time indicator position
  const now = new Date()
  const isToday = isSameDay(now, date)
  const nowPosition = isToday ? timeToPosition(`${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`) : null

  return (
    <div className="flex flex-col h-full border border-slate-200 rounded-lg overflow-hidden bg-white">
      {/* Time column + appointments grid */}
      <div className="flex flex-1 min-h-0">
        {/* Time labels column */}
        <div className="relative flex-shrink-0 w-[60px] border-r border-slate-200 bg-slate-50">
          {HOURS.map((hour) => (
            <div
              key={hour}
              className="absolute right-2 text-xs text-slate-500 font-medium"
              style={{ top: (hour - SALON_OPEN_HOUR) * 2 * SLOT_HEIGHT - 8 }}
            >
              {formatHour(hour)}
            </div>
          ))}
        </div>

        {/* Appointments column */}
        <div className="flex-1 relative overflow-y-auto">
          {/* Hour grid lines */}
          <div className="absolute inset-0 pointer-events-none">
            {HOURS.slice(1).map((hour) => (
              <div
                key={hour}
                className="absolute left-0 right-0 border-t border-slate-100"
                style={{ top: (hour - SALON_OPEN_HOUR) * 2 * SLOT_HEIGHT }}
              />
            ))}
          </div>

          {/* Current time indicator */}
          {nowPosition !== null && (
            <div
              className="absolute left-0 right-0 border-t-2 border-red-500 z-10 pointer-events-none"
              style={{ top: nowPosition }}
            >
              <div className="absolute -left-1 -top-1 w-2 h-2 rounded-full bg-red-500" />
            </div>
          )}

          {/* Booking events */}
          <div
            className="relative"
            style={{ height: TOTAL_HEIGHT }}
          >
            {dayBookings.map((booking) => {
              const top = timeToPosition(booking.startTime)
              const height = durationToHeight(booking.service.durationMinutes)
              return (
                <CalendarEvent
                  key={booking.id}
                  booking={booking}
                  onClick={onViewBooking}
                  style={{
                    top,
                    height: Math.max(height, 24), // minimum height of 24px
                  }}
                />
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}