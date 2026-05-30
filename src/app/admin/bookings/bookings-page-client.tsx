"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { DataTable } from "@/components/shared/data-table"
import { bookingColumns, type BookingWithRelations } from "@/components/admin/bookings/booking-columns"
import { BookingDetail } from "@/components/admin/bookings/booking-detail"
import { Sheet, SheetContent } from "@/components/ui/sheet"

interface BookingsPageClientProps {
  bookings: BookingWithRelations[]
}

export function BookingsPageClient({ bookings }: BookingsPageClientProps) {
  const router = useRouter()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)

  function handleView(bookingId: string) {
    setSelectedBookingId(bookingId)
    setSheetOpen(true)
  }

  function handleStatusChange() {
    router.refresh()
  }

  function handleSheetClose() {
    setSheetOpen(false)
    setSelectedBookingId(null)
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Bookings</h1>
      </div>

      <DataTable
        columns={bookingColumns({
          onView: handleView,
          onStatusChange: handleStatusChange,
        })}
        data={bookings}
        searchKey="clientName"
        searchPlaceholder="Search by client name..."
      />

      <Sheet open={sheetOpen} onOpenChange={(open) => {
        if (!open) handleSheetClose()
      }}>
        <SheetContent side="right" className="sm:max-w-lg overflow-y-auto">
          {selectedBookingId && (
            <BookingDetail
              bookingId={selectedBookingId}
              onStatusChange={handleStatusChange}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}