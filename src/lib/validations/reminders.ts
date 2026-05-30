import { z } from "zod"

// Reminder creation schema
export const createReminderSchema = z.object({
  bookingId: z.string().min(1, "Booking ID is required"),
  type: z.enum(["EMAIL", "SMS"]),
  scheduledFor: z.string().datetime("Invalid datetime format — expected ISO 8601"),
})

export type CreateReminderInput = z.infer<typeof createReminderSchema>

// Reminder query schema for filtering
export const reminderQuerySchema = z.object({
  before: z.string().datetime().optional(),
  after: z.string().datetime().optional(),
  status: z.enum(["PENDING", "SENT", "FAILED"]).optional(),
})

export type ReminderQueryInput = z.infer<typeof reminderQuerySchema>