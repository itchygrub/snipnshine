"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { updateBookingStatus } from "@/actions/bookings"
import { useRouter } from "next/navigation"
import type { BookingWithRelations } from "@/components/admin/bookings/booking-columns"
import type { BookingStatus } from "@prisma/client"
import { Check, X, Loader2 } from "lucide-react"

interface BookingPopoverProps {
  booking: BookingWithRelations
  children?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onStatusChange?: () => void
}

// Status styles matching the UI spec
const statusStyles: Record<BookingStatus, { bg: string; text: string; border: string }> = {
  PENDING: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  CONFIRMED: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200" },
  COMPLETED: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  CANCELLED: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
  NO_SHOW: { bg: "bg-slate-50", text: "text-slate-700", border: "border-slate-200" },
}

const paymentStyles: Record<string, { bg: string; text: string; border: string }> = {
  UNPAID: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  PAID: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200" },
  PARTIAL: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  REFUNDED: { bg: "bg-slate-50", text: "text-slate-700", border: "border-slate-200" },
}

// Valid status transitions per booking-status-actions pattern
const VALID_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED", "NO_SHOW"],
  CONFIRMED: ["COMPLETED", "CANCELLED", "NO_SHOW"],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: ["CONFIRMED"],
}

function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number)
  const period = hours >= 12 ? "PM" : "AM"
  const displayHours = hours % 12 || 12
  return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`
}

function getStatusLabel(status: BookingStatus): string {
  switch (status) {
    case "CONFIRMED": return "Confirm"
    case "COMPLETED": return "Mark Completed"
    case "CANCELLED": return "Cancel"
    case "NO_SHOW": return "Mark No-show"
    default: return status.charAt(0) + status.slice(1).toLowerCase()
  }
}

function getStatusIcon(status: BookingStatus) {
  switch (status) {
    case "CONFIRMED": return <Check className="mr-1.5 h-4 w-4 text-green-600" />
    case "COMPLETED": return <Check className="mr-1.5 h-4 w-4 text-blue-600" />
    case "CANCELLED": return <X className="mr-1.5 h-4 w-4 text-red-600" />
    case "NO_SHOW": return <X className="mr-1.5 h-4 w-4 text-slate-600" />
    default: return null
  }
}

function getStatusColor(status: BookingStatus): string {
  switch (status) {
    case "CONFIRMED": return "text-green-600 hover:bg-green-50"
    case "COMPLETED": return "text-blue-600 hover:bg-blue-50"
    case "CANCELLED": return "text-red-600 hover:bg-red-50"
    case "NO_SHOW": return "text-slate-600 hover:bg-slate-50"
    default: return ""
  }
}

export function BookingPopover({
  booking,
  children,
  open,
  onOpenChange,
  onStatusChange,
}: BookingPopoverProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)

  async function handleStatusChange(newStatus: BookingStatus) {
    if (newStatus === "CANCELLED") {
      setShowCancelConfirm(true)
      return
    }
    await performStatusChange(newStatus)
  }

  async function performStatusChange(newStatus: BookingStatus) {
    setIsLoading(true)
    try {
      const formData = new FormData()
      formData.append("bookingId", booking.id)
      formData.append("newStatus", newStatus)
      await updateBookingStatus(formData)
      onOpenChange?.(false)
      onStatusChange?.()
    } finally {
      setIsLoading(false)
      setShowCancelConfirm(false)
    }
  }

  const statusStyle = statusStyles[booking.status]
  const paymentStyle = paymentStyles[booking.paymentStatus] ?? paymentStyles["UNPAID"]
  const validTransitions = VALID_TRANSITIONS[booking.status] ?? []

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="sm" className="w-full justify-start">
            {children}
          </Button>
        }
      />
      <PopoverContent align="start" side="right" className="w-80 p-0">
        <div className="flex flex-col">
          {/* Header */}
          <div className="px-4 pt-4 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Booking Details</h2>
            <p className="text-sm text-muted-foreground">
              {format(new Date(booking.date), "EEEE, MMMM d, yyyy")}
            </p>
          </div>

          <Separator />

          {/* Client Info */}
          <div className="px-4 py-3 space-y-1">
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Client</h3>
            <p className="font-medium text-sm">
              {booking.client.firstName} {booking.client.lastName}
            </p>
            <p className="text-sm text-muted-foreground">{booking.client.email}</p>
            {booking.client.phone && (
              <p className="text-sm text-muted-foreground">{booking.client.phone}</p>
            )}
          </div>

          <Separator />

          {/* Appointment Info */}
          <div className="px-4 py-3 space-y-2">
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Appointment</h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              <div>
                <p className="text-xs text-muted-foreground">Service</p>
                <p className="text-sm font-medium">{booking.service.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Specialist</p>
                <p className="text-sm font-medium">{booking.specialist.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Time</p>
                <p className="text-sm font-medium">
                  {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Duration</p>
                <p className="text-sm font-medium">{booking.service.durationMinutes} min</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Price</p>
                <p className="text-sm font-medium">${Number(booking.totalPrice).toFixed(2)}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Status */}
          <div className="px-4 py-3">
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Status</h3>
            <div className="flex items-center gap-2">
              <Badge
                className={`${statusStyle.bg} ${statusStyle.text} ${statusStyle.border} border font-medium text-xs`}
              >
                {booking.status.charAt(0) + booking.status.slice(1).toLowerCase().replace("_", " ")}
              </Badge>
              <Badge
                className={`${paymentStyle.bg} ${paymentStyle.text} ${paymentStyle.border} border font-medium text-xs`}
              >
                {booking.paymentStatus.charAt(0) + booking.paymentStatus.slice(1).toLowerCase()}
              </Badge>
            </div>
          </div>

          {/* Notes */}
          {booking.notes && (
            <>
              <Separator />
              <div className="px-4 py-3 space-y-1">
                <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Notes</h3>
                <p className="text-sm">{booking.notes}</p>
              </div>
            </>
          )}

          <Separator />

          {/* Actions */}
          <div className="px-4 py-3">
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Actions</h3>
            <div className="flex flex-wrap gap-2">
              {validTransitions.map((status) => (
                <Button
                  key={status}
                  variant="outline"
                  size="sm"
                  onClick={() => handleStatusChange(status)}
                  disabled={isLoading}
                  className={cn("text-xs", getStatusColor(status))}
                >
                  {isLoading ? (
                    <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                  ) : (
                    getStatusIcon(status)
                  )}
                  {getStatusLabel(status)}
                </Button>
              ))}
              {validTransitions.length === 0 && (
                <p className="text-sm text-muted-foreground">No actions available</p>
              )}
            </div>
          </div>

          {/* Cancel Confirmation */}
          {showCancelConfirm && (
            <>
              <Separator />
              <div className="px-4 py-3 bg-red-50 space-y-2">
                <p className="text-sm font-medium text-red-700">
                  Cancel this booking?
                </p>
                <p className="text-xs text-red-600">
                  This will cancel the appointment and notify the client.
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCancelConfirm(false)}
                    className="text-xs"
                  >
                    Keep Booking
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => performStatusChange("CANCELLED")}
                    disabled={isLoading}
                    className="text-xs"
                  >
                    Cancel Booking
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}