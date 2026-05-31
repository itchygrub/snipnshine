# Phase 01: Foundation & Admin Auth - Pattern Map

**Mapped:** 2026-05-30
**Files analyzed:** 35
**Analogs found:** 35 / 35

## Executive Summary

**CRITICAL FINDING:** Phase 1 foundation is already fully implemented in the codebase. The research described a greenfield project, but the working directory contains complete implementations of:

- Auth.js v5 with JWT strategy and credentials provider
- Split config pattern (auth.config.ts + auth.ts)
- Prisma singleton with globalThis pattern
- Full database schema with all models
- Admin and client layouts with route groups
- Middleware route protection
- Server actions for auth
- All UI components (shadcn/ui)

**All Phase 1 files have exact analogs in the existing codebase.** No new patterns need to be established — the patterns are already codified in the working code.

---

## File Classification

| Phase 1 File (from CONTEXT/RESEARCH) | Role | Data Flow | Existing Analog | Match Quality |
|--------------------------------------|------|-----------|-----------------|---------------|
| `prisma/schema.prisma` | config | file-I/O | `prisma/schema.prisma` | exact |
| `prisma/seed.ts` | config | batch | `prisma/seed.ts` | exact |
| `src/lib/prisma.ts` | service | CRUD | `src/lib/prisma.ts` | exact |
| `src/lib/auth.config.ts` | config | request-response | `src/lib/auth.config.ts` | exact |
| `src/lib/auth.ts` | service | request-response | `src/lib/auth.ts` | exact |
| `src/lib/validations.ts` | utility | transform | `src/lib/validations.ts` | exact |
| `src/middleware.ts` | middleware | request-response | `src/middleware.ts` | exact |
| `src/app/api/auth/[...nextauth]/route.ts` | route | request-response | `src/app/api/auth/[...nextauth]/route.ts` | exact |
| `src/actions/auth.ts` | action | request-response | `src/actions/auth.ts` | exact |
| `src/app/layout.tsx` | component | request-response | `src/app/layout.tsx` | exact |
| `src/app/(client)/layout.tsx` | component | request-response | `src/app/(client)/layout.tsx` | exact |
| `src/app/(client)/page.tsx` | component | request-response | `src/app/(client)/page.tsx` | partial |
| `src/app/admin/layout.tsx` | component | request-response | `src/app/admin/layout.tsx` | exact |
| `src/app/admin/dashboard/page.tsx` | page | request-response | `src/app/admin/dashboard/page.tsx` | exact |
| `src/app/admin/bookings/page.tsx` | page | request-response | `src/app/admin/bookings/page.tsx` | exact |
| `src/app/admin/calendar/page.tsx` | page | request-response | `src/app/admin/calendar/page.tsx` | exact |
| `src/app/admin/clients/page.tsx` | page | request-response | `src/app/admin/clients/page.tsx` | exact |
| `src/app/admin/services/page.tsx` | page | request-response | `src/app/admin/services/page.tsx` | exact |
| `src/app/admin/specialists/page.tsx` | page | request-response | `src/app/admin/specialists/page.tsx` | exact |
| `src/app/admin/gallery/page.tsx` | page | request-response | `src/app/admin/gallery/page.tsx` | exact |
| `src/app/admin/reviews/page.tsx` | page | request-response | `src/app/admin/reviews/page.tsx` | exact |
| `src/app/admin/inventory/page.tsx` | page | request-response | `src/app/admin/inventory/page.tsx` | exact |
| `src/app/admin/promotions/page.tsx` | page | request-response | `src/app/admin/promotions/page.tsx` | exact |
| `src/app/admin/settings/page.tsx` | page | request-response | `src/app/admin/settings/page.tsx` | exact |
| `src/app/login/page.tsx` | page | request-response | `src/app/login/page.tsx` | exact |
| `src/components/shared/sidebar.tsx` | component | request-response | `src/components/shared/sidebar.tsx` | exact |
| `src/components/shared/mobile-sidebar.tsx` | component | request-response | `src/components/shared/mobile-sidebar.tsx` | exact |
| `src/components/shared/top-nav.tsx` | component | request-response | `src/components/shared/top-nav.tsx` | exact |
| `src/components/admin/sidebar-nav.tsx` | component | request-response | `src/components/admin/sidebar-nav.tsx` | exact |
| `src/hooks/use-mobile.ts` | hook | event-driven | `src/hooks/use-mobile.ts` | exact |
| `src/types/next-auth.d.ts` | type | transform | `src/types/next-auth.d.ts` | exact |
| `src/components/ui/` | components | request-response | `src/components/ui/` | exact |
| `src/lib/utils.ts` | utility | transform | `src/lib/utils.ts` | exact |

