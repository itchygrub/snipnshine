"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { specialistSchema } from "@/lib/validations/specialists"
import { requireAuth } from "@/lib/auth"

export async function getSpecialists() {
  await requireAuth()

  return prisma.specialist.findMany({
    include: {
      services: {
        include: {
          service: true,
        },
      },
    },
    orderBy: { name: "asc" },
  })
}

export async function createSpecialist(formData: FormData) {
  await requireAuth()

  const raw = {
    name: formData.get("name") as string,
    bio: (formData.get("bio") as string) || null,
    photoUrl: (formData.get("photoUrl") as string) || null,
    isActive: formData.get("isActive") === "on",
    workingHours: JSON.parse(formData.get("workingHours") as string),
    serviceIds: JSON.parse(formData.get("serviceIds") as string) as string[],
  }

  const data = specialistSchema.parse(raw)

  try {
    await prisma.$transaction(async (tx) => {
      await tx.specialist.create({
        data: {
          name: data.name,
          bio: data.bio,
          photoUrl: data.photoUrl || null,
          isActive: data.isActive,
          workingHours: data.workingHours,
          services: {
            create: data.serviceIds.map((serviceId) => ({ serviceId })),
          },
        },
      })
    })

    revalidatePath("/admin/specialists")
    revalidatePath("/admin/services")
    return { success: true }
  } catch (error) {
    return { error: "Failed to create specialist. Please try again." }
  }
}

export async function updateSpecialist(id: string, formData: FormData) {
  await requireAuth()

  const raw = {
    name: formData.get("name") as string,
    bio: (formData.get("bio") as string) || null,
    photoUrl: (formData.get("photoUrl") as string) || null,
    isActive: formData.get("isActive") === "on",
    workingHours: JSON.parse(formData.get("workingHours") as string),
    serviceIds: JSON.parse(formData.get("serviceIds") as string) as string[],
  }

  const data = specialistSchema.parse(raw)

  try {
    await prisma.$transaction(async (tx) => {
      // Update specialist record
      await tx.specialist.update({
        where: { id },
        data: {
          name: data.name,
          bio: data.bio,
          photoUrl: data.photoUrl || null,
          isActive: data.isActive,
          workingHours: data.workingHours,
        },
      })

      // Sync service assignments: delete all existing, then create new ones
      await tx.specialistService.deleteMany({ where: { specialistId: id } })
      if (data.serviceIds.length > 0) {
        await tx.specialistService.createMany({
          data: data.serviceIds.map((serviceId) => ({
            specialistId: id,
            serviceId,
          })),
          skipDuplicates: true,
        })
      }
    })

    revalidatePath("/admin/specialists")
    revalidatePath("/admin/services")
    return { success: true }
  } catch (error) {
    return { error: "Failed to update specialist. Please try again." }
  }
}

export async function deactivateSpecialist(id: string) {
  await requireAuth()

  try {
    // Check for existing bookings before deciding deactivation strategy
    const bookingCount = await prisma.booking.count({
      where: { specialistId: id },
    })

    if (bookingCount > 0) {
      // Has bookings — soft deactivate to preserve booking history
      await prisma.specialist.update({
        where: { id },
        data: { isActive: false },
      })
    } else {
      // No bookings — safe to hard delete (cascade deletes SpecialistService rows)
      await prisma.specialist.delete({ where: { id } })
    }

    revalidatePath("/admin/specialists")
    revalidatePath("/admin/services")
    return { success: true }
  } catch (error) {
    return { error: "Failed to deactivate specialist. Please try again." }
  }
}

export async function getBusinessHoursDefault() {
  await requireAuth()

  return prisma.businessHours.findMany({
    orderBy: { day: "asc" },
  })
}
