"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { DataTable } from "@/components/shared/data-table"
import { categoryColumns, type CategoryWithServices } from "@/components/admin/services/category-columns"
import { serviceColumns, type ServiceWithCategory } from "@/components/admin/services/service-columns"
import { CategoryForm } from "@/components/admin/services/category-form"
import { ServiceForm } from "@/components/admin/services/service-form"
import { deleteCategory, deleteService } from "@/actions/services"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Plus } from "lucide-react"

type Category = {
  id: string
  name: string
  description: string | null
  sortOrder: number
  services: { id: string; name: string; isActive: boolean }[]
}

type Service = {
  id: string
  name: string
  description: string | null
  durationMinutes: number
  price: number
  isActive: boolean
  categoryId: string
  category: { id: string; name: string }
}

interface ServicesPageClientProps {
  categories: Category[]
  services: Service[]
}

type SheetState =
  | { type: "category"; editing: Category | null }
  | { type: "service"; editing: Service | null }
  | null

export function ServicesPageClient({ categories, services }: ServicesPageClientProps) {
  const router = useRouter()
  const [sheetState, setSheetState] = useState<SheetState>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  function handleAddCategory() {
    setSheetState({ type: "category", editing: null })
  }

  function handleAddService() {
    setSheetState({ type: "service", editing: null })
  }

  function handleEditCategory(category: CategoryWithServices) {
    setSheetState({ type: "category", editing: category as unknown as Category })
  }

  function handleEditService(service: ServiceWithCategory) {
    setSheetState({ type: "service", editing: service as unknown as Service })
  }

  async function handleDeleteCategory(category: CategoryWithServices) {
    setDeleteError(null)
    if (!confirm(`Delete "${category.name}"? This cannot be undone.`)) return

    const result = await deleteCategory(category.id)
    if (result.error) {
      setDeleteError(result.error)
    } else {
      router.refresh()
    }
  }

  async function handleDeleteService(service: ServiceWithCategory) {
    setDeleteError(null)
    const action = service.isActive ? "deactivate" : "delete"
    if (!confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} "${service.name}"?`)) return

    const result = await deleteService(service.id)
    if (result.error) {
      setDeleteError(result.error)
    } else {
      router.refresh()
    }
  }

  function handleFormSuccess() {
    setSheetState(null)
    router.refresh()
  }

  const isCategorySheet = sheetState?.type === "category"
  const isServiceSheet = sheetState?.type === "service"

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Services</h1>
        <div className="flex gap-2">
          <Button
            onClick={handleAddCategory}
            className="bg-violet-600 hover:bg-violet-700"
          >
            <Plus className="mr-2 h-4 w-4" /> Add Category
          </Button>
          <Button
            onClick={handleAddService}
            className="bg-violet-600 hover:bg-violet-700"
          >
            <Plus className="mr-2 h-4 w-4" /> Add Service
          </Button>
        </div>
      </div>

      {deleteError && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">
          {deleteError}
        </div>
      )}

      {/* Categories Section */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Categories</h2>
        <DataTable
          columns={categoryColumns({
            onEdit: handleEditCategory,
            onDelete: handleDeleteCategory,
          })}
          data={categories}
          searchKey="name"
          searchPlaceholder="Search categories..."
        />
      </div>

      {/* Services Section */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Services</h2>
        <DataTable
          columns={serviceColumns({
            onEdit: handleEditService,
            onDelete: handleDeleteService,
          })}
          data={services}
          searchKey="name"
          searchPlaceholder="Search services..."
        />
      </div>

      {/* Category Sheet */}
      <Sheet open={isCategorySheet} onOpenChange={(open) => {
        if (!open) setSheetState(null)
      }}>
        <SheetContent side="right" className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {sheetState?.editing ? "Edit Category" : "Add Category"}
            </SheetTitle>
            <SheetDescription>
              {sheetState?.editing
                ? "Update category details below."
                : "Fill in the category details below."}
            </SheetDescription>
          </SheetHeader>
          <CategoryForm
            category={sheetState?.type === "category" ? sheetState.editing : null}
            onSuccess={handleFormSuccess}
          />
        </SheetContent>
      </Sheet>

      {/* Service Sheet */}
      <Sheet open={isServiceSheet} onOpenChange={(open) => {
        if (!open) setSheetState(null)
      }}>
        <SheetContent side="right" className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {sheetState?.editing ? "Edit Service" : "Add Service"}
            </SheetTitle>
            <SheetDescription>
              {sheetState?.editing
                ? "Update service details below."
                : "Fill in the service details below."}
            </SheetDescription>
          </SheetHeader>
          <ServiceForm
            service={sheetState?.type === "service" ? sheetState.editing : null}
            categories={categories.map((c) => ({ id: c.id, name: c.name }))}
            onSuccess={handleFormSuccess}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}
