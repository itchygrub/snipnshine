"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, MoreHorizontal, Eye, EyeOff, Star } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { format } from "date-fns"

type AdminReviewWithRelations = {
  id: string
  rating: number
  comment: string
  isPublished: boolean
  adminResponse: string | null
  createdAt: Date
  client: {
    firstName: string
    lastName: string
    email: string
  }
  specialist: {
    name: string
  } | null
  service: {
    name: string
  } | null
  booking: {
    date: Date
    confirmationToken: string
  } | null
}

// Status badge styles for reviews
const reviewStatusStyles = {
  published: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200" },
  hidden: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
}

interface ReviewColumnsCallbacks {
  onView: (reviewId: string) => void
  onTogglePublish: (reviewId: string) => void
}

export function reviewColumns({
  onView,
  onTogglePublish,
}: ReviewColumnsCallbacks): ColumnDef<AdminReviewWithRelations>[] {
  return [
    {
      id: "client",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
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
      id: "rating",
      header: "Rating",
      cell: ({ row }) => {
        const rating = row.original.rating
        return (
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-4 w-4 ${star <= rating ? "fill-yellow-400 text-yellow-400" : "text-slate-300"}`}
              />
            ))}
            <span className="ml-1 text-sm text-muted-foreground">{rating}/5</span>
          </div>
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: "comment",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Comment <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const comment = row.original.comment
        const truncated = comment.length > 100 ? comment.slice(0, 100) + "..." : comment
        return (
          <div className="max-w-xs truncate text-sm" title={comment}>
            {truncated}
          </div>
        )
      },
    },
    {
      id: "specialist",
      header: "Specialist",
      accessorFn: (row) => row.specialist?.name || "—",
    },
    {
      id: "service",
      header: "Service",
      accessorFn: (row) => row.service?.name || "—",
    },
    {
      accessorKey: "isPublished",
      header: "Status",
      cell: ({ row }) => {
        const isPublished = row.getValue("isPublished")
        const style = isPublished ? reviewStatusStyles.published : reviewStatusStyles.hidden
        return (
          <Badge className={`${style.bg} ${style.text} ${style.border} border font-medium`}>
            {isPublished ? "Published" : "Hidden"}
          </Badge>
        )
      },
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Date <ArrowUpDown className="ml-2 h-4 w-4" />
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
            <DropdownMenuItem onClick={() => onTogglePublish(row.original.id)}>
              {row.original.isPublished ? (
                <>
                  <EyeOff className="mr-2 h-4 w-4" /> Hide
                </>
              ) : (
                <>
                  <Eye className="mr-2 h-4 w-4" /> Approve
                </>
              )}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}

export type { AdminReviewWithRelations }