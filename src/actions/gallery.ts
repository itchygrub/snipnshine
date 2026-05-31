"use server"

import { revalidatePath } from "next/cache"
import { put } from "@vercel/blob"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth"

// =============================================================================
// UPLOAD ACTION (Admin only - uses server-side upload)
// =============================================================================

/**
 * Upload a gallery image to Vercel Blob (admin only)
 * Uses server-side put() from @vercel/blob
 */
export async function uploadGalleryImage(formData: FormData) {
  await requireAuth()

  const file = formData.get("file") as File | null
  const filename = formData.get("filename") as string | null

  if (!file) {
    return { error: "No file provided." }
  }

  if (!filename) {
    return { error: "No filename provided." }
  }

  // Validate file type (T-6-GAL-01)
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"]
  if (!allowedTypes.includes(file.type)) {
    return { error: "Invalid file type. Only JPEG, PNG, and WebP are allowed." }
  }

  // Validate file size (T-6-GAL-02) - 10MB max
  const maxSize = 10 * 1024 * 1024
  if (file.size > maxSize) {
    return { error: "File too large. Maximum size is 10MB." }
  }

  try {
    const blob = await put(filename, file, {
      access: "public",
    })

    return { url: blob.url }
  } catch (error) {
    console.error("Blob upload failed:", error)
    return { error: "Failed to upload image. Please try again." }
  }
}

// =============================================================================
// PUBLIC ACTIONS (No auth required)
// =============================================================================

/**
 * Get published gallery items (public - no auth required)
 */
export async function getPublishedGalleryItems(params?: {
  serviceId?: string
  specialistId?: string
  category?: string
}) {
  const where: Record<string, unknown> = { isPublished: true }

  if (params?.serviceId) {
    where.serviceId = params.serviceId
  }

  if (params?.specialistId) {
    where.specialistId = params.specialistId
  }

  if (params?.category) {
    where.category = params.category
  }

  return prisma.galleryItem.findMany({
    where,
    include: {
      service: { select: { id: true, name: true } },
      specialist: { select: { id: true, name: true } },
    },
    orderBy: { sortOrder: "asc" },
  })
}

// =============================================================================
// ADMIN ACTIONS (Auth required)
// =============================================================================

/**
 * Get all gallery items (admin only)
 */
export async function getAllGalleryItems() {
  await requireAuth()

  return prisma.galleryItem.findMany({
    include: {
      service: { select: { id: true, name: true } },
      specialist: { select: { id: true, name: true } },
    },
    orderBy: { sortOrder: "asc" },
  })
}

/**
 * Get single gallery item by ID (admin only)
 */
export async function getGalleryItemById(id: string) {
  await requireAuth()

  return prisma.galleryItem.findUnique({
    where: { id },
    include: {
      service: { select: { id: true, name: true } },
      specialist: { select: { id: true, name: true } },
    },
  })
}

/**
 * Create a new gallery item (admin only)
 * Image URLs are pre-uploaded via client-side Vercel Blob upload
 */
export async function createGalleryItem(formData: FormData) {
  await requireAuth()

  const beforeImageUrl = formData.get("beforeImageUrl") as string
  const afterImageUrl = formData.get("afterImageUrl") as string

  if (!beforeImageUrl || !afterImageUrl) {
    return { error: "Both before and after images are required." }
  }

  const raw = {
    title: (formData.get("title") as string) || null,
    description: (formData.get("description") as string) || null,
    category: (formData.get("category") as string) || null,
    serviceId: (formData.get("serviceId") as string) || null,
    specialistId: (formData.get("specialistId") as string) || null,
    isPublished: formData.get("isPublished") === "on",
  }

  // Get max sortOrder to place new item at end
  const maxSortOrder = await prisma.galleryItem.aggregate({
    _max: { sortOrder: true },
  })

  try {
    const item = await prisma.galleryItem.create({
      data: {
        beforeImageUrl,
        afterImageUrl,
        title: raw.title,
        description: raw.description,
        category: raw.category,
        serviceId: raw.serviceId || null,
        specialistId: raw.specialistId || null,
        isPublished: raw.isPublished,
        sortOrder: (maxSortOrder._max.sortOrder ?? -1) + 1,
      },
    })

    // Fire-and-forget revalidation (non-blocking)
    revalidatePath("/admin/gallery")
    revalidatePath("/gallery")

    return { success: true, id: item.id }
  } catch (error) {
    return { error: "Failed to create gallery item. Please try again." }
  }
}

/**
 * Update a gallery item (admin only)
 */
export async function updateGalleryItem(id: string, formData: FormData) {
  await requireAuth()

  const beforeImageUrl = formData.get("beforeImageUrl") as string
  const afterImageUrl = formData.get("afterImageUrl") as string

  if (!beforeImageUrl || !afterImageUrl) {
    return { error: "Both before and after images are required." }
  }

  const raw = {
    title: (formData.get("title") as string) || null,
    description: (formData.get("description") as string) || null,
    category: (formData.get("category") as string) || null,
    serviceId: (formData.get("serviceId") as string) || null,
    specialistId: (formData.get("specialistId") as string) || null,
    isPublished: formData.get("isPublished") === "on",
  }

  try {
    await prisma.galleryItem.update({
      where: { id },
      data: {
        beforeImageUrl,
        afterImageUrl,
        title: raw.title,
        description: raw.description,
        category: raw.category,
        serviceId: raw.serviceId || null,
        specialistId: raw.specialistId || null,
        isPublished: raw.isPublished,
      },
    })

    // Fire-and-forget revalidation (non-blocking)
    revalidatePath("/admin/gallery")
    revalidatePath("/gallery")

    return { success: true }
  } catch (error) {
    return { error: "Failed to update gallery item. Please try again." }
  }
}

/**
 * Delete a gallery item (admin only)
 */
export async function deleteGalleryItem(id: string) {
  await requireAuth()

  try {
    await prisma.galleryItem.delete({ where: { id } })

    // Fire-and-forget revalidation (non-blocking)
    revalidatePath("/admin/gallery")
    revalidatePath("/gallery")

    return { success: true }
  } catch (error) {
    return { error: "Failed to delete gallery item. Please try again." }
  }
}

/**
 * Toggle gallery item publish status (admin only)
 */
export async function toggleGalleryPublish(id: string) {
  await requireAuth()

  try {
    const item = await prisma.galleryItem.findUnique({
      where: { id },
      select: { isPublished: true },
    })

    if (!item) {
      return { error: "Gallery item not found." }
    }

    await prisma.galleryItem.update({
      where: { id },
      data: { isPublished: !item.isPublished },
    })

    // Fire-and-forget revalidation (non-blocking)
    revalidatePath("/admin/gallery")
    revalidatePath("/gallery")

    return { success: true }
  } catch (error) {
    return { error: "Failed to toggle publish status. Please try again." }
  }
}

/**
 * Reorder gallery items (admin only)
 * Updates sortOrder for each item based on array index
 */
export async function reorderGalleryItems(orderedIds: string[]) {
  await requireAuth()

  if (!orderedIds || orderedIds.length === 0) {
    return { error: "No items provided for reordering." }
  }

  try {
    // Update each item's sortOrder based on its position in the array
    await Promise.all(
      orderedIds.map((id, index) =>
        prisma.galleryItem.update({
          where: { id },
          data: { sortOrder: index },
        })
      )
    )

    // Fire-and-forget revalidation (non-blocking)
    revalidatePath("/admin/gallery")

    return { success: true }
  } catch (error) {
    return { error: "Failed to reorder gallery items. Please try again." }
  }
}