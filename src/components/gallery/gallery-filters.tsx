"use client"

import { Button } from "@/components/ui/button"

interface GalleryFiltersProps {
  categories: string[]
  selectedCategory: string
  onSelectCategory: (category: string) => void
}

export function GalleryFilters({ categories, selectedCategory, onSelectCategory }: GalleryFiltersProps) {
  return (
    <div className="flex row overflow-x-auto gap-2 py-2 no-scrollbar">
      {/* "All" tab */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onSelectCategory("All")}
        className={
          selectedCategory === "All"
            ? "bg-violet-100 text-violet-700 border border-violet-200 whitespace-nowrap"
            : "bg-white text-slate-600 hover:bg-slate-50 border border-transparent whitespace-nowrap"
        }
      >
        All
      </Button>

      {/* Category tabs */}
      {categories.map((category) => (
        <Button
          key={category}
          variant="ghost"
          size="sm"
          onClick={() => onSelectCategory(category)}
          className={
            selectedCategory === category
              ? "bg-violet-100 text-violet-700 border border-violet-200 whitespace-nowrap"
              : "bg-white text-slate-600 hover:bg-slate-50 border border-transparent whitespace-nowrap"
          }
        >
          {category}
        </Button>
      ))}
    </div>
  )
}