"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { categorySchema, serviceSchema } from "@/lib/validations/services"
import { requireAuth } from "@/lib/auth"

// --- Service Category CRUD ---

export async function getCategories() {
  await requireAuth()

  return prisma.serviceCategory.findMany({
    include: {
      services: {
        where: { isActive: true },
        orderBy: { name: "asc" },
      },
    },
    orderBy: { sortOrder: "asc" },
  })
}

export async function createCategory(formData: FormData) {
  await requireAuth()

  const raw = {
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || null,
    sortOrder: Number(formData.get("sortOrder")) || 0,
  }

  const data = categorySchema.parse(raw)

  try {
    await prisma.serviceCategory.create({ data })
    revalidatePath("/admin/services")
    return { success: true }
  } catch (error) {
    return { error: "Failed to create category. Please try again." }
  }
}

export async function updateCategory(id: string, formData: FormData) {
  await requireAuth()

  const raw = {
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || null,
    sortOrder: Number(formData.get("sortOrder")) || 0,
  }

  const data = categorySchema.parse(raw)

  try {
    await prisma.serviceCategory.update({ where: { id }, data })
    revalidatePath("/admin/services")
    return { success: true }
  } catch (error) {
    return { error: "Failed to update category. Please try again." }
  }
}

export async function deleteCategory(id: string) {
  await requireAuth()

  // Check for dependent services before deleting
  const serviceCount = await prisma.service.count({ where: { categoryId: id } })
  if (serviceCount > 0) {
    return { error: "Cannot delete category with services. Move or delete services first." }
  }

  try {
    await prisma.serviceCategory.delete({ where: { id } })
    revalidatePath("/admin/services")
    return { success: true }
  } catch (error) {
    return { error: "Failed to delete category. Please try again." }
  }
}

// --- Service CRUD ---

export async function getServices() {
  await requireAuth()

  return prisma.service.findMany({
    include: {
      category: { select: { id: true, name: true } },
    },
    orderBy: { name: "asc" },
  })
}

export async function createService(formData: FormData) {
  await requireAuth()

  const raw = {
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || null,
    durationMinutes: Number(formData.get("durationMinutes")),
    price: formData.get("price") as string,
    categoryId: formData.get("categoryId") as string,
    isActive: formData.get("isActive") === "on",
  }

  const data = serviceSchema.parse(raw)

  try {
    await prisma.service.create({
      data: {
        name: data.name,
        description: data.description,
        durationMinutes: data.durationMinutes,
        price: data.price,
        categoryId: data.categoryId,
        isActive: data.isActive,
      },
    })
    revalidatePath("/admin/services")
    return { success: true }
  } catch (error) {
    return { error: "Failed to create service. Please try again." }
  }
}

export async function updateService(id: string, formData: FormData) {
  await requireAuth()

  const raw = {
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || null,
    durationMinutes: Number(formData.get("durationMinutes")),
    price: formData.get("price") as string,
    categoryId: formData.get("categoryId") as string,
    isActive: formData.get("isActive") === "on",
  }

  const data = serviceSchema.parse(raw)

  try {
    await prisma.service.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        durationMinutes: data.durationMinutes,
        price: data.price,
        categoryId: data.categoryId,
        isActive: data.isActive,
      },
    })
    revalidatePath("/admin/services")
    return { success: true }
  } catch (error) {
    return { error: "Failed to update service. Please try again." }
  }
}

export async function deleteService(id: string) {
  await requireAuth()

  try {
    // Soft deactivate to preserve booking history integrity
    await prisma.service.update({
      where: { id },
      data: { isActive: false },
    })
    revalidatePath("/admin/services")
    return { success: true }
  } catch (error) {
    return { error: "Failed to deactivate service. Please try again." }
  }
}
