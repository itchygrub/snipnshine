"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import {
  bookingSchema,
  statusChangeSchema,
  cancelBookingSchema,
  rescheduleBookingSchema,
  isValidStatusTransition,
} from "@/lib/validations/bookings"
import { getAvailableSlots, calculateEndTime } from "@/lib/availability"
import { sendBookingConfirmation, sendBookingCancellation, sendBookingRescheduled, sendBookingNotificationToAdmin, sendReviewRequest } from "@/lib/email"
import { scheduleRemindersForBooking, cancelRemindersForBooking } from "@/actions/reminders"
import { requireAuth } from "@/lib/auth"
import crypto from "crypto"
import type { WorkingHours } from "@/lib/availability"
import { startOfDay, endOfDay } from "date-fns"

// =============================================================================
// PUBLIC ACTIONS (No auth required)
// =============================================================================

/**
 * Get specialists that offer a specific service
 */
export async function getAvailableSpecialists(serviceId: string) {
  const specialists = await prisma.specialist.findMany({
    where: {
      services: {
        some: { serviceId },
      },
      isActive: true,
    },
    include: {
      services: {
        include: {
          service: true,
        },
      },
    },
    orderBy: { name: "asc" },
  })

  return specialists
}

/**
 * Get available time slots for a specialist on a specific date
 */
export async function getAvailableTimeSlots(params: {
  specialistId: string
  serviceId: string
  date: string
}) {
  const { specialistId, serviceId, date } = params

  // Fetch specialist working hours
  const specialist = await prisma.specialist.findUnique({
    where: { id: specialistId },
    select: { name: true, workingHours: true },
  })

  if (!specialist) {
    return { error: "Specialist not found", slots: [], specialistName: "" }
  }

  // Fetch service duration
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
    select: { name: true, durationMinutes: true },
  })

  if (!service) {
    return { error: "Service not found", slots: [], specialistName: specialist.name }
  }

  // Fetch existing bookings for this specialist on this date
  const existingBookings = await prisma.booking.findMany({
    where: {
      specialistId,
      date: new Date(date),
      status: {
        notIn: ["CANCELLED"],
      },
    },
    select: {
      startTime: true,
      endTime: true,
    },
  })

  // Calculate available slots using the pure function
  const slots = getAvailableSlots({
    date: new Date(date),
    workingHours: specialist.workingHours as WorkingHours,
    serviceDuration: service.durationMinutes,
    existingBookings,
  })

  return {
    slots,
    specialistName: specialist.name,
    serviceName: service.name,
  }
}

/**
 * Create a new booking (public - no auth required)
 * Uses Prisma $transaction for atomic client upsert + booking creation
 */
