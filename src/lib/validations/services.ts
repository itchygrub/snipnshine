import { z } from "zod"

export const categorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(50, "Name too long"),
  description: z.string().max(200).nullable(),
  sortOrder: z.number().int().min(0).default(0),
})

export const serviceSchema = z.object({
  name: z.string().min(1, "Service name is required").max(100, "Name too long"),
  description: z.string().max(500).nullable(),
  durationMinutes: z.number().int().min(5, "Minimum 5 minutes").max(480, "Maximum 8 hours"),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price format"),
  categoryId: z.string().min(1, "Category is required"),
  isActive: z.boolean().default(true),
})

export type CategoryInput = z.infer<typeof categorySchema>
export type ServiceInput = z.infer<typeof serviceSchema>
