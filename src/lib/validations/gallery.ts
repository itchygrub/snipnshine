import { z } from "zod"

export const galleryItemSchema = z.object({
  title: z.string().max(100).nullable(),
  description: z.string().max(500).nullable(),
  category: z.string().max(50).nullable(),
  serviceId: z.string().cuid().nullable(),
  specialistId: z.string().cuid().nullable(),
  sortOrder: z.number().int().min(0).default(0),
  isPublished: z.boolean().default(false),
})

export const galleryUploadSchema = z.object({
  beforeImageUrl: z.string().url("Invalid URL format for before image"),
  afterImageUrl: z.string().url("Invalid URL format for after image"),
  title: z.string().max(100).nullable(),
  description: z.string().max(500).nullable(),
  serviceId: z.string().nullable(),
  specialistId: z.string().nullable(),
})

export type GalleryItemInput = z.infer<typeof galleryItemSchema>
export type GalleryUploadInput = z.infer<typeof galleryUploadSchema>