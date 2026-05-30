"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, MoreHorizontal, Eye } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { format } from "date-fns"
import type { BookingStatus, PaymentStatus } from "@prisma/client"

export type ClientWithBookings = {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string | null
  notes: string | null
  createdAt: Date
  bookings: {
    id: string
    date: Date
    startTime: string
    endTime: string
    status: BookingStatus
    paymentStatus: PaymentStatus
    totalPrice: number
    service: { name: string }
    specialist: { name: string }
  }[]
}

// Payment badge styles (same as booking-columns)
export const paymentStyles: Record<PaymentStatus, { bg: string; text: string; border: string }> = {
  UNPAID: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  PAID: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200" },
  PARTIAL: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  REFUNDED: { bg: "bg-slate-50", text: "text-slate-700", border: "border-slate-200" },
}

interface ClientColumnsCallbacks {
  onView: (clientId: string) => void
}

export function clientColumns({ onView }: ClientColumnsCallbacks): ColumnDef<ClientWithBookings>[] {
  return [
    {
      id: "fullName",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Name <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const { firstName, lastName, email } = row.original
        return (
          <div>
            <div className="font-medium">{firstName} {lastName}</div>
            <div className="text-sm text-muted-foreground">{email}</div>
          </div>
        )
      },
      sortingFn: (rowA, rowB) => {
        const a = `${rowA.original.lastName} ${rowA.original.firstName}`
        const b = `${rowB.original.lastName} ${rowB.original.firstName}`
        return a.localeCompare(b)
      },
    },
    {
      accessorKey: "phone",
      header: "Phone",
      cell: ({ row }) => row.original.phone || "—",
    },
    {
      id: "bookingsCount",
      header: "Visits",
      cell: ({ row }) => {
        const count = row.original.bookings?.length ?? 0
        return (
          <Badge variant="secondary" className="font-medium">
            {count}
          </Badge>
        )
      },
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Added <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => format(new Date(row.original.createdAt), "MMM d, yyyy"),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" className="h-8 w-8 p-0" />}
          >
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onView(row.original.id)}>
              <Eye className="mr-2 h-4 w-4" /> View Details
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}