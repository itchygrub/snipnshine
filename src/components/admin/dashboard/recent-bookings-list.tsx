"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { BookingDetail } from "@/components/admin/bookings/booking-detail"
import { statusStyles } from "@/components/admin/bookings/booking-columns"
import { Eye, Check, X } from "lucide-react"
import { format } from "date-fns"
import Link from "next/link"
import type { BookingStatus } from "@prisma/client"
import { updateBookingStatus } from "@/actions/bookings"

export type RecentBooking = {
  id: string
  date: Date
  startTime: string
  endTime: string
  status: BookingStatus
  totalPrice: number
  client: {
    firstName: string
    lastName: string
    email: string
  }
  service: {
    name: string
  }
  specialist: {
    name: string
  }
}

function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number)
  const period = hours >= 12 ? "PM" : "AM"
  const displayHours = hours % 12 || 12
  return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`
}

interface RecentBookingsListProps {
  bookings: RecentBooking[]
}

export function RecentBookingsList({ bookings }: RecentBookingsListProps) {
  const router = useRouter()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)

  function handleView(bookingId: string) {
    setSelectedBookingId(bookingId)
    setSheetOpen(true)
  }

  function handleSheetClose() {
    setSheetOpen(false)
    setSelectedBookingId(null)
  }

  async function handleStatusChange(bookingId: string, newStatus: "CONFIRMED" | "CANCELLED") {
    const formData = new FormData()
    formData.append("bookingId", bookingId)
    formData.append("newStatus", newStatus)
    await updateBookingStatus(formData)
    router.refresh()
  }

  return (
    <>
      <Card className="bg-white border border-slate-200 rounded-xl">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle>Recent Bookings</CardTitle>
            <Link
              href="/admin/bookings"
              className="text-sm text-violet-600 hover:text-violet-700 font-medium"
            >
              View All
            </Link>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {bookings.length === 0 ? (
            <div className="px-6 pb-6 text-center text-slate-500">
              No bookings yet
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {bookings.map((booking) => {
                const statusStyle = statusStyles[booking.status]
                return (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors"
                  >
                    {/* Client + Service info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 truncate">
                        {booking.client.firstName} {booking.client.lastName}
                      </p>
                      <p className="text-sm text-slate-500 truncate">
                        {booking.service.name} with {booking.specialist.name}
                      </p>
                    </div>

                    {/* Date + Time */}
                    <div className="hidden sm:block px-4 min-w-[140px]">
                      <p className="text-sm text-slate-700">
                        {format(new Date(booking.date), "MMM d, yyyy")}
                      </p>
                      <p className="text-sm text-slate-500">
                        {formatTime(booking.startTime)}
                      </p>
                    </div>

                    {/* Status Badge */}
                    <div className="px-4">
                      <Badge className={`${statusStyle.bg} ${statusStyle.text} ${statusStyle.border} border font-medium`}>
                        {booking.status.charAt(0) + booking.status.slice(1).toLowerCase().replace("_", " ")}
                      </Badge>
                    </div>

                    {/* Price */}
                    <div className="hidden md:block px-4 min-w-[80px] text-right">
                      <p className="text-sm font-medium text-slate-700">
                        ${Number(booking.totalPrice).toFixed(2)}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pl-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleView(booking.id)}
                        className="h-8 px-2"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {booking.status === "PENDING" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStatusChange(booking.id, "CONFIRMED")}
                          className="h-8 px-2 text-green-600 hover:text-green-700 hover:bg-green-50"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      )}
                      {(booking.status === "PENDING" || booking.status === "CONFIRMED") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleStatusChange(booking.id, "CANCELLED")}
                          className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Sheet open={sheetOpen} onOpenChange={(open) => {
        if (!open) handleSheetClose()
      }}>
        <SheetContent side="right" className="sm:max-w-lg overflow-y-auto">
          {selectedBookingId && (
            <BookingDetail
              bookingId={selectedBookingId}
              onStatusChange={() => router.refresh()}
            />
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}