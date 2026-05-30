"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { format, addDays, subDays, startOfWeek, isSameDay } from "date-fns"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react"
import { DailyCalendar } from "@/components/admin/calendar/daily-calendar"
import { WeeklyCalendar } from "@/components/admin/calendar/weekly-calendar"
import { BookingPopover } from "@/components/admin/calendar/booking-popover"
import type { BookingWithRelations } from "@/components/admin/bookings/booking-columns"

interface CalendarPageClientProps {
  bookings: BookingWithRelations[]
}

export function CalendarPageClient({ bookings }: CalendarPageClientProps) {
  const router = useRouter()
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [viewMode, setViewMode] = useState<"daily" | "weekly">("daily")
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)
  const [popoverOpen, setPopoverOpen] = useState(false)

  const selectedBooking = selectedBookingId
    ? bookings.find((b) => b.id === selectedBookingId) ?? null
    : null

  function handlePrev() {
    if (viewMode === "daily") {
      setSelectedDate((d) => subDays(d, 1))
    } else {
      setSelectedDate((d) => subDays(d, 7))
    }
  }

  function handleNext() {
    if (viewMode === "daily") {
      setSelectedDate((d) => addDays(d, 1))
    } else {
      setSelectedDate((d) => addDays(d, 7))
    }
  }

  function handleToday() {
    setSelectedDate(new Date())
  }

  function handleViewBooking(bookingId: string) {
    setSelectedBookingId(bookingId)
    setPopoverOpen(true)
  }

  function handlePopoverOpenChange(open: boolean) {
    setPopoverOpen(open)
    if (!open) {
      setSelectedBookingId(null)
    }
  }

  function handleStatusChange() {
    setPopoverOpen(false)
    setSelectedBookingId(null)
    router.refresh()
  }

  // Calculate week start (Monday) for weekly view
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 })

  // Format date display
  const dailyDateDisplay = format(selectedDate, "MMMM d, yyyy")
  const weeklyDateDisplay = `${format(weekStart, "MMM d")} – ${format(
    addDays(weekStart, 6),
    "MMM d, yyyy"
  )}`

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Calendar</h1>
      </div>

      {/* Controls: View Toggle + Date Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        {/* View Toggle */}
        <Tabs
          value={viewMode}
          onValueChange={(v) => setViewMode(v as "daily" | "weekly")}
        >
          <TabsList>
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Date Navigation */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleToday}>
            <CalendarDays className="mr-1 h-4 w-4" />
            Today
          </Button>
          <Button variant="outline" size="icon-sm" onClick={handlePrev}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium min-w-[160px] text-center">
            {viewMode === "daily" ? dailyDateDisplay : weeklyDateDisplay}
          </span>
          <Button variant="outline" size="icon-sm" onClick={handleNext}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Calendar Views */}
      <div className="flex-1 min-h-0">
        <TabsContent value="daily" className="h-full mt-0">
          <DailyCalendar
            date={selectedDate}
            bookings={bookings}
            onViewBooking={handleViewBooking}
          />
        </TabsContent>
        <TabsContent value="weekly" className="h-full mt-0">
          <WeeklyCalendar
            weekStart={weekStart}
            bookings={bookings}
            onViewBooking={handleViewBooking}
          />
        </TabsContent>
      </div>

      {/* Booking Popover */}
      {selectedBooking && (
        <BookingPopover
          booking={selectedBooking}
          open={popoverOpen}
          onOpenChange={handlePopoverOpenChange}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  )
}