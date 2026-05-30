"use server"

import { prisma } from "@/lib/prisma"
import { sendAppointmentReminder } from "@/lib/email"
import type { BookingWithDetails } from "@/lib/email"
import { addHours, isBefore } from "date-fns"

export type { BookingWithDetails }

/**
 * Schedule appointment reminder for 24 hours before the booking
 * Called after booking creation — fire-and-forget, errors logged but don't block booking
 */
export async function scheduleRemindersForBooking(
  bookingId: string,
  bookingDate: Date,
  bookingStartTime: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Calculate reminder time: booking date + startTime - 24 hours
    const [hours, minutes] = bookingStartTime.split(":").map(Number)
    const bookingDateTime = new Date(bookingDate)
    bookingDateTime.setHours(hours, minutes, 0, 0)

    const reminderTime = addHours(bookingDateTime, -24)

    // Only schedule if reminder time is more than 1 hour from now (don't send if appointment is within 25 hours)
    const oneHourFromNow = addHours(new Date(), 1)
    if (isBefore(reminderTime, oneHourFromNow)) {
      return { success: true } // Skip scheduling — appointment too soon
    }

    // Create EMAIL reminder record
    await prisma.reminder.create({
      data: {
        bookingId,
        type: "EMAIL",
        status: "PENDING",
        scheduledFor: reminderTime,
      },
    })

    return { success: true }
  } catch (error) {
    console.error("Failed to schedule reminder:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to schedule reminder",
    }
  }
}

/**
 * Cancel all PENDING reminders for a booking
 * Called when booking is cancelled or completed
 */
export async function cancelRemindersForBooking(
  bookingId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Update all PENDING reminders to FAILED status
    await prisma.reminder.updateMany({
      where: {
        bookingId,
        status: "PENDING",
      },
      data: {
        status: "FAILED",
      },
    })

    return { success: true }
  } catch (error) {
    console.error("Failed to cancel reminders:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to cancel reminders",
    }
  }
}

/**
 * Process all pending reminders that are due
 * Called by cron job — no auth required, uses CRON_SECRET for verification
 */
export async function processPendingReminders(): Promise<{
  processed: number
  errors: string[]
}> {
  const errors: string[] = []
  let processedCount = 0

  try {
    // Find all PENDING reminders where scheduledFor <= now (with 5 min buffer)
    // Process in batches of 50 to avoid overwhelming the system
    const fiveMinutesAgo = addHours(new Date(), -5 / 60) // 5 minutes ago

    const pendingReminders = await prisma.reminder.findMany({
      where: {
        status: "PENDING",
        scheduledFor: {
          lte: new Date(),
        },
      },
      take: 50,
      include: {
        booking: {
          include: {
            client: true,
            service: true,
            specialist: true,
          },
        },
      },
      orderBy: {
        scheduledFor: "asc",
      },
    })

    for (const reminder of pendingReminders) {
      try {
        // Build BookingWithDetails object for email
        const bookingData: BookingWithDetails = {
          id: reminder.booking.id,
          confirmationToken: reminder.booking.confirmationToken || "",
          date: reminder.booking.date,
          startTime: reminder.booking.startTime,
          endTime: reminder.booking.endTime,
          service: {
            name: reminder.booking.service.name,
            price: Number(reminder.booking.service.price),
            durationMinutes: reminder.booking.service.durationMinutes,
          },
          specialist: {
            name: reminder.booking.specialist.name,
          },
          client: {
            firstName: reminder.booking.client.firstName,
            lastName: reminder.booking.client.lastName,
            email: reminder.booking.client.email,
            phone: reminder.booking.client.phone,
          },
        }

        // Send the reminder email
        await sendAppointmentReminder(bookingData)

        // Update reminder status to SENT
        await prisma.reminder.update({
          where: { id: reminder.id },
          data: {
            status: "SENT",
            sentAt: new Date(),
          },
        })

        processedCount++
      } catch (error) {
        console.error(`Failed to process reminder ${reminder.id}:`, error)
        // Update reminder status to FAILED
        await prisma.reminder.update({
          where: { id: reminder.id },
          data: {
            status: "FAILED",
          },
        })
        errors.push(
          `Reminder ${reminder.id}: ${error instanceof Error ? error.message : "Unknown error"}`
        )
      }
    }

    return { processed: processedCount, errors }
  } catch (error) {
    console.error("Failed to process pending reminders:", error)
    return {
      processed: processedCount,
      errors: [...errors, error instanceof Error ? error.message : "Unknown error"],
    }
  }
}