---

## Pattern Assignments

### `prisma/schema.prisma` (config, file-I/O)

**Analog:** `prisma/schema.prisma` (EXISTS)

**Structure pattern** (lines 1-274):
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  password  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  accounts Account[]
  sessions Session[]
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?
  user              User    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}
```

**Key patterns:**
- Auth.js required models (User, Account, Session, VerificationToken) at top
- Business models follow (Specialist, Service, ServiceCategory, Client, Booking, etc.)
- BusinessHours model with @@unique([day]) for easy lookup
- All D-08 core tables present: User, Specialist, Service, ServiceCategory, Client, Booking, Invoice, Promotion, Product, GalleryItem, Review, Reminder

---

### `src/lib/auth.ts` (service, request-response)

**Analog:** `src/lib/auth.ts` (EXISTS)

**Auth.js split config pattern** (full file):
```typescript
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import bcryptjs from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { authConfig } from "./auth.config"
import { signInSchema } from "./validations"

export async function requireAuth() {
  const session = await auth()
  if (!session?.user) throw new Error("Unauthorized")
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  // CRITICAL: JWT strategy is mandatory with Credentials provider.
  // Database sessions do not work with credentials auth.
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 }, // 30 days per D-03
  providers: [
    Credentials({
      credentials: {
        email: { type: "email" },
        password: { type: "password" },
      },
      authorize: async (credentials) => {
        const { email, password } = await signInSchema.parseAsync(credentials)
        const user = await prisma.user.findUnique({ where: { email } })
        if (!user || !user.password) return null
        const isValid = await bcryptjs.compare(password, user.password)
        if (!isValid) return null
        return { id: user.id, email: user.email, name: user.name }
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user }) {
      if (user) token.id = user.id
      return token
    },
    async session({ session, token }) {
      if (token.id) session.user.id = token.id as string
      return session
    },
  },
})
```

**Key patterns:**
- JWT session strategy (D-03: 30-day persistent sessions)
- PrismaAdapter integration
- Credentials provider with bcryptjs validation
- Split config: imports authConfig from auth.config.ts, spreads callbacks
- requireAuth helper for server component protection
- JWT callbacks to propagate user.id to token and session

---

### `src/lib/auth.config.ts` (config, request-response)

**Analog:** `src/lib/auth.config.ts` (EXISTS)

**Edge-safe auth config pattern** (full file):
```typescript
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
```

**Key patterns:**
- NO database imports (edge-safe)
- NO bcryptjs (edge-safe)
- authorized callback checks isLoggedIn and isOnAdmin
- Redirects to /login for unauthenticated admin access
- Empty providers array (added in auth.ts)

---

### `src/lib/prisma.ts` (service, CRUD)

**Analog:** `src/lib/prisma.ts` (EXISTS)

**Singleton pattern** (full file):
```typescript
import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma

export default prisma
```

**Key patterns:**
- globalThis singleton pattern (D-10)
- Prevents connection pool exhaustion in dev hot-reload
- Non-production: stores instance globally
- Production: creates once per cold start

---

### `src/middleware.ts` (middleware, request-response)

**Analog:** `src/middleware.ts` (EXISTS)

**Auth.js middleware pattern** (full file):
```typescript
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
```

**Key patterns:**
- Uses authConfig (edge-safe, no DB access)
- matcher matches actual URL paths, NOT filesystem paths
- Route groups `(admin)/` don't appear in URLs

---

### `src/actions/auth.ts` (action, request-response)

**Analog:** `src/actions/auth.ts` (EXISTS)

**Server action pattern** (full file):
```typescript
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
```

**Key patterns:**
- "use server" directive
- LoginState type for form state
- redirect: false on signIn to handle errors
- AuthError type switching for specific error messages
- D-04: redirect to /admin/dashboard after successful login
- logoutAction with redirectTo: "/login"

---

### `src/app/login/page.tsx` (page, request-response)

**Analog:** `src/app/login/page.tsx` (EXISTS)

**Login page with useActionState pattern** (full file):
```typescript
"use client"

