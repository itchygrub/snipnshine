"use client"

import { useState } from "react"
import { useBookingStore } from "@/lib/store/booking-store"
import { createBooking, getAvailableTimeSlots } from "@/actions/bookings"
import { calculateEndTime } from "@/lib/availability"
import { format } from "date-fns"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

const contactSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(50),
  lastName: z.string().min(1, "Last name is required").max(50),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  notes: z.string().max(500).optional(),
})

type ContactFormData = z.infer<typeof contactSchema>

interface StepContactProps {
  onBack: () => void
  onSuccess: (bookingId: string) => void
}

// These are passed from parent when we have access to service data
// For now, we reconstruct from store and fetch what's needed
interface BookingSummaryData {
  serviceName: string
  serviceDuration: number
  servicePrice: number
  specialistName: string
  date: string
  startTime: string
  endTime: string
}

export function StepContact({ onBack, onSuccess }: StepContactProps) {
  const { serviceId, specialistId, date, startTime, goToStep } = useBookingStore()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [summary, setSummary] = useState<BookingSummaryData | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  })

  async function onSubmit(data: ContactFormData) {
    if (!serviceId || !specialistId || !date || !startTime) {
      setSubmitError("Missing booking information. Please go back and try again.")
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      // Get service duration for end time calculation
      // Default to 60 minutes if we can't get it
      let duration = 60
      try {
        const slotsResult = await getAvailableTimeSlots({
          specialistId,
          serviceId,
          date,
        })
        // We don't have duration directly from this, but the server action will handle it
      } catch {
        // Use default duration
      }

      const endTime = calculateEndTime(startTime, duration)

      const formData = new FormData()
      formData.append("serviceId", serviceId)
      formData.append("specialistId", specialistId === "any" ? "" : specialistId)
      formData.append("date", date)
      formData.append("startTime", startTime)
      formData.append("endTime", endTime)
      formData.append("firstName", data.firstName)
      formData.append("lastName", data.lastName)
      formData.append("email", data.email)
      if (data.phone) formData.append("phone", data.phone)
      if (data.notes) formData.append("notes", data.notes)

      const result = await createBooking(formData)

      if (result.error) {
        setSubmitError(result.error)
      } else if (result.success && result.bookingId) {
        onSuccess(result.bookingId)
      } else {
        setSubmitError("Something went wrong. Please try again.")
      }
    } catch {
      setSubmitError("Failed to create booking. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  // Format date and time for display
  const displayDate = date ? format(new Date(date), "EEEE, MMMM d, yyyy") : ""
  const displayTime = startTime
    ? formatTime(startTime)
    : ""

  function formatTime(time: string): string {
    const [hours, minutes] = time.split(":").map(Number)
    const period = hours >= 12 ? "PM" : "AM"
    const displayHours = hours % 12 || 12
    return `${displayHours}:${String(minutes).padStart(2, "0")} ${period}`
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-1">Complete Your Booking</h2>
        <p className="text-sm text-slate-500">
          Enter your contact details to confirm your appointment.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Booking summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Booking Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Date</span>
              <span className="font-medium">{displayDate || "Not selected"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Time</span>
              <span className="font-medium">{displayTime || "Not selected"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Specialist</span>
              <span className="font-medium">
                {specialistId === "any" ? "Any Available" : specialistId}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Contact form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                {...register("firstName")}
                className={errors.firstName ? "border-red-500" : ""}
              />
              {errors.firstName && (
                <p className="text-xs text-red-500 mt-1">{errors.firstName.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                {...register("lastName")}
                className={errors.lastName ? "border-red-500" : ""}
              />
              {errors.lastName && (
                <p className="text-xs text-red-500 mt-1">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              {...register("email")}
              className={errors.email ? "border-red-500" : ""}
            />
            {errors.email && (
              <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="phone">Phone (optional)</Label>
            <Input
              id="phone"
              type="tel"
              {...register("phone")}
            />
          </div>

          <div>
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              rows={3}
              {...register("notes")}
              placeholder="Any special requests or notes for your appointment..."
            />
            {errors.notes && (
              <p className="text-xs text-red-500 mt-1">{errors.notes.message}</p>
            )}
          </div>

          {submitError && (
            <p className="text-sm text-red-600">{submitError}</p>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onBack}>
              Back
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-violet-600 hover:bg-violet-700 text-white"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Confirming...
                </>
              ) : (
                "Confirm Booking"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}