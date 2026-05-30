"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { updateBookingStatus } from "@/actions/bookings"
import { isValidStatusTransition, VALID_TRANSITIONS } from "@/lib/validations/bookings"
import type { BookingStatus } from "@prisma/client"
import { Check, X, AlertCircle } from "lucide-react"

interface BookingStatusActionsProps {
  bookingId: string
  currentStatus: BookingStatus
  onStatusChange: () => void
}

export function BookingStatusActions({ bookingId, currentStatus, onStatusChange }: BookingStatusActionsProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false)

  async function handleStatusChange(newStatus: BookingStatus) {
    // Cancel requires confirmation dialog per UI-SPEC Copywriting
    if (newStatus === "CANCELLED") {
      setConfirmCancelOpen(true)
      return
    }

    await performStatusChange(newStatus)
  }

  async function performStatusChange(newStatus: BookingStatus) {
    setIsLoading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("bookingId", bookingId)
      formData.append("newStatus", newStatus)

      const result = await updateBookingStatus(formData)

      if (result.error) {
        setError(result.error)
      } else {
        onStatusChange()
      }
    } catch {
      setError("Failed to update status. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const validTransitions = VALID_TRANSITIONS[currentStatus] || []

  // Terminal states show no actions
  if (validTransitions.length === 0) {
    return (
      <DropdownMenuItem disabled>
        <AlertCircle className="mr-2 h-4 w-4" />
        No actions available
      </DropdownMenuItem>
    )
  }

  return (
    <>
      {validTransitions.map((status) => {
        const label = getStatusActionLabel(status)
        const icon = getStatusActionIcon(status)

        return (
          <DropdownMenuItem
            key={status}
            onClick={() => handleStatusChange(status)}
            disabled={isLoading}
          >
            {icon}
            <span className={getStatusColorClass(status)}>{label}</span>
          </DropdownMenuItem>
        )
      })}

      {error && (
        <DropdownMenuItem disabled className="text-destructive">
          <X className="mr-2 h-4 w-4" />
          {error}
        </DropdownMenuItem>
      )}

      {/* Cancel Confirmation Dialog per UI-SPEC Copywriting */}
      <Dialog open={confirmCancelOpen} onOpenChange={setConfirmCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Booking</DialogTitle>
            <DialogDescription>
              Cancel booking: This will cancel the appointment and notify the client.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmCancelOpen(false)}>
              Keep Booking
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setConfirmCancelOpen(false)
                performStatusChange("CANCELLED")
              }}
              disabled={isLoading}
            >
              Cancel Booking
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

function getStatusActionLabel(status: BookingStatus): string {
  switch (status) {
    case "CONFIRMED":
      return "Confirm"
    case "COMPLETED":
      return "Mark Completed"
    case "CANCELLED":
      return "Cancel"
    case "NO_SHOW":
      return "Mark No-show"
    default:
      return status.charAt(0) + status.slice(1).toLowerCase()
  }
}

function getStatusActionIcon(status: BookingStatus) {
  switch (status) {
    case "CONFIRMED":
      return <Check className="mr-2 h-4 w-4 text-green-600" />
    case "COMPLETED":
      return <Check className="mr-2 h-4 w-4 text-blue-600" />
    case "CANCELLED":
      return <X className="mr-2 h-4 w-4 text-red-600" />
    case "NO_SHOW":
      return <AlertCircle className="mr-2 h-4 w-4 text-slate-600" />
    default:
      return null
  }
}

function getStatusColorClass(status: BookingStatus): string {
  switch (status) {
    case "CONFIRMED":
      return "text-green-600"
    case "COMPLETED":
      return "text-blue-600"
    case "CANCELLED":
      return "text-red-600"
    case "NO_SHOW":
      return "text-slate-600"
    default:
      return ""
  }
}