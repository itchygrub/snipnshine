import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { getDashboardStats, getRecentBookings } from "@/actions/bookings"
import { DashboardPageClient } from "./dashboard-page-client"

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user) {
    redirect("/login")
  }

  const stats = await getDashboardStats()
  const recentBookings = await getRecentBookings(10)

  return (
    <DashboardPageClient
      todayBookingsCount={stats.todayBookingsCount}
      todayRevenue={stats.todayRevenue}
      totalClients={stats.totalClients}
      recentBookings={recentBookings}
    />
  )
}