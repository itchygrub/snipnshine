"use client"

import { StatsCards } from "@/components/admin/dashboard/stats-cards"
import { RecentBookingsList, type RecentBooking } from "@/components/admin/dashboard/recent-bookings-list"

interface DashboardPageClientProps {
  todayBookingsCount: number
  todayRevenue: number
  totalClients: number
  recentBookings: RecentBooking[]
}

export function DashboardPageClient({
  todayBookingsCount,
  todayRevenue,
  totalClients,
  recentBookings,
}: DashboardPageClientProps) {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back — here&apos;s what&apos;s happening today
        </p>
      </div>

      {/* Stats Cards Section */}
      <StatsCards
        todayBookingsCount={todayBookingsCount}
        todayRevenue={todayRevenue}
        totalClients={totalClients}
      />

      {/* Recent Bookings List Section */}
      <RecentBookingsList bookings={recentBookings} />
    </div>
  )
}