"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { ArrowUpDown, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export type SpecialistWithServices = {
  id: string
  name: string
  photoUrl: string | null
  bio: string | null
  isActive: boolean
  services: { serviceId: string; service: { id: string; name: string } }[]
}

interface SpecialistColumnsCallbacks {
  onEdit: (specialist: SpecialistWithServices) => void
  onDeactivate: (specialist: SpecialistWithServices) => void
}

export function specialistColumns({ onEdit, onDeactivate }: SpecialistColumnsCallbacks): ColumnDef<SpecialistWithServices>[] {
  return [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Name <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
    },
    {
      id: "photo",
      header: "Photo",
      cell: ({ row }) => {
        const specialist = row.original
        const initials = specialist.name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2)

        return (
          <Avatar size="sm">
            {specialist.photoUrl && <AvatarImage src={specialist.photoUrl} alt={specialist.name} />}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        )
      },
    },
    {
      id: "services",
      header: "Services",
      cell: ({ row }) => row.original.services.length,
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => (
        <Badge
          className={
            row.getValue("isActive")
              ? "bg-green-50 text-green-700 border-green-200"
              : "bg-slate-50 text-slate-700 border-slate-200"
          }
        >
          {row.getValue("isActive") ? "Active" : "Inactive"}
        </Badge>
      ),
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
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onDeactivate(row.original)}
            >
              <Trash2 className="mr-2 h-4 w-4" /> {row.original.isActive ? "Deactivate" : "Delete"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]
}