export async function createBooking(formData: FormData) {
  const raw = {
    serviceId: formData.get("serviceId") as string,
    specialistId: formData.get("specialistId") as string,
    date: formData.get("date") as string,
    startTime: formData.get("startTime") as string,
    endTime: formData.get("endTime") as string,
    firstName: formData.get("firstName") as string,
    lastName: formData.get("lastName") as string,
    email: formData.get("email") as string,
    phone: (formData.get("phone") as string) || null,
    notes: (formData.get("notes") as string) || null,
  }

  let data
  try {
    data = bookingSchema.parse(raw)
  } catch (error) {
    return { error: "Invalid booking data. Please check your inputs." }
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Auto-create or find client (D-08: Client auto-creation via upsert)
      const client = await tx.client.upsert({
        where: { email: data.email },
        update: {
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
        },
        create: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
        },
      })

      // 2. Get service for price and duration
      const service = await tx.service.findUniqueOrThrow({
        where: { id: data.serviceId },
      })

      // 3. Server-side re-validation of time slot availability (Anti-Pattern 5)
      const specialist = await tx.specialist.findUnique({
        where: { id: data.specialistId },
      })

      if (!specialist) {
        throw new Error("Specialist not found")
      }

      // Re-check availability inside transaction
      const existingBookings = await tx.booking.findMany({
        where: {
          specialistId: data.specialistId,
          date: new Date(data.date),
          status: { notIn: ["CANCELLED"] },
        },
        select: { startTime: true, endTime: true },
      })

      const slots = getAvailableSlots({
        date: new Date(data.date),
        workingHours: specialist.workingHours as WorkingHours,
        serviceDuration: service.durationMinutes,
        existingBookings,
      })

      const requestedSlot = slots.find((s) => s.time === data.startTime)
      if (!requestedSlot || !requestedSlot.available) {
        throw new Error("This time slot is no longer available. Please select a different time.")
      }

      // 4. Generate confirmation token (D-05: crypto.randomUUID)
      const confirmationToken = crypto.randomUUID()

      // 5. Create booking
      const booking = await tx.booking.create({
        data: {
          clientId: client.id,
          specialistId: data.specialistId,
          serviceId: data.serviceId,
          date: new Date(data.date),
          startTime: data.startTime,
          endTime: data.endTime,
          status: "PENDING",
          paymentStatus: "UNPAID",
          totalPrice: service.price,
          notes: data.notes,
          confirmationToken,
        },
        include: {
          service: true,
          specialist: true,
          client: true,
        },
      })

      return booking
    })

    // 6. Send confirmation email fire-and-forget (Anti-Pattern 2)
    sendBookingConfirmation({
      id: result.id,
      confirmationToken: result.confirmationToken!,
      date: result.date,
      startTime: result.startTime,
      endTime: result.endTime,
      service: {
        name: result.service.name,
        price: Number(result.service.price),
        durationMinutes: result.service.durationMinutes,
      },
      specialist: {
        name: result.specialist.name,
      },
      client: {
        firstName: result.client.firstName,
        lastName: result.client.lastName,
        email: result.client.email,
      },
    }).catch((err) => {
      console.error("Failed to send booking confirmation email:", err)
    })

    // 7. Send admin notification email fire-and-forget (BOOK-03)
    sendBookingNotificationToAdmin({
      id: result.id,
      confirmationToken: result.confirmationToken!,
      date: result.date,
      startTime: result.startTime,
      endTime: result.endTime,
      service: {
        name: result.service.name,
        price: Number(result.service.price),
        durationMinutes: result.service.durationMinutes,
      },
      specialist: {
        name: result.specialist.name,
      },
      client: {
        firstName: result.client.firstName,
        lastName: result.client.lastName,
        email: result.client.email,
        phone: result.client.phone,
      },
    }).catch((err) => {
      console.error("Failed to send admin booking notification email:", err)
    })

    // 8. Revalidate admin bookings page
    revalidatePath("/admin/bookings")

    // 9. Schedule appointment reminder (24 hours before) — fire-and-forget
    scheduleRemindersForBooking(result.id, result.date, result.startTime).catch((err) => {
      console.error("Failed to schedule reminder:", err)
    })

    return {
      success: true,
      bookingId: result.id,
      confirmationToken: result.confirmationToken,
    }
  } catch (error) {
    if (error instanceof Error) {
      return { error: error.message }
    }
    return { error: "Failed to create booking. Please try again." }
  }
}

/**
 * Get booking by confirmation token (public - no auth required)
 */
export async function getBookingByToken(confirmationToken: string) {
  const booking = await prisma.booking.findUnique({
    where: { confirmationToken },
    include: {
      service: true,
      specialist: true,
      client: true,
    },
  })

  return booking
}

/**
 * Cancel a booking by confirmation token (public - no auth required)
 */
