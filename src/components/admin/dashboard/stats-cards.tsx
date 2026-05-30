"use client"

import { Card, CardContent } from "@/components/ui/card"
import { CalendarCheck, DollarSign, Users } from "lucide-react"

interface StatsCardsProps {
  todayBookingsCount: number
  todayRevenue: number
  totalClients: number
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price)
}

export function StatsCards({ todayBookingsCount, todayRevenue, totalClients }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Today's Bookings */}
      <Card className="p-6 bg-white border border-slate-200 rounded-xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-500 mb-1">Appointments scheduled</p>
            <p className="text-3xl font-bold text-slate-700">{todayBookingsCount}</p>
          </div>
          <CalendarCheck className="h-8 w-8 text-violet-600" />
        </div>
        <p className="text-sm text-muted-foreground mt-2">Today&apos;s Bookings</p>
      </Card>

      {/* Today's Revenue */}
      <Card className="p-6 bg-white border border-slate-200 rounded-xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-500 mb-1">From confirmed bookings</p>
            <p className="text-3xl font-bold text-slate-700">{formatPrice(todayRevenue)}</p>
          </div>
          <DollarSign className="h-8 w-8 text-violet-600" />
        </div>
        <p className="text-sm text-muted-foreground mt-2">Today&apos;s Revenue</p>
      </Card>

      {/* Total Clients */}
      <Card className="p-6 bg-white border border-slate-200 rounded-xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-500 mb-1">In your client database</p>
            <p className="text-3xl font-bold text-slate-700">{totalClients}</p>
          </div>
          <Users className="h-8 w-8 text-violet-600" />
        </div>
        <p className="text-sm text-muted-foreground mt-2">Total Clients</p>
      </Card>
    </div>
  )
}