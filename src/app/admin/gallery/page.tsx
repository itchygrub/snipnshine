import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { GalleryPageClient } from "./gallery-page-client"

export default async function GalleryPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const galleryItemsRaw = await prisma.galleryItem.findMany({
    include: {
      service: { select: { id: true, name: true } },
      specialist: { select: { id: true, name: true } },
    },
    orderBy: { sortOrder: "asc" },
  })

  // Serialize for client component
  const galleryItems = galleryItemsRaw.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    beforeImageUrl: item.beforeImageUrl,
    afterImageUrl: item.afterImageUrl,
    isPublished: item.isPublished,
    sortOrder: item.sortOrder,
    category: item.category,
    service: item.service,
    specialist: item.specialist,
    createdAt: item.createdAt,
  }))

  const servicesRaw = await prisma.service.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  })

  const specialistsRaw = await prisma.specialist.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  })

  return (
    <GalleryPageClient
      galleryItems={galleryItems}
      services={servicesRaw}
      specialists={specialistsRaw}
    />
  )
}