"use client"

import { useState, useEffect } from "react"
import { cancelBookingByToken, rescheduleBookingByToken, getAvailableTimeSlots } from "@/actions/bookings"
import { Calendar } from "@/components/ui/calendar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"
import { format, isBefore, startOfDay } from "date-fns"
import Link from "next/link"

type BookingWithDetails = {
  id: string
  date: Date
  startTime: string
  endTime: string
  status: string
  paymentStatus: string
  notes: string | null
  service: {
    name: string
    durationMinutes: number
    price: number
  }
  specialist: {
    name: string
  }
  client: {
    firstName: string
    lastName: string
    email: string
  }
  confirmationToken: string | null
}

type TimeSlot = {
  time: string
  available: boolean
}

interface BookingManageProps {
  booking: BookingWithDetails
  initialAction: "cancel" | "reschedule" | null
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  CONFIRMED: "bg-green-50 text-green-700 border-green-200",
  COMPLETED: "bg-blue-50 text-blue-700 border-blue-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
  NO_SHOW: "bg-slate-50 text-slate-700 border-slate-200",
}

export function BookingManage({ booking, initialAction }: BookingManageProps) {
  const [activeAction, setActiveAction] = useState<"cancel" | "reschedule" | null>(initialAction)
  const [cancelling, setCancelling] = useState(false)
  const [rescheduling, setRescheduling] = useState(false)
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [rescheduleSuccess, setRescheduleSuccess] = useState(false)

  // Reschedule state
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)
  const [loadingSlots, setLoadingSlots] = useState(false)

  const canModify = booking.status === "PENDING" || booking.status === "CONFIRMED"

  function formatTime(time: string): string {
    const [hours, minutes] = time.split(":").map(Number)
    const period = hours >= 12 ? "PM" : "AM"
    const displayHours = hours % 12 || 12
    return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`
  }

  async function handleCancel() {
    setCancelling(true)
    setCancelError(null)
    try {
      const formData = new FormData()
      formData.append("confirmationToken", booking.confirmationToken!)
      const result = await cancelBookingByToken(formData)
      if (result.error) {
        setCancelError(result.error)
      } else {
        // Redirect or show success
        window.location.reload()
      }
    } catch {
      setCancelError("Failed to cancel booking. Please try again.")
    } finally {
      setCancelling(false)
      setShowCancelDialog(false)
    }
  }

  async function handleDateSelect(date: Date | undefined) {
    if (!date) return
    if (isBefore(date, startOfDay(new Date()))) return
    setSelectedDate(date)
    setSelectedSlot(null)

    if (!booking.confirmationToken) return

    setLoadingSlots(true)
    try {
      // We need to get the specialist ID - it's in booking.specialistId
      // We need service duration from the booking
      const result = await getAvailableTimeSlots({
        specialistId: (booking as any).specialistId || "",
        serviceId: (booking as any).serviceId || "",
        date: format(date, "yyyy-MM-dd"),
      })
      if (result.error) {
        setSlots([])
      } else {
        setSlots(result.slots as TimeSlot[])
      }
    } catch {
      setSlots([])
    } finally {
      setLoadingSlots(false)
    }
  }

  async function handleReschedule() {
    if (!selectedDate || !selectedSlot || !booking.confirmationToken) return

    setRescheduling(true)
    try {
      // Calculate end time
      const [hours, minutes] = selectedSlot.split(":").map(Number)
      const startMinutes = hours * 60 + minutes
      const endMinutes = startMinutes + booking.service.durationMinutes
      const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`

      const formData = new FormData()
      formData.append("confirmationToken", booking.confirmationToken)
      formData.append("newDate", format(selectedDate, "yyyy-MM-dd"))
      formData.append("newStartTime", selectedSlot)
      formData.append("newEndTime", endTime)

      const result = await rescheduleBookingByToken(formData)
      if (result.error) {
        setCancelError(result.error)
      } else {
        setRescheduleSuccess(true)
      }
    } catch {
      setCancelError("Failed to reschedule. Please try again.")
    } finally {
      setRescheduling(false)
    }
  }

  const availableSlots = slots.filter((s) => s.available)

  // Success state
  if (rescheduleSuccess) {
    return (
      <div className="text-center py-12 space-y-4">
        <h1 className="text-2xl font-semibold text-slate-900">Booking Updated!</h1>
        <p className="text-slate-500">
          Your appointment has been rescheduled. We&apos;ve sent a confirmation email.
        </p>
        <div className="flex justify-center gap-3 pt-4">
          <Button render={<Link href="/" />} variant="outline">
            Back to Home
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Manage Booking</h1>
        <p className="mt-1 text-slate-500">View and manage your appointment.</p>
      </div>

      {/* Booking details card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Appointment Details</CardTitle>
            <Badge className={STATUS_COLORS[booking.status] || "bg-slate-50 text-slate-700"}>
              {booking.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-500">Service</span>
            <span className="font-medium">{booking.service.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Stylist</span>
            <span className="font-medium">{booking.specialist.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Date</span>
            <span className="font-medium">{format(new Date(booking.date), "EEEE, MMMM d, yyyy")}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Time</span>
            <span className="font-medium">{formatTime(booking.startTime)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      {!canModify ? (
        <div className="bg-slate-50 rounded-lg p-4 text-center">
          <p className="text-slate-600">
            This booking can no longer be modified (status: {booking.status}).
          </p>
        </div>
      ) : (
        <div className="flex gap-3">
          {/* Cancel */}
          <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
            <DialogTrigger>
              <Button variant="destructive" className="bg-red-600 hover:bg-red-700 text-white">
                Cancel Booking
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Cancel Booking</DialogTitle>
                <DialogDescription>
                  Cancel booking: This will cancel the appointment and notify the salon.
                </DialogDescription>
              </DialogHeader>
              {cancelError && (
                <p className="text-sm text-red-600">{cancelError}</p>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
                  Keep Booking
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleCancel}
                  disabled={cancelling}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {cancelling ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                  Confirm Cancellation
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Reschedule */}
          <Button
            variant="outline"
            className="border-violet-600 text-violet-600 hover:bg-violet-50"
            onClick={() => {
              setActiveAction(activeAction === "reschedule" ? null : "reschedule")
              setSelectedDate(undefined)
              setSlots([])
              setSelectedSlot(null)
            }}
          >
            Reschedule
          </Button>
        </div>
      )}

      {/* Reschedule flow */}
      {activeAction === "reschedule" && canModify && (
        <div className="space-y-6 border-t pt-6">
          <h2 className="text-lg font-semibold">Select New Date & Time</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Calendar
              mode="single"
              required={false}
              selected={selectedDate}
              onSelect={handleDateSelect}
              disabled={(date) => isBefore(date, startOfDay(new Date()))}
              className="rounded-md border"
            />

            <div>
              {!selectedDate && (
                <p className="text-sm text-slate-500">Select a date to see available times</p>
              )}

              {selectedDate && loadingSlots && (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
                </div>
              )}

              {selectedDate && !loadingSlots && slots.length === 0 && (
                <p className="text-muted-foreground text-sm">No available time slots for this date.</p>
              )}

              {selectedDate && !loadingSlots && slots.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-slate-700">Available Times</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {availableSlots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => setSelectedSlot(slot.time)}
                        className={`
                          px-3 py-2 rounded-md text-sm font-medium transition-colors
                          ${selectedSlot === slot.time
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
            </div>
          </div>

          {cancelError && <p className="text-sm text-red-600">{cancelError}</p>}

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setActiveAction(null)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReschedule}
              disabled={!selectedDate || !selectedSlot || rescheduling}
              className="bg-violet-600 hover:bg-violet-700 text-white"
            >
              {rescheduling ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Rescheduling...
                </>
              ) : (
                "Confirm Reschedule"
              )}
            </Button>
          </div>
        </div>
      )}

      <div className="pt-4">
        <Button render={<Link href="/" />} variant="ghost" className="text-slate-500">
          Back to Home
        </Button>
      </div>
    </div>
  )
}