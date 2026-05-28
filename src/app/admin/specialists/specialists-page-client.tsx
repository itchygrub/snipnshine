"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { DataTable } from "@/components/shared/data-table"
import { specialistColumns, type SpecialistWithServices } from "@/components/admin/specialists/specialist-columns"
import { SpecialistForm } from "@/components/admin/specialists/specialist-form"
import { deactivateSpecialist } from "@/actions/specialists"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Plus } from "lucide-react"

type Specialist = {
  id: string
  name: string
  photoUrl: string | null
  bio: string | null
  isActive: boolean
  workingHours: Record<string, { start: string; end: string } | null>
  services: { serviceId: string; service: { id: string; name: string } }[]
}

type Service = {
  id: string
  name: string
}

type BusinessHours = {
  id: string
  day: number
  open: string
  close: string
  isClosed: boolean
}

interface SpecialistsPageClientProps {
  specialists: Specialist[]
  activeServices: Service[]
  businessHours: BusinessHours[]
}

export function SpecialistsPageClient({
  specialists,
  activeServices,
  businessHours,
}: SpecialistsPageClientProps) {
  const router = useRouter()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingSpecialist, setEditingSpecialist] = useState<Specialist | null>(null)
  const [deactivateError, setDeactivateError] = useState<string | null>(null)

  function handleAdd() {
    setEditingSpecialist(null)
    setSheetOpen(true)
  }

  function handleEdit(specialist: SpecialistWithServices) {
    setEditingSpecialist(specialist as unknown as Specialist)
    setSheetOpen(true)
  }

  async function handleDeactivate(specialist: SpecialistWithServices) {
    setDeactivateError(null)
    const action = specialist.isActive ? "deactivate" : "delete"
    if (!confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} "${specialist.name}"?`)) return

    const result = await deactivateSpecialist(specialist.id)
    if (result.error) {
      setDeactivateError(result.error)
    } else {
      router.refresh()
    }
  }

  function handleFormSuccess() {
    setSheetOpen(false)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Specialists</h1>
        <Button
          onClick={handleAdd}
          className="bg-violet-600 hover:bg-violet-700"
        >
          <Plus className="mr-2 h-4 w-4" /> Add Specialist
        </Button>
      </div>

      {deactivateError && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">
          {deactivateError}
        </div>
      )}

      <DataTable
        columns={specialistColumns({
          onEdit: handleEdit,
          onDeactivate: handleDeactivate,
        })}
        data={specialists}
        searchKey="name"
        searchPlaceholder="Search specialists..."
      />

      <Sheet open={sheetOpen} onOpenChange={(open) => {
        if (!open) setSheetOpen(false)
      }}>
        <SheetContent side="right" className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {editingSpecialist ? "Edit Specialist" : "Add Specialist"}
            </SheetTitle>
            <SheetDescription>
              {editingSpecialist
                ? "Update specialist details below."
                : "Fill in the specialist details below."}
            </SheetDescription>
          </SheetHeader>
          <SpecialistForm
            specialist={editingSpecialist}
            services={activeServices}
            businessHoursDefault={businessHours}
            onSuccess={handleFormSuccess}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}
