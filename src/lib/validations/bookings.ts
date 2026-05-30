import { z } from "zod"
import type { BookingStatus } from "@prisma/client"

// Booking creation schema
export const bookingSchema = z.object({
  serviceId: z.string().min(1, "Service is required"),
  specialistId: z.string().min(1, "Specialist is required"),
  date: z.string().min(1, "Date is required"), // ISO date string
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
  firstName: z.string().min(1, "First name is required").max(50),
  lastName: z.string().min(1, "Last name is required").max(50),
  email: z.string().email("Invalid email address"),
  phone: z.string().nullable(),
  notes: z.string().max(500).nullable(),
})

export type BookingInput = z.infer<typeof bookingSchema>

// Valid status transitions per D-07
export const VALID_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED", "NO_SHOW"],
  COMPLETED: [], // Terminal state
  CANCELLED: [], // Terminal state
  NO_SHOW: [], // Terminal state
}

// Check if a status transition is valid
export function isValidStatusTransition(
  current: BookingStatus,
  next: BookingStatus
): boolean {
  return VALID_TRANSITIONS[current]?.includes(next) ?? false
}

// Admin status change schema
export const statusChangeSchema = z.object({
  bookingId: z.string().min(1),
  newStatus: z.enum(["CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"]),
})

export type StatusChangeInput = z.infer<typeof statusChangeSchema>

// Public cancel booking schema
export const cancelBookingSchema = z.object({
  confirmationToken: z.string().min(1),
  reason: z.string().max(200).nullable(),
})

export type CancelBookingInput = z.infer<typeof cancelBookingSchema>

// Public reschedule booking schema
export const rescheduleBookingSchema = z.object({
  confirmationToken: z.string().min(1),
  newDate: z.string().min(1), // ISO date string
  newStartTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
  newEndTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
})

export type RescheduleBookingInput = z.infer<typeof rescheduleBookingSchema>