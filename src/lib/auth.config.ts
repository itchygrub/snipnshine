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
      // All admin pages are under /admin/ prefix
      const isOnAdmin = nextUrl.pathname.startsWith("/admin")

      if (isOnAdmin) {
        return isLoggedIn // redirects to signIn page if false
      }
      return true
    },
  },
  providers: [], // providers added in auth.ts
} satisfies NextAuthConfig
