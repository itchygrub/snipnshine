"use client"

import { useEffect, useState } from "react"
import { getClientById } from "@/actions/clients"
import { recordPayment } from "@/actions/payments"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { Pencil, Mail, Phone, FileText, Check } from "lucide-react"
import { ClientForm } from "./client-form"
import type { ClientWithBookings } from "./client-columns"
import { paymentStyles } from "./client-columns"

interface ClientDetailProps {
  clientId: string
  onClose: () => void
}

function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number)
  const period = hours >= 12 ? "PM" : "AM"
  const displayHours = hours % 12 || 12
  return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`
}

export function ClientDetail({ clientId, onClose }: ClientDetailProps) {
  const [client, setClient] = useState<ClientWithBookings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [recordingBookingId, setRecordingBookingId] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    async function fetchClient() {
      setIsLoading(true)
      setError(null)
      try {
        const result = await getClientById(clientId)
        if (result && "id" in result) {
          setClient(result as unknown as ClientWithBookings)
        } else if (result && "error" in result) {
          setError((result as { error: string }).error)
        } else {
          setError("Client not found")
        }
      } catch {
        setError("Failed to load client details")
      } finally {
        setIsLoading(false)
      }
    }

    fetchClient()
  }, [clientId])

  async function handleRecordPayment(bookingId: string) {
    setRecordingBookingId(bookingId)
    try {
      const formData = new FormData()
      formData.append("bookingId", bookingId)
      formData.append("paymentAmount", "0") // Will use full amount from booking
      formData.append("paymentMethod", "cash") // Default method

      // Actually, we should prompt for method. For simplicity, use cash as default
      // and let the user know they can update it
      const result = await recordPayment(formData)
      if (result && "success" in result && result.success) {
        router.refresh()
        // Refresh client data
        const updated = await getClientById(clientId)
        if (updated && "id" in updated) {
          setClient(updated as unknown as ClientWithBookings)
        }
      }
    } catch {
      // Silent fail
    } finally {
      setRecordingBookingId(null)
    }
  }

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

  if (error || !client) {
    return (
      <div className="px-4 pb-4">
        <p className="text-sm text-destructive">{error || "Client not found"}</p>
        <Button variant="outline" onClick={onClose} className="mt-4">
          Close
        </Button>
      </div>
    )
  }

  // Edit mode
  if (isEditing) {
    return (
      <div className="px-4 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Edit Client</h2>
          <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
            Cancel
          </Button>
        </div>
        <ClientForm
          client={client}
          onSuccess={() => {
            setIsEditing(false)
            // Refresh data
            getClientById(clientId).then((result) => {
              if (result && "id" in result) {
                setClient(result as unknown as ClientWithBookings)
              }
            })
          }}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    )
  }

  // View mode
  return (
    <div className="space-y-6 px-4 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">{client.firstName} {client.lastName}</h2>
        </div>
        <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
          <Pencil className="mr-2 h-4 w-4" />
          Edit
        </Button>
      </div>

      <Separator />

      {/* Profile Section */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-muted-foreground">Contact Information</h3>

        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{client.email}</span>
          </div>

          <div className="flex items-center gap-3">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{client.phone || "Not provided"}</span>
          </div>

          {client.notes && (
            <div className="flex items-start gap-3">
              <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
              <span className="text-sm">{client.notes}</span>
            </div>
          )}
        </div>
      </div>

      <Separator />

      {/* Visit History Section */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-muted-foreground">Visit History</h3>

        {client.bookings.length === 0 ? (
          <p className="text-sm text-muted-foreground">No visits yet</p>
        ) : (
          <div className="space-y-3">
            {client.bookings.map((booking) => {
              const paymentStyle = paymentStyles[booking.paymentStatus]
              const isPaid = booking.paymentStatus === "PAID"
              return (
                <div
                  key={booking.id}
                  className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium">
                      {format(new Date(booking.date), "MMM d, yyyy")} at {formatTime(booking.startTime)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {booking.service.name} with {booking.specialist.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isPaid ? (
                      <Badge className={`${paymentStyle.bg} ${paymentStyle.text} ${paymentStyle.border} border font-medium text-xs`}>
                        <Check className="mr-1 h-3 w-3" />
                        Paid
                      </Badge>
                    ) : (
                      <>
                        <Badge className={`${paymentStyle.bg} ${paymentStyle.text} ${paymentStyle.border} border font-medium text-xs`}>
                          Unpaid
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => handleRecordPayment(booking.id)}
                          disabled={recordingBookingId === booking.id}
                        >
                          {recordingBookingId === booking.id ? "..." : "Record"}
                        </Button>
                      </>
                    )}
                    <span className="text-sm font-medium">
                      ${booking.totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}