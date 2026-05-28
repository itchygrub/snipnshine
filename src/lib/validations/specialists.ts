import { z } from "zod"

export const dayHoursSchema = z
  .object({
    start: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
    end: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
  })
  .nullable()

export const workingHoursSchema = z
  .object({
    mon: dayHoursSchema,
    tue: dayHoursSchema,
    wed: dayHoursSchema,
    thu: dayHoursSchema,
    fri: dayHoursSchema,
    sat: dayHoursSchema,
    sun: dayHoursSchema,
  })
  .refine(
    (hours) => {
      return Object.values(hours).some((h) => h !== null)
    },
    { message: "At least one day must have working hours" }
  )

export const specialistSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
  bio: z.string().max(1000).nullable(),
  photoUrl: z.string().url("Invalid URL").nullable().or(z.literal("")),
  isActive: z.boolean(),
  workingHours: workingHoursSchema,
  serviceIds: z.array(z.string()).min(1, "At least one service must be assigned"),
})

export type SpecialistInput = z.infer<typeof specialistSchema>