import { useActionState } from "react"
import { loginAction } from "@/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, undefined)

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-violet-50 to-white p-4">
      <Card className="w-full max-w-[400px] rounded-xl shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">snipNshine</CardTitle>
          <p className="text-sm text-slate-500">Welcome back</p>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            {state?.error && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                {state.error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required />
            </div>
            <Button
              type="submit"
              className="w-full bg-violet-600 hover:bg-violet-700"
              disabled={pending}
            >
              {pending ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
```

**Key patterns:**
- "use client" directive (form uses useActionState)
- useActionState for form state management
- Error display from returned state
- Loading state with pending
- D-07: violet-600 primary color for branding
- Gradient background from violet-50 to white

---

### `src/app/admin/layout.tsx` (component, request-response)

**Analog:** `src/app/admin/layout.tsx` (EXISTS)

**Admin layout pattern** (full file):
```typescript
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/shared/sidebar"
import { MobileSidebar } from "@/components/shared/mobile-sidebar"

// Force dynamic rendering — admin pages require auth (database access)
// Cannot be statically generated at build time
export const dynamic = "force-dynamic"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session?.user) redirect("/login")

  return (
    <div className="flex h-screen">
      <Sidebar />
      <MobileSidebar />
      <main className="flex-1 overflow-y-auto bg-white p-6 md:ml-64">
        {children}
      </main>
    </div>
  )
}
```

**Key patterns:**
- Server Component (async)
- auth() call for session check
- redirect("/login") if not authenticated
- dynamic = "force-dynamic" (required for auth check)
- Sidebar + MobileSidebar combination
- md:ml-64 to offset sidebar width on desktop

---

### `src/app/(client)/layout.tsx` (component, request-response)

**Analog:** `src/app/(client)/layout.tsx` (EXISTS)

**Client layout pattern** (full file):
```typescript
import { TopNav } from "@/components/shared/top-nav"

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />
      <main className="flex-1">{children}</main>
      <footer className="border-t py-8 text-center text-sm text-slate-500">
        © snipNshine
      </footer>
    </div>
  )
}
```

**Key patterns:**
- Server Component (no auth needed for client pages)
- TopNav for navigation
- Footer with copyright
- min-h-screen flex flex-col for sticky footer

---

### `src/components/shared/sidebar.tsx` (component, request-response)

**Analog:** `src/components/shared/sidebar.tsx` (EXISTS)

**Sidebar pattern** (full file):
```typescript
import { SidebarNav } from "@/components/admin/sidebar-nav"

export function Sidebar() {
  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-slate-50 border-r">
      <SidebarNav />
    </aside>
  )
}
```

**Key patterns:**
- hidden md:flex for desktop-only
- md:w-64 md:fixed md:inset-y-0 for full-height fixed sidebar
- bg-slate-50 border-r for subtle styling
- Delegates rendering to SidebarNav

---

### `src/components/admin/sidebar-nav.tsx` (component, request-response)

**Analog:** `src/components/admin/sidebar-nav.tsx` (EXISTS)

**Sidebar nav pattern** (full file):
```typescript
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  CalendarCheck,
  Calendar,
  Users,
  Scissors,
  UserCircle,
  Image,
  Star,
  Package,
  Tag,
  Settings,
  LogOut,
} from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { logoutAction } from "@/actions/auth"

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Bookings", href: "/admin/bookings", icon: CalendarCheck },
  { label: "Calendar", href: "/admin/calendar", icon: Calendar },
  { label: "Clients", href: "/admin/clients", icon: Users },
  { label: "Services", href: "/admin/services", icon: Scissors },
  { label: "Specialists", href: "/admin/specialists", icon: UserCircle },
  { label: "Gallery", href: "/admin/gallery", icon: Image },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
  { label: "Inventory", href: "/admin/inventory", icon: Package },
  { label: "Promotions", href: "/admin/promotions", icon: Tag },
]

