"use server"

import { signIn, signOut } from "@/lib/auth"
import { AuthError } from "next-auth"
import { redirect } from "next/navigation"

export type LoginState = { error?: string } | undefined

export async function loginAction(prevState: LoginState, formData: FormData) {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false,
    })
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid email or password" }
        default:
          return { error: "Something went wrong" }
      }
    }
    throw error
  }
  redirect("/admin/dashboard") // D-04: redirect to dashboard after login
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" })
}
