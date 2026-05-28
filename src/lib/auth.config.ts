import type { NextAuthConfig } from "next-auth"

// Edge-safe auth config — NO database imports, NO bcryptjs
// Used by middleware which runs in Edge runtime
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      // Match actual URL paths — route group parentheses (admin) do NOT appear in URLs
      const isOnAdmin =
        nextUrl.pathname.startsWith("/dashboard") ||
        nextUrl.pathname.startsWith("/settings") ||
        nextUrl.pathname.startsWith("/bookings") ||
        nextUrl.pathname.startsWith("/calendar") ||
        nextUrl.pathname.startsWith("/clients") ||
        nextUrl.pathname.startsWith("/services") ||
        nextUrl.pathname.startsWith("/specialists") ||
        nextUrl.pathname.startsWith("/gallery") ||
        nextUrl.pathname.startsWith("/reviews") ||
        nextUrl.pathname.startsWith("/inventory") ||
        nextUrl.pathname.startsWith("/promotions")

      if (isOnAdmin) {
        return isLoggedIn // redirects to signIn page if false
      }
      return true
    },
  },
  providers: [], // providers added in auth.ts
} satisfies NextAuthConfig
