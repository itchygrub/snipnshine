import { z } from "zod"

export const clientEditSchema = z.object({
  clientId: z.string().min(1),
  firstName: z.string().min(1, "First name is required").max(50),
  lastName: z.string().min(1, "Last name is required").max(50),
  email: z.string().email("Invalid email"),
  phone: z.string().nullable(),
  notes: z.string().max(500).nullable(),
})

export type ClientEditInput = z.infer<typeof clientEditSchema>