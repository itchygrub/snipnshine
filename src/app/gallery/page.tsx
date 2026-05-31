import type { Metadata } from "next"
import { getPublishedGalleryItems } from "@/actions/gallery"
import { GalleryClient } from "./gallery-client"

export const metadata: Metadata = {
  title: "Our Work | snipNshine",
  description: "Browse our gallery of before and after photos showcasing snipNshine hair salon transformations.",
}

export default async function GalleryPage() {
  const items = await getPublishedGalleryItems()

  // Extract unique categories from published items, filter null/empty, deduplicate
  const categories = Array.from(
    new Set(
      items
        .map((item) => item.category)
        .filter((cat): cat is string => cat !== null && cat !== undefined && cat !== "")
    )
  ).sort()

  return <GalleryClient items={items as GalleryClientProps["items"]} categories={categories} />
}

type GalleryItemBase = {
  id: string
  title: string | null
  description: string | null
  beforeImageUrl: string
  afterImageUrl: string
  isPublished: boolean
  sortOrder: number
  category: string | null
  createdAt: Date
  service: { id: string; name: string } | null
  specialist: { id: string; name: string } | null
}

type GalleryClientProps = {
  items: GalleryItemBase[]
  categories: string[]
}