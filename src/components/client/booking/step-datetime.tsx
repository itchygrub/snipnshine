"use client"

import { useState, useEffect } from "react"
import { useBookingStore } from "@/lib/store/booking-store"
import { getAvailableTimeSlots } from "@/actions/bookings"
import { Calendar } from "@/components/ui/calendar"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { format, isBefore, startOfDay } from "date-fns"

type TimeSlot = {
  time: string
  available: boolean
}

interface StepDatetimeProps {
  serviceId: string
  onNext: () => void
  onBack: () => void
}

export function StepDatetime({ serviceId, onNext, onBack }: StepDatetimeProps) {
  const { specialistId, date, startTime, setDate, setStartTime } = useBookingStore()
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [serviceDuration, setServiceDuration] = useState<number>(60)

  // Load service duration from store or default
  // We need the service duration - get from the booking store or fetch it
  // For now, default to 60 minutes since the store doesn't have duration
  // The actual value will come from the service data

  useEffect(() => {
    // Sync selected date from store
    if (date) {
      setSelectedDate(new Date(date))
    }
  }, [date])

  async function handleDateSelect(date: Date | undefined) {
    if (!date) return

    // Prevent selecting past dates
    if (isBefore(date, startOfDay(new Date()))) {
      return
    }

    setSelectedDate(date)
    const dateStr = format(date, "yyyy-MM-dd")
    setDate(dateStr)

    // Fetch available slots
    if (!specialistId || !serviceId) return

    setLoading(true)
    setError(null)
    try {
      const result = await getAvailableTimeSlots({
        specialistId,
        serviceId,
        date: dateStr,
      })
      if (result.error) {
        setError(result.error)
        setSlots([])
      } else {
        setSlots(result.slots as TimeSlot[])
        // Also set service duration if available
        if (result.slots && result.slots.length > 0) {
          // Duration is passed as context, use default
        }
      }
    } catch {
      setError("Failed to load time slots. Please try again.")
      setSlots([])
    } finally {
      setLoading(false)
    }
  }

  function handleSlotSelect(time: string) {
    setStartTime(time)
  }

  function handleNext() {
    if (date && startTime) {
      onNext()
    }
  }

  // Format time for display (12-hour format)
  function formatTime(time: string): string {
    const [hours, minutes] = time.split(":").map(Number)
    const period = hours >= 12 ? "PM" : "AM"
    const displayHours = hours % 12 || 12
    return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`
  }

  const availableSlots = slots.filter((s) => s.available)
  const unavailableSlots = slots.filter((s) => !s.available)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-1">Select Date & Time</h2>
        <p className="text-sm text-slate-500">
          Pick a date to see available time slots.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Calendar */}
        <div>
          <Calendar
            mode="single"
            required={false}
            selected={selectedDate}
            onSelect={handleDateSelect}
            disabled={(date) => isBefore(date, startOfDay(new Date()))}
            className="rounded-md border"
          />
        </div>

        {/* Time slots */}
        <div>
          {!selectedDate && (
            <p className="text-sm text-slate-500 text-center md:text-left">
              Select a date to see available times
            </p>
          )}

          {selectedDate && loading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
            </div>
          )}

          {selectedDate && error && (
            <p className="text-red-600 text-sm">{error}</p>
          )}

          {selectedDate && !loading && !error && slots.length === 0 && (
            <p className="text-muted-foreground text-sm">
              No available time slots for this date. Please try a different date.
            </p>
          )}

          {selectedDate && !loading && !error && slots.length > 0 && (
            <div className="space-y-4">
              {/* Available slots */}
              {availableSlots.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-slate-700 mb-2">Available</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {availableSlots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => handleSlotSelect(slot.time)}
                        className={`
                          px-3 py-2 rounded-md text-sm font-medium transition-colors
                          ${
                            startTime === slot.time
                              ? "bg-violet-600 text-white"
                              : "bg-violet-50 text-violet-700 hover:bg-violet-100"
                          }
                        `}
                      >
                        {formatTime(slot.time)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Unavailable slots */}
              {unavailableSlots.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-slate-700 mb-2">Unavailable</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {unavailableSlots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        disabled
                        className="px-3 py-2 rounded-md text-sm font-medium bg-slate-100 text-slate-400 cursor-not-allowed"
                      >
                        {formatTime(slot.time)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button
          onClick={handleNext}
          disabled={!date || !startTime}
          className="bg-violet-600 hover:bg-violet-700 text-white"
        >
          Continue
        </Button>
      </div>
    </div>
  )
}