import { z } from "zod"

// Validation schema for login form — used by Auth.js authorize and server action
export const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(1, "Password is required"),
})
