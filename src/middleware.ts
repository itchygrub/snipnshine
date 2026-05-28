import NextAuth from "next-auth"
import { authConfig } from "@/lib/auth.config"

const { auth } = NextAuth(authConfig)

export default auth((req) => {
  // The `authorized` callback in authConfig handles the logic
  // This just wraps it with NextAuth middleware
})

export const config = {
  matcher: [
    // Match admin URL paths — route groups use parentheses in filesystem
    // but NOT in the URL, so we match the actual URL paths
    "/dashboard/:path*",
    "/settings/:path*",
    "/bookings/:path*",
    "/calendar/:path*",
    "/clients/:path*",
    "/services/:path*",
    "/specialists/:path*",
    "/gallery/:path*",
    "/reviews/:path*",
    "/inventory/:path*",
    "/promotions/:path*",
  ],
}
