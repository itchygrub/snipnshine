import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { CalendarPageClient } from "./calendar-page-client"
import type { BookingWithRelations } from "@/components/admin/bookings/booking-columns"

export default async function CalendarPage() {
  const session = await auth()
  if (!session?.user) {
    redirect("/login")
  }

  // Fetch all bookings for the calendar view
  const bookingsRaw = await prisma.booking.findMany({
    include: {
      client: true,
      service: true,
      specialist: true,
    },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  })

  // Convert Prisma Decimal to number for TypeScript compatibility
  const bookings = bookingsRaw.map((b) => ({
    id: b.id,
    date: b.date,
    startTime: b.startTime,
    endTime: b.endTime,
    status: b.status,
    paymentStatus: b.paymentStatus,
    totalPrice: Number(b.totalPrice),
    notes: b.notes,
    client: {
      firstName: b.client.firstName,
      lastName: b.client.lastName,
      email: b.client.email,
      phone: b.client.phone,
    },
    service: {
      name: b.service.name,
      durationMinutes: b.service.durationMinutes,
      price: Number(b.service.price),
    },
    specialist: {
      name: b.specialist.name,
    },
  })) as BookingWithRelations[]

  return <CalendarPageClient bookings={bookings} />
}