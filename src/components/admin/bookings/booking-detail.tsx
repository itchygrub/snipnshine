"use client"

import { useEffect, useState } from "react"
import { getBookingById } from "@/actions/bookings"
import { getPaymentHistory } from "@/actions/payments"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { format } from "date-fns"
import { BookingStatusActions } from "./booking-status-actions"
import { PaymentForm } from "@/components/admin/payments/payment-form"
import type { BookingWithRelations } from "./booking-columns"
import type { BookingStatus } from "@prisma/client"

// UI-SPEC Status Badge Colors per 01-UI-SPEC.md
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

function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number)
  const period = hours >= 12 ? "PM" : "AM"
  const displayHours = hours % 12 || 12
  return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`
}

interface BookingDetailProps {
  bookingId: string
  onStatusChange: () => void
}

export function BookingDetail({ bookingId, onStatusChange }: BookingDetailProps) {
  const [booking, setBooking] = useState<BookingWithRelations | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [invoice, setInvoice] = useState<{ paymentMethod: string; paidDate: Date } | null>(null)

  useEffect(() => {
    async function fetchBooking() {
      setIsLoading(true)
      setError(null)
      try {
        const result = await getBookingById(bookingId)
        if (result && "id" in result) {
          // Cast to our expected type (server action returns Prisma types)
          setBooking(result as unknown as BookingWithRelations)
        } else if (result && "error" in result) {
          setError((result as { error: string }).error)
        }
      } catch {
        setError("Failed to load booking details")
      } finally {
        setIsLoading(false)
      }
    }

    fetchBooking()
  }, [bookingId])

  // Fetch invoice info when booking is loaded and paymentStatus is PAID
  useEffect(() => {
    async function fetchInvoice() {
      if (booking?.paymentStatus === "PAID") {
        const invoices = await getPaymentHistory(bookingId)
        if (invoices.length > 0) {
          setInvoice({
            paymentMethod: invoices[0].paymentMethod,
            paidDate: invoices[0].paidDate,
          })
        }
      }
    }

    if (booking) {
      fetchInvoice()
    }
  }, [booking, bookingId])

  if (isLoading) {
    return (
      <div className="space-y-4 px-4 pb-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="px-4 pb-4">
        <p className="text-sm text-destructive">{error || "Booking not found"}</p>
      </div>
    )
  }

  const statusStyle = statusStyles[booking.status]
  const paymentStyle = paymentStyles[booking.paymentStatus]

  return (
    <div className="space-y-6 px-4 pb-4">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold">Booking Details</h2>
        <p className="text-sm text-muted-foreground">
          {format(new Date(booking.date), "EEEE, MMMM d, yyyy")}
        </p>
      </div>

      <Separator />

      {/* Client Info */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Client</h3>
        <div className="space-y-1">
          <p className="font-medium">{booking.client.firstName} {booking.client.lastName}</p>
          <p className="text-sm text-muted-foreground">{booking.client.email}</p>
          {booking.client.phone && (
            <p className="text-sm text-muted-foreground">{booking.client.phone}</p>
          )}
        </div>
      </div>

      <Separator />

      {/* Booking Info */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Appointment</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Service</p>
            <p className="font-medium">{booking.service.name}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Specialist</p>
            <p className="font-medium">{booking.specialist.name}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Date</p>
            <p className="font-medium">{format(new Date(booking.date), "MMM d, yyyy")}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Time</p>
            <p className="font-medium">{formatTime(booking.startTime)} – {formatTime(booking.endTime)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Duration</p>
            <p className="font-medium">{booking.service.durationMinutes} min</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Price</p>
            <p className="font-medium">${Number(booking.totalPrice).toFixed(2)}</p>
          </div>
        </div>
      </div>

      <Separator />

      {/* Status */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Status</h3>
        <div className="flex items-center gap-3">
          <Badge className={`${statusStyle.bg} ${statusStyle.text} ${statusStyle.border} border font-medium text-sm`}>
            {booking.status.charAt(0) + booking.status.slice(1).toLowerCase().replace("_", " ")}
          </Badge>
          <Badge className={`${paymentStyle.bg} ${paymentStyle.text} ${paymentStyle.border} border font-medium text-sm`}>
            {booking.paymentStatus.charAt(0) + booking.paymentStatus.slice(1).toLowerCase()}
          </Badge>
        </div>

        {/* Payment Recording */}
        {booking.paymentStatus === "PAID" && invoice ? (
          <p className="text-sm text-green-600 mt-2">
            Paid on {format(new Date(invoice.paidDate), "MMM d, yyyy")} via {invoice.paymentMethod}
          </p>
        ) : booking.paymentStatus !== "PAID" ? (
          <div className="mt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPaymentForm(true)}
            >
              Record Payment
            </Button>
            {showPaymentForm && (
              <PaymentForm
                bookingId={booking.id}
                currentAmount={Number(booking.totalPrice)}
                onSuccess={() => {
                  setShowPaymentForm(false)
                  onStatusChange()
                }}
                onCancel={() => setShowPaymentForm(false)}
              />
            )}
          </div>
        ) : null}
      </div>

      {/* Notes */}
      {booking.notes && (
        <>
          <Separator />
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">Notes</h3>
            <p className="text-sm">{booking.notes}</p>
          </div>
        </>
      )}

      {/* Confirmation Token */}
      {booking.confirmationToken && (
        <>
          <Separator />
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">Confirmation Token</h3>
            <p className="text-sm font-mono text-muted-foreground">{booking.confirmationToken}</p>
          </div>
        </>
      )}

      <Separator />

      {/* Status Change Actions */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Actions</h3>
        <BookingStatusActions
          bookingId={booking.id}
          currentStatus={booking.status}
          onStatusChange={onStatusChange}
        />
      </div>
    </div>
  )
}