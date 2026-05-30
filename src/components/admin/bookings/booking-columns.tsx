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
import { BookingStatusActions } from "./booking-status-actions"
import type { BookingStatus, PaymentStatus } from "@prisma/client"

export type BookingWithRelations = {
  id: string
  date: Date
  startTime: string
  endTime: string
  status: BookingStatus
  paymentStatus: PaymentStatus
  totalPrice: number
  notes: string | null
  confirmationToken: string | null
  client: {
    firstName: string
    lastName: string
    email: string
    phone: string | null
  }
  service: {
    name: string
    durationMinutes: number
    price: number
  }
  specialist: {
    name: string
  }
}

// UI-SPEC Status Badge Colors per 01-UI-SPEC.md
export const statusStyles: Record<BookingStatus, { bg: string; text: string; border: string }> = {
  PENDING: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  CONFIRMED: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200" },
  COMPLETED: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  CANCELLED: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
  NO_SHOW: { bg: "bg-slate-50", text: "text-slate-700", border: "border-slate-200" },
}

const paymentStyles: Record<PaymentStatus, { bg: string; text: string; border: string }> = {
  UNPAID: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  PAID: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200" },
  PARTIAL: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  REFUNDED: { bg: "bg-slate-50", text: "text-slate-700", border: "border-slate-200" },
}

function formatTime(time: string): string {
  const [hours, minutes] = time.split(":").map(Number)
  const period = hours >= 12 ? "PM" : "AM"
  const displayHours = hours % 12 || 12
  return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`
}

interface BookingColumnsCallbacks {
  onView: (bookingId: string) => void
  onStatusChange: () => void
}

export function bookingColumns({ onView, onStatusChange }: BookingColumnsCallbacks): ColumnDef<BookingWithRelations>[] {
  return [
    {
      accessorKey: "client",
      id: "clientName",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Client <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const client = row.original.client
        return (
          <div>
            <div className="font-medium">{client.firstName} {client.lastName}</div>
            <div className="text-sm text-muted-foreground">{client.email}</div>
          </div>
        )
      },
      sortingFn: (rowA, rowB) => {
        const a = `${rowA.original.client.firstName} ${rowA.original.client.lastName}`
        const b = `${rowB.original.client.firstName} ${rowB.original.client.lastName}`
        return a.localeCompare(b)
      },
    },
    {
      accessorKey: "service.name",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Service <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      accessorKey: "specialist.name",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Specialist <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      accessorKey: "date",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Date <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => format(new Date(row.original.date), "MMM d, yyyy"),
    },
    {
      id: "time",
      header: "Time",
      cell: ({ row }) => {
        const { startTime, endTime } = row.original
        return `${formatTime(startTime)} – ${formatTime(endTime)}`
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status
        const style = statusStyles[status]
        return (
          <Badge className={`${style.bg} ${style.text} ${style.border} border font-medium`}>
            {status.charAt(0) + status.slice(1).toLowerCase().replace("_", " ")}
          </Badge>
        )
      },
    },
    {
      accessorKey: "paymentStatus",
      header: "Payment",
      cell: ({ row }) => {
        const status = row.original.paymentStatus
        const style = paymentStyles[status]
        return (
          <Badge className={`${style.bg} ${style.text} ${style.border} border font-medium`}>
            {status.charAt(0) + status.slice(1).toLowerCase()}
          </Badge>
        )
      },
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
            <BookingStatusActions
              bookingId={row.original.id}
              currentStatus={row.original.status}
              onStatusChange={onStatusChange}
            />
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}