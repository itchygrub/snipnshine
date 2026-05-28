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
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Bookings", href: "/bookings", icon: CalendarCheck },
  { label: "Calendar", href: "/calendar", icon: Calendar },
  { label: "Clients", href: "/clients", icon: Users },
  { label: "Services", href: "/services", icon: Scissors },
  { label: "Specialists", href: "/specialists", icon: UserCircle },
  { label: "Gallery", href: "/gallery", icon: Image },
  { label: "Reviews", href: "/reviews", icon: Star },
  { label: "Inventory", href: "/inventory", icon: Package },
  { label: "Promotions", href: "/promotions", icon: Tag },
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
          href="/settings"
          className={cn(
            "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
            pathname === "/settings"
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