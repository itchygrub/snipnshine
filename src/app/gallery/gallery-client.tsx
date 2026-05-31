"use client"

import { useState } from "react"
import { GalleryCarousel } from "@/components/gallery/gallery-carousel"
import { GalleryFilters } from "@/components/gallery/gallery-filters"
import type { GalleryItemWithRelations } from "@/components/admin/gallery/gallery-columns"

interface GalleryClientProps {
  items: GalleryItemWithRelations[]
  categories: string[]
}

export function GalleryClient({ items, categories }: GalleryClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All")

  const filteredItems =
    selectedCategory === "All"
      ? items
      : items.filter((item) => item.category === selectedCategory)

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-6 py-12">
        {/* Page header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Our Work</h1>
          <p className="text-lg text-slate-600">See the transformation</p>
        </div>

        {/* Category filters */}
        {categories.length > 0 && (
          <div className="mb-8 flex justify-center">
            <GalleryFilters
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>
        )}

        {/* Gallery carousel or empty state */}
        {filteredItems.length > 0 ? (
          <GalleryCarousel items={filteredItems} />
        ) : (
          <div className="flex items-center justify-center py-16">
            <p className="text-slate-500 text-lg">No gallery items yet. Check back soon!</p>
          </div>
        )}
      </div>
    </div>
  )
}