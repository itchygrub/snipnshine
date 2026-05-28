"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { revalidatePath } from "next/cache"

export async function updateBusinessHours(formData: FormData): Promise<void> {
  const session = await auth()
  if (!session?.user) {
    throw new Error("Unauthorized")
  }

  for (let day = 0; day <= 6; day++) {
    const open = (formData.get(`day-${day}-open`) as string) || "00:00"
    const close = (formData.get(`day-${day}-close`) as string) || "00:00"
    const isClosed = formData.get(`day-${day}-isClosed`) === "on"

    await prisma.businessHours.upsert({
      where: { day },
      update: { open, close, isClosed },
      create: { day, open, close, isClosed },
    })
  }

  revalidatePath("/admin/settings")
}