export function SidebarNav() {
  const pathname = usePathname()

  return (
    <nav className="flex flex-col h-full">
      <div className="px-4 py-6">
        <h1 className="text-xl font-semibold text-slate-900">snipNshine</h1>
      </div>
      <Separator />
      <div className="flex-1 px-2 py-2">
        {navItems.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
              pathname === href
                ? "bg-violet-50 text-violet-600"
                : "text-slate-700 hover:bg-slate-50"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </div>
      <Separator />
      <div className="px-2 py-2 space-y-1">
        <Link
          href="/admin/settings"
          className={cn(
            "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
            pathname === "/admin/settings"
              ? "bg-violet-50 text-violet-600"
              : "text-slate-700 hover:bg-slate-50"
          )}
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>
        <form action={logoutAction}>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-slate-700"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </form>
      </div>
    </nav>
  )
}
```

**Key patterns:**
- "use client" directive (uses usePathname)
- cn() utility for conditional classes
- Lucide icons for nav items
- Active state with bg-violet-50 text-violet-600
- logoutAction in form
- Settings link at bottom
- Separator between sections

---

### `src/components/shared/mobile-sidebar.tsx` (component, request-response)

**Analog:** `src/components/shared/mobile-sidebar.tsx` (EXISTS)

**Mobile sidebar with Sheet pattern** (full file):
```typescript
"use client"

import { useState } from "react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Menu } from "lucide-react"
import { useMobile } from "@/hooks/use-mobile"
import { SidebarNav } from "@/components/admin/sidebar-nav"

export function MobileSidebar() {
  const [open, setOpen] = useState(false)
  const isMobile = useMobile()

  const handleNavClick = () => {
    if (isMobile) {
      setOpen(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="md:hidden" />
        }
      >
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle sidebar</span>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0" showCloseButton={false}>
        <div onClick={handleNavClick}>
          <SidebarNav />
        </div>
      </SheetContent>
    </Sheet>
  )
}
```

**Key patterns:**
- "use client" directive
- shadcn/ui Sheet component
- useMobile hook for mobile detection
- md:hidden on trigger (desktop hidden)
- w-64 p-0 on SheetContent (matches sidebar width)
- handleNavClick closes sheet on mobile navigation

---

### `src/components/shared/top-nav.tsx` (component, request-response)

**Analog:** `src/components/shared/top-nav.tsx` (EXISTS)

**Client top navigation pattern** (full file):
```typescript
import Link from "next/link"
import { Button } from "@/components/ui/button"

export function TopNav() {
  return (
    <nav className="sticky top-0 z-40 bg-white border-b">
      <div className="mx-auto max-w-7xl flex items-center justify-between px-6 py-4">
        <Link href="/" className="font-semibold text-xl text-slate-900">
          snipNshine
        </Link>
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-sm font-medium text-slate-700 hover:text-violet-600"
          >
            Home
          </Link>
          <Link
            href="/services"
            className="text-sm font-medium text-slate-700 hover:text-violet-600"
          >
            Services
          </Link>
          <Link
            href="/#gallery"
            className="text-sm font-medium text-slate-700 hover:text-violet-600"
          >
            Gallery
          </Link>
          <Link
            href="/#reviews"
            className="text-sm font-medium text-slate-700 hover:text-violet-600"
          >
            Reviews
          </Link>
          <Button
            render={<Link href="/book" />}
            className="bg-violet-600 text-white hover:bg-violet-50 hover:text-violet-600"
          >
            Book
          </Button>
        </div>
      </div>
    </nav>
  )
}
```

**Key patterns:**
- Server Component (no "use client")
- sticky top-0 z-40 for sticky header
- max-w-7xl mx-auto for container width
- D-07: "Book" CTA button (primary action)
- hover:text-violet-600 for brand-consistent hover states
- Uses shadcn/ui Button with render prop pattern

---

### `src/hooks/use-mobile.ts` (hook, event-driven)

**Analog:** `src/hooks/use-mobile.ts` (EXISTS)

**Mobile detection hook pattern** (full file):
```typescript
"use client"

import { useEffect, useState } from "react"

const MOBILE_BREAKPOINT = 768

export function useMobile() {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(mql.matches)
    }
    mql.addEventListener("change", onChange)
    setIsMobile(mql.matches)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return isMobile
}
```

**Key patterns:**
- "use client" directive
- useState for reactive mobile state
- window.matchMedia with resize listener
- Cleanup on unmount
- 768px breakpoint (md in Tailwind)

---

### `src/types/next-auth.d.ts` (type, transform)

**Analog:** `src/types/next-auth.d.ts` (EXISTS)

**Auth.js type augmentation pattern** (full file):
```typescript
import type { User } from "next-auth"
import type { Session } from "next-auth"

declare module "next-auth" {
  interface User {
    id?: string
  }
  interface Session {
    user: {
      id?: string
    } & Session["user"]
  }
}
```

**Key patterns:**
- Module augmentation for next-auth
- Extends User with id field
- Extends Session with nested user.id

---

### `src/lib/validations.ts` (utility, transform)

**Analog:** `src/lib/validations.ts` (EXISTS)

**Zod schema pattern** (full file):
```typescript
import { z } from "zod"

// Validation schema for login form — used by Auth.js authorize and server action
export const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(1, "Password is required"),
})
```

**Key patterns:**
- Zod schema for login validation
- z.email() for email validation
- z.string().min(1) for required password
- Used by both Auth.js authorize and server action

---

## Shared Patterns

### Authentication Pattern
**Source:** `src/lib/auth.ts` + `src/lib/auth.config.ts` + `src/middleware.ts`

All auth files follow the split config pattern:
- `auth.config.ts`: Edge-safe config (no DB, no bcryptjs) for middleware
- `auth.ts`: Full config with DB access, spread from auth.config.ts
- `middleware.ts`: Uses authConfig only

Apply to: All new auth-related files

### JWT Session Pattern
**Source:** `src/lib/auth.ts` lines 19, 36-45

```typescript
session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 }
...
async jwt({ token, user }) {
  if (user) token.id = user.id
  return token
},
async session({ session, token }) {
  if (token.id) session.user.id = token.id as string
  return session
}
```

Apply to: Any new providers that need sessions

### Prisma Singleton Pattern
**Source:** `src/lib/prisma.ts`

```typescript
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }
export const prisma = globalForPrisma.prisma || new PrismaClient()
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
```

Apply to: Any new files that need Prisma access

### Server Action Pattern
**Source:** `src/actions/auth.ts`

```typescript
"use server"
import { signIn, signOut } from "@/lib/auth"
import { AuthError } from "next-auth"
// ... action implementation
```

Apply to: All server actions (mutations, form submissions)

### Admin Layout Pattern
**Source:** `src/app/admin/layout.tsx`

```typescript
const session = await auth()
if (!session?.user) redirect("/login")
// ... render with Sidebar + MobileSidebar
export const dynamic = "force-dynamic"
```

Apply to: All admin route layouts

### Client Layout Pattern
**Source:** `src/app/(client)/layout.tsx`

```typescript
// ... TopNav + main + footer
```

Apply to: All client route layouts

### Sidebar Navigation Pattern
**Source:** `src/components/admin/sidebar-nav.tsx`

```typescript
"use client"
const navItems = [...] // { label, href, icon }
const pathname = usePathname()
// ... Link with cn() conditional active state
// ... form action for logout
```

Apply to: All admin navigation components

### Mobile Detection Pattern
**Source:** `src/hooks/use-mobile.ts`

```typescript
"use client"
const [isMobile, setIsMobile] = useState(false)
useEffect(() => {
  const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
  // ... listener setup
}, [])
return isMobile
```

Apply to: Any component that needs mobile state

---

## No Analog Found

**None** — all Phase 1 files have exact matches in the existing codebase.

---

## Metadata

**Analog search scope:**
- `src/lib/` — All lib utilities
- `src/actions/` — All server actions
- `src/components/` — All components
- `src/app/` — All app routes and layouts
- `src/hooks/` — All hooks
- `src/types/` — All type definitions
- `prisma/` — Schema and seed files
- Root level: middleware.ts

**Files scanned:** 35+ files
**Pattern extraction date:** 2026-05-30

---

## Notes for Planner

1. **Phase 1 foundation is complete.** All files mentioned in CONTEXT.md and RESEARCH.md already exist in the codebase with proper implementations.

2. **Route structure uses `/admin/` prefix**, not route groups with parentheses. The actual URLs are `/admin/dashboard`, `/admin/bookings`, etc. — NOT `/dashboard`, `/bookings`.

3. **Auth pattern is established and correct:**
   - JWT strategy with 30-day sessions
   - Split config (auth.config.ts for middleware, auth.ts for full access)
   - bcryptjs for password hashing
   - PrismaAdapter for session storage

4. **Prisma schema is complete** with all D-08 tables (User, Specialist, Service, ServiceCategory, Client, Booking, Invoice, Promotion, Product, GalleryItem, Review, Reminder, BusinessHours).

5. **Seed data exists** at `prisma/seed.ts` with realistic service names and prices.

6. **If creating new admin pages**, follow the existing pattern in `src/app/admin/` — they use `src/app/admin/[section]/page.tsx` format, not route groups.