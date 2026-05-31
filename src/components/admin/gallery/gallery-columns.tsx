"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, MoreHorizontal, Eye, EyeOff, Pencil, Trash2, GripVertical } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type GalleryItemWithRelations = {
  id: string
  title: string | null
  description: string | null
  beforeImageUrl: string
  afterImageUrl: string
  isPublished: boolean
  sortOrder: number
  category: string | null
  service: { id: string; name: string } | null
  specialist: { id: string; name: string } | null
  createdAt: Date
}

// Published/draft badge styles
const publishStyles = {
  published: { variant: "default" as const, label: "Published" },
  draft: { variant: "secondary" as const, label: "Draft" },
}

interface GalleryColumnsCallbacks {
  onEdit: (item: GalleryItemWithRelations) => void
  onDelete: (item: GalleryItemWithRelations) => void
  onTogglePublish: (item: GalleryItemWithRelations) => void
}

export function galleryColumns({
  onEdit,
  onDelete,
  onTogglePublish,
}: GalleryColumnsCallbacks): ColumnDef<GalleryItemWithRelations>[] {
  return [
    {
      id: "sortOrder",
      header: "",
      cell: () => (
        <div className="flex items-center justify-center">
          <GripVertical className="h-4 w-4 text-slate-400" />
        </div>
      ),
      enableSorting: false,
    },
    {
      id: "photos",
      header: "Photos",
      cell: ({ row }) => (
        <div className="flex gap-1">
          <img
            src={row.original.beforeImageUrl}
            alt="Before"
            className="h-12 w-12 rounded object-cover border"
          />
          <img
            src={row.original.afterImageUrl}
            alt="After"
            className="h-12 w-12 rounded object-cover border"
          />
        </div>
      ),
      enableSorting: false,
    },
    {
      accessorKey: "title",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Title <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => row.getValue("title") || "Untitled",
    },
    {
      id: "category",
      header: "Category",
      accessorFn: (row) => row.category || "General",
    },
    {
      id: "service",
      header: "Service",
      accessorFn: (row) => row.service?.name || "—",
    },
    {
      id: "specialist",
      header: "Specialist",
      accessorFn: (row) => row.specialist?.name || "—",
    },
    {
      accessorKey: "isPublished",
      header: "Status",
      cell: ({ row }) => {
        const isPublished = row.getValue("isPublished") as boolean
        const style = isPublished ? publishStyles.published : publishStyles.draft
        return (
          <Badge variant={style.variant}>
            {style.label}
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
            <DropdownMenuItem onClick={() => onEdit(row.original)}>
              <Pencil className="mr-2 h-4 w-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onTogglePublish(row.original)}>
              {row.original.isPublished ? (
                <>
                  <EyeOff className="mr-2 h-4 w-4" /> Unpublish
                </>
              ) : (
                <>
                  <Eye className="mr-2 h-4 w-4" /> Publish
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onDelete(row.original)}
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}

export type { GalleryItemWithRelations }