"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { DataTable } from "@/components/shared/data-table"
import { galleryColumns, type GalleryItemWithRelations } from "@/components/admin/gallery/gallery-columns"
import { GalleryForm } from "@/components/admin/gallery/gallery-form"
import { deleteGalleryItem, toggleGalleryPublish, reorderGalleryItems } from "@/actions/gallery"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Plus } from "lucide-react"

type Service = {
  id: string
  name: string
}

type Specialist = {
  id: string
  name: string
}

interface GalleryPageClientProps {
  galleryItems: GalleryItemWithRelations[]
  services: Service[]
  specialists: Specialist[]
}

type SheetState =
  | { type: "gallery"; editing: GalleryItemWithRelations | null }
  | null

export function GalleryPageClient({
  galleryItems,
  services,
  specialists,
}: GalleryPageClientProps) {
  const router = useRouter()
  const [sheetState, setSheetState] = useState<SheetState>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  function handleAddGallery() {
    setSheetState({ type: "gallery", editing: null })
  }

  function handleEditGallery(item: GalleryItemWithRelations) {
    setSheetState({ type: "gallery", editing: item })
  }

  async function handleDeleteGalleryItem(item: GalleryItemWithRelations) {
    setDeleteError(null)
    if (!confirm(`Delete "${item.title || "Untitled"}"? This cannot be undone.`)) return

    const result = await deleteGalleryItem(item.id)
    if (result.error) {
      setDeleteError(result.error)
    } else {
      router.refresh()
    }
  }

  async function handleTogglePublish(item: GalleryItemWithRelations) {
    const result = await toggleGalleryPublish(item.id)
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

  const isGallerySheet = sheetState?.type === "gallery"

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Gallery</h1>
        <Button
          onClick={handleAddGallery}
          className="bg-violet-600 hover:bg-violet-700"
        >
          <Plus className="mr-2 h-4 w-4" /> Add Gallery Item
        </Button>
      </div>

      {deleteError && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">
          {deleteError}
        </div>
      )}

      {/* Gallery Items Table */}
      <DataTable
        columns={galleryColumns({
          onEdit: handleEditGallery,
          onDelete: handleDeleteGalleryItem,
          onTogglePublish: handleTogglePublish,
        })}
        data={galleryItems}
        searchKey="title"
        searchPlaceholder="Search gallery items..."
      />

      {/* Gallery Sheet */}
      <Sheet
        open={isGallerySheet}
        onOpenChange={(open) => {
          if (!open) setSheetState(null)
        }}
      >
        <SheetContent side="right" className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {sheetState?.editing ? "Edit Gallery Item" : "Add Gallery Item"}
            </SheetTitle>
            <SheetDescription>
              {sheetState?.editing
                ? "Update gallery item details below."
                : "Fill in the gallery item details below."}
            </SheetDescription>
          </SheetHeader>
          <GalleryForm
            galleryItem={sheetState?.type === "gallery" ? sheetState.editing : null}
            services={services}
            specialists={specialists}
            onSuccess={handleFormSuccess}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}