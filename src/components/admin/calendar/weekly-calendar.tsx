"use client"

import { useMemo } from "react"
import { addDays, isSameDay, startOfWeek } from "date-fns"
import { timeToPosition, durationToHeight } from "@/lib/utils"
import type { BookingWithRelations } from "@/components/admin/bookings/booking-columns"
import type { BookingStatus } from "@prisma/client"

// UI-SPEC Status Badge Colors for weekly calendar (lighter, compressed)
const weeklyCalendarStatusStyles: Record<BookingStatus, { bg: string; border: string }> = {
  PENDING: { bg: "bg-amber-50", border: "border-amber-400" },
  CONFIRMED: { bg: "bg-green-50", border: "border-green-500" },
  COMPLETED: { bg: "bg-blue-50", border: "border-blue-400" },
  CANCELLED: { bg: "bg-red-50", border: "border-red-300" },
  NO_SHOW: { bg: "bg-slate-50", border: "border-slate-400" },
}

interface WeeklyCalendarProps {
  weekStart: Date
  bookings: BookingWithRelations[]
  onViewBooking: (bookingId: string) => void
}

// Compressed slot height for weekly view (~15px per slot)
const WEEKLY_SLOT_HEIGHT = 15
// Salon hours: 7am to 8pm (13 hours)
const SALON_OPEN_HOUR = 7
const SALON_CLOSE_HOUR = 20
const TOTAL_SLOTS = ((SALON_CLOSE_HOUR - SALON_OPEN_HOUR) * 60) / 30
const TOTAL_HEIGHT = TOTAL_SLOTS * WEEKLY_SLOT_HEIGHT // ~390px

function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number)
  const period = hours >= 12 ? "PM" : "AM"
  const displayHours = hours % 12 || 12
  return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`
}

// Simplified time position for weekly view (different scale)
function weeklyTimeToPosition(time: string): number {
  const [hours, minutes] = time.split(":").map(Number)
  const minutesFromMidnight = hours * 60 + minutes
  const slotsFromStart = (minutesFromMidnight - SALON_OPEN_HOUR * 60) / 30
  return slotsFromStart * WEEKLY_SLOT_HEIGHT
}

function formatHour(hour: number): string {
  const period = hour >= 12 ? "PM" : "AM"
  const displayHour = hour % 12 || 12
  return `${displayHour}${period}`
}

export function WeeklyCalendar({ weekStart, bookings, onViewBooking }: WeeklyCalendarProps) {
  // Generate 7 days starting from weekStart (Monday)
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  )

  const now = new Date()
  const todayIndex = days.findIndex((d) => isSameDay(d, now))

  return (
    <div className="flex flex-col h-full border border-slate-200 rounded-lg overflow-hidden bg-white">
      {/* Day headers row */}
      <div className="flex border-b border-slate-200">
        {/* Time column header spacer */}
        <div className="w-10 flex-shrink-0 border-r border-slate-200 bg-slate-50" />
        {/* 7 day columns */}
        {days.map((day, index) => {
          const isToday = index === todayIndex
          return (
            <div
              key={index}
              className={`flex-1 px-1 py-2 text-center border-r border-slate-100 last:border-r-0 ${
                isToday ? "bg-violet-50" : "bg-slate-50"
              }`}
            >
              <div className="text-xs text-slate-500 uppercase">
                {day.toLocaleDateString("en-US", { weekday: "short" })}
              </div>
              <div className={`text-sm font-semibold ${isToday ? "text-violet-700" : "text-slate-700"}`}>
                {day.getDate()}
              </div>
            </div>
          )
        })}
      </div>

      {/* Time grid + appointments body */}
      <div className="flex flex-1 min-h-0 overflow-y-auto">
        {/* Time labels column */}
        <div className="relative w-10 flex-shrink-0 border-r border-slate-200 bg-slate-50">
          {Array.from({ length: SALON_CLOSE_HOUR - SALON_OPEN_HOUR + 1 }, (_, i) => SALON_OPEN_HOUR + i).map(
            (hour) => (
              <div
                key={hour}
                className="absolute right-1 text-[10px] text-slate-400 font-medium"
                style={{ top: (hour - SALON_OPEN_HOUR) * 2 * WEEKLY_SLOT_HEIGHT - 5 }}
              >
                {formatHour(hour)}
              </div>
            )
          )}
        </div>

        {/* 7 day columns with appointments */}
        <div className="flex flex-1">
          {days.map((day, dayIndex) => {
            const dayBookings = bookings.filter((b) => isSameDay(new Date(b.date), day))
            const isToday = dayIndex === todayIndex

            return (
              <div
                key={dayIndex}
                className={`flex-1 relative border-r border-slate-100 last:border-r-0 ${
                  isToday ? "bg-violet-50/30" : ""
                }`}
              >
                {/* Hour grid lines */}
                <div className="absolute inset-0 pointer-events-none">
                  {Array.from(
                    { length: SALON_CLOSE_HOUR - SALON_OPEN_HOUR },
                    (_, i) => SALON_OPEN_HOUR + i + 1
                  ).map((hour) => (
                    <div
                      key={hour}
                      className="absolute left-0 right-0 border-t border-slate-100"
                      style={{ top: (hour - SALON_OPEN_HOUR) * 2 * WEEKLY_SLOT_HEIGHT }}
                    />
                  ))}
                </div>

                {/* Booking events */}
                <div className="relative" style={{ height: TOTAL_HEIGHT }}>
                  {dayBookings.map((booking) => {
                    const top = weeklyTimeToPosition(booking.startTime)
                    const height = (booking.service.durationMinutes / 30) * WEEKLY_SLOT_HEIGHT
                    const statusStyle = weeklyCalendarStatusStyles[booking.status]

                    return (
                      <button
                        key={booking.id}
                        type="button"
                        onClick={() => onViewBooking(booking.id)}
                        className={`absolute left-0.5 right-0.5 rounded border-l-2 px-1 py-0.5 text-left cursor-pointer hover:shadow-sm overflow-hidden ${statusStyle.bg} ${statusStyle.border}`}
                        style={{
                          top,
                          height: Math.max(height, 12),
                        }}
                      >
                        <div className="text-[10px] font-medium text-slate-800 truncate">
                          {booking.client.firstName}
                        </div>
                        <div className="text-[9px] text-slate-500 truncate">
                          {formatTime(booking.startTime)}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}