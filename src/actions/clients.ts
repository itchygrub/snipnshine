"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { clientEditSchema } from "@/lib/validations/clients"
import { requireAuth } from "@/lib/auth"
import { z } from "zod"
import type { BookingStatus, PaymentStatus } from "@prisma/client"

export type ClientWithBookings = {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string | null
  notes: string | null
  createdAt: Date
  bookings: {
    id: string
    date: Date
    startTime: string
    endTime: string
    status: BookingStatus
    paymentStatus: PaymentStatus
    totalPrice: number
    service: { name: string }
    specialist: { name: string }
  }[]
}

/**
 * Get all clients (admin only)
 * Returns clients ordered by lastName, firstName
 * Selects only id, firstName, lastName, email, phone, createdAt for list performance
 */
export async function getClients() {
  await requireAuth()

  return prisma.client.findMany({
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      createdAt: true,
    },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  })
}

/**
 * Get single client by ID with bookings (admin only)
 * Returns client with bookings ordered by date desc (visit history)
 */
export async function getClientById(id: string) {
  await requireAuth()

  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      bookings: {
        include: {
          service: { select: { name: true } },
          specialist: { select: { name: true } },
        },
        orderBy: { date: "desc" },
      },
    },
  })

  if (!client) return null

  return {
    ...client,
    bookings: client.bookings.map((b) => ({
      id: b.id,
      date: b.date,
      startTime: b.startTime,
      endTime: b.endTime,
      status: b.status,
      paymentStatus: b.paymentStatus,
      totalPrice: Number(b.totalPrice),
      service: b.service,
      specialist: b.specialist,
    })),
  } as ClientWithBookings
}

/**
 * Get bookings for a specific client (admin only)
 */
export async function getClientBookings(clientId: string) {
  await requireAuth()

  const bookings = await prisma.booking.findMany({
    where: { clientId },
    include: {
      service: { select: { name: true } },
      specialist: { select: { name: true } },
    },
    orderBy: { date: "desc" },
  })

  return bookings.map((b) => ({
    id: b.id,
    date: b.date,
    startTime: b.startTime,
    endTime: b.endTime,
    status: b.status,
    paymentStatus: b.paymentStatus,
    totalPrice: Number(b.totalPrice),
    service: b.service,
    specialist: b.specialist,
  }))
}

/**
 * Update client profile (admin only)
 */
export async function updateClient(formData: FormData) {
  await requireAuth()

  const raw = {
    clientId: formData.get("clientId") as string,
    firstName: formData.get("firstName") as string,
    lastName: formData.get("lastName") as string,
    email: formData.get("email") as string,
    phone: (formData.get("phone") as string) || null,
    notes: (formData.get("notes") as string) || null,
  }

  let data
  try {
    data = clientEditSchema.parse(raw)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { error: error.issues[0]?.message || "Invalid data" }
    }
    return { error: "Invalid data" }
  }

  try {
    await prisma.client.update({
      where: { id: data.clientId },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        notes: data.notes,
      },
    })

    revalidatePath("/admin/clients")
    return { success: true }
  } catch (error) {
    console.error("Failed to update client:", error)
    return { error: "Failed to update client" }
  }
}