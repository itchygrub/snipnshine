"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"
import { z } from "zod"
import { Decimal } from "@prisma/client/runtime/library"

const paymentMethodEnum = z.enum(["cash", "card", "transfer", "other"])

const recordPaymentSchema = z.object({
  bookingId: z.string().min(1),
  paymentAmount: z.string().transform((val) => {
    const num = parseFloat(val)
    if (isNaN(num) || num <= 0) {
      throw new Error("Payment amount must be greater than 0")
    }
    return new Decimal(num)
  }),
  paymentMethod: paymentMethodEnum,
})

export type InvoiceInfo = {
  id: string
  amount: number
  paymentMethod: string
  paidDate: Date
}

/**
 * Record a payment for a booking
 * Updates booking paymentStatus to PAID and creates an Invoice record
 */
export async function recordPayment(formData: FormData) {
  await requireAuth()

  const raw = {
    bookingId: formData.get("bookingId") as string,
    paymentAmount: formData.get("paymentAmount") as string,
    paymentMethod: formData.get("paymentMethod") as string,
  }

  let data
  try {
    data = recordPaymentSchema.parse(raw)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: error.issues[0]?.message || "Invalid payment data" }
    }
    return { error: "Invalid payment data" }
  }

  try {
    // Use transaction to update booking status and create invoice atomically
    const result = await prisma.$transaction(async (tx) => {
      // 1. Update booking payment status to PAID
      await tx.booking.update({
        where: { id: data.bookingId },
        data: { paymentStatus: "PAID" },
      })

      // 2. Create Invoice record
      const invoice = await tx.invoice.create({
        data: {
          bookingId: data.bookingId,
          amount: data.paymentAmount,
          paymentMethod: data.paymentMethod,
          paidDate: new Date(),
        },
      })

      return invoice
    })

    // Revalidate both bookings and clients pages
    revalidatePath("/admin/bookings")
    revalidatePath("/admin/clients")

    return { success: true, invoiceId: result.id }
  } catch (error) {
    console.error("Failed to record payment:", error)
    return { error: "Failed to record payment" }
  }
}

/**
 * Get payment history for a booking (all invoices)
 */
export async function getPaymentHistory(bookingId: string) {
  await requireAuth()

  const invoices = await prisma.invoice.findMany({
    where: { bookingId },
    orderBy: { paidDate: "desc" },
  })

  return invoices.map((inv) => ({
    id: inv.id,
    amount: Number(inv.amount),
    paymentMethod: inv.paymentMethod,
    paidDate: inv.paidDate,
  })) as InvoiceInfo[]
}