export async function cancelBookingByToken(formData: FormData) {
  const raw = {
    confirmationToken: formData.get("confirmationToken") as string,
    reason: (formData.get("reason") as string) || null,
  }

  let data
  try {
    data = cancelBookingSchema.parse(raw)
  } catch (error) {
    return { error: "Invalid cancellation data." }
  }

  // Fetch booking by token
  const booking = await prisma.booking.findUnique({
    where: { confirmationToken: data.confirmationToken },
    include: {
      service: true,
      specialist: true,
      client: true,
    },
  })

  if (!booking) {
    return { error: "Booking not found." }
  }

  // Can only cancel PENDING or CONFIRMED bookings (per D-07)
  if (booking.status !== "PENDING" && booking.status !== "CONFIRMED") {
    return { error: "This booking cannot be cancelled in its current status." }
  }

  // Update booking status to CANCELLED
  await prisma.booking.update({
    where: { id: booking.id },
    data: { status: "CANCELLED" },
  })

  // Send cancellation email fire-and-forget
  sendBookingCancellation({
    id: booking.id,
    confirmationToken: booking.confirmationToken!,
    date: booking.date,
    startTime: booking.startTime,
    endTime: booking.endTime,
    service: {
      name: booking.service.name,
      price: Number(booking.service.price),
      durationMinutes: booking.service.durationMinutes,
    },
    specialist: {
      name: booking.specialist.name,
    },
    client: {
      firstName: booking.client.firstName,
      lastName: booking.client.lastName,
      email: booking.client.email,
    },
  }).catch((err) => {
    console.error("Failed to send cancellation email:", err)
  })

  revalidatePath("/admin/bookings")
  return { success: true }
}

/**
 * Reschedule a booking by confirmation token (public - no auth required)
 */
export async function rescheduleBookingByToken(formData: FormData) {
  const raw = {
    confirmationToken: formData.get("confirmationToken") as string,
    newDate: formData.get("newDate") as string,
    newStartTime: formData.get("newStartTime") as string,
    newEndTime: formData.get("newEndTime") as string,
  }

  let data
  try {
    data = rescheduleBookingSchema.parse(raw)
  } catch (error) {
    return { error: "Invalid reschedule data." }
  }

  // Fetch booking by token
  const booking = await prisma.booking.findUnique({
    where: { confirmationToken: data.confirmationToken },
    include: {
      service: true,
      specialist: true,
      client: true,
    },
  })

  if (!booking) {
    return { error: "Booking not found." }
  }

  // Can only reschedule PENDING or CONFIRMED bookings (per D-07)
  if (booking.status !== "PENDING" && booking.status !== "CONFIRMED") {
    return { error: "This booking cannot be rescheduled in its current status." }
  }

  // Server-side re-validation of new time slot availability (Anti-Pattern 5)
  const specialist = await prisma.specialist.findUnique({
    where: { id: booking.specialistId },
  })

  if (!specialist) {
    return { error: "Specialist not found." }
  }

  // Check availability for new date/time
  const existingBookings = await prisma.booking.findMany({
    where: {
      specialistId: booking.specialistId,
      date: new Date(data.newDate),
      status: { notIn: ["CANCELLED"] },
      id: { not: booking.id }, // Exclude current booking
    },
    select: { startTime: true, endTime: true },
  })

  const slots = getAvailableSlots({
    date: new Date(data.newDate),
    workingHours: specialist.workingHours as WorkingHours,
    serviceDuration: booking.service.durationMinutes,
    existingBookings,
  })

  const requestedSlot = slots.find((s) => s.time === data.newStartTime)
  if (!requestedSlot || !requestedSlot.available) {
    return { error: "The requested time slot is no longer available. Please select a different time." }
  }

  // Update booking
  await prisma.booking.update({
    where: { id: booking.id },
    data: {
      date: new Date(data.newDate),
      startTime: data.newStartTime,
      endTime: data.newEndTime,
    },
  })

  // Send rescheduled email fire-and-forget
  sendBookingRescheduled({
    id: booking.id,
    confirmationToken: booking.confirmationToken!,
    date: new Date(data.newDate),
    startTime: data.newStartTime,
    endTime: data.newEndTime,
    service: {
      name: booking.service.name,
      price: Number(booking.service.price),
      durationMinutes: booking.service.durationMinutes,
    },
    specialist: {
      name: booking.specialist.name,
    },
    client: {
      firstName: booking.client.firstName,
      lastName: booking.client.lastName,
      email: booking.client.email,
    },
  }).catch((err) => {
    console.error("Failed to send rescheduled email:", err)
  })

  revalidatePath("/admin/bookings")
  return { success: true }
}

// =============================================================================
// ADMIN ACTIONS (Auth required)
// =============================================================================

/**
 * Get all bookings (admin only)
 */
export async function getBookings() {
  await requireAuth()

  return prisma.booking.findMany({
    include: {
      client: true,
      service: true,
      specialist: true,
    },
    orderBy: { date: "desc" },
  })
}

