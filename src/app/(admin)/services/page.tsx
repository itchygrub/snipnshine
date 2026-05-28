import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { ServicesPageClient } from "./services-page-client"

export default async function ServicesPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const categories = await prisma.serviceCategory.findMany({
    include: {
      services: {
        where: { isActive: true },
        orderBy: { name: "asc" },
      },
    },
    orderBy: { sortOrder: "asc" },
  })

  const servicesRaw = await prisma.service.findMany({
    include: {
      category: { select: { id: true, name: true } },
    },
    orderBy: { name: "asc" },
  })

  // Serialize Prisma Decimal to number for client component
  const services = servicesRaw.map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description,
    durationMinutes: s.durationMinutes,
    price: Number(s.price),
    isActive: s.isActive,
    categoryId: s.categoryId,
    category: s.category,
  }))

  return <ServicesPageClient categories={categories} services={services} />
}
