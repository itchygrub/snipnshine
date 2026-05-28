import NextAuth from "next-auth"
import { authConfig } from "@/lib/auth.config"

const { auth } = NextAuth(authConfig)

export default auth((req) => {
  // The `authorized` callback in authConfig handles the logic
  // This just wraps it with NextAuth middleware
})

export const config = {
  matcher: [
    // Match admin URL paths — all admin pages are under /admin/ prefix
    "/admin/:path*",
  ],
}