/**
 * Get single booking by ID (admin only)
 */
export async function getBookingById(id: string) {
  await requireAuth()

  return prisma.booking.findUnique({
    where: { id },
    include: {
      client: true,
      service: true,
      specialist: true,
    },
  })
}

/**
 * Update booking status (admin only)
 * Validates status transitions per D-07
 */
export async function updateBookingStatus(formData: FormData) {
  await requireAuth()

  const raw = {
    bookingId: formData.get("bookingId") as string,
    newStatus: formData.get("newStatus") as string,
  }

  let data
  try {
    data = statusChangeSchema.parse(raw)
  } catch (error) {
    return { error: "Invalid status change data." }
  }

  // Fetch current booking with relations for email
  const booking = await prisma.booking.findUnique({
    where: { id: data.bookingId },
    include: {
      service: true,
      specialist: true,
      client: true,
    },
  })

  if (!booking) {
    return { error: "Booking not found." }
  }

  // Validate status transition (per D-07)
  if (!isValidStatusTransition(booking.status, data.newStatus as any)) {
    return {
      error: `Invalid status transition from ${booking.status} to ${data.newStatus}.`,
    }
  }

  // Update status
  await prisma.booking.update({
    where: { id: data.bookingId },
    data: { status: data.newStatus as any },
  })

  // Cancel pending reminders when booking is cancelled or completed
  if (data.newStatus === "CANCELLED" || data.newStatus === "COMPLETED") {
    cancelRemindersForBooking(data.bookingId).catch((err) => {
      console.error("Failed to cancel reminders:", err)
    })
  }

  // Send review request email when booking is completed
  if (data.newStatus === "COMPLETED") {
    sendReviewRequest({
      id: booking.id,
      confirmationToken: booking.confirmationToken!,
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime,
      service: {
        name: booking.service.name,
        price: Number(booking.service.price),
        durationMinutes: booking.service.durationMinutes,
      },
      specialist: {
        name: booking.specialist.name,
      },
      client: {
        firstName: booking.client.firstName,
        lastName: booking.client.lastName,
        email: booking.client.email,
      },
    }).catch((err) => {
      console.error("Failed to send review request:", err)
    })
  }

  revalidatePath("/admin/bookings")
  return { success: true }
}

/**
 * Get dashboard stats (admin only)
 * Returns today's bookings count, confirmed revenue, and total clients
 */
export async function getDashboardStats() {
  await requireAuth()

  const today = new Date()
  const todayStart = startOfDay(today)
  const todayEnd = endOfDay(today)

  // Query 1: Today's bookings count
  const todayBookingsCount = await prisma.booking.count({
    where: {
      date: {
        gte: todayStart,
        lte: todayEnd,
      },
    },
  })

  // Query 2: Today's confirmed bookings revenue
  const todayRevenueResult = await prisma.booking.aggregate({
    _sum: {
      totalPrice: true,
    },
    where: {
      date: {
        gte: todayStart,
        lte: todayEnd,
      },
      status: "CONFIRMED",
    },
  })

  // Query 3: Total clients count
  const totalClients = await prisma.client.count()

  return {
    todayBookingsCount,
    todayRevenue: Number(todayRevenueResult._sum.totalPrice ?? 0),
    totalClients,
  }
}

/**
 * Get recent bookings (admin only)
 * Returns last N bookings with client, service, specialist relations
 */
export async function getRecentBookings(limit = 10) {
  await requireAuth()

  const bookings = await prisma.booking.findMany({
    take: limit,
    include: {
      client: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      service: {
        select: {
          name: true,
        },
      },
      specialist: {
        select: {
          name: true,
        },
      },
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  })

  return bookings.map((b) => ({
    id: b.id,
    date: b.date,
    startTime: b.startTime,
    endTime: b.endTime,
    status: b.status,
    totalPrice: Number(b.totalPrice),
    client: {
      firstName: b.client.firstName,
      lastName: b.client.lastName,
      email: b.client.email,
    },
    service: {
      name: b.service.name,
    },
    specialist: {
      name: b.specialist.name,
    },
  }))
}