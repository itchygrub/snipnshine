import { prisma } from "@/lib/prisma"
import { ServiceCatalog } from "@/components/client/service-catalog"
import { SpecialistSection } from "@/components/client/specialist-section"

export default async function ServicesPage() {
  // Fetch categories with their active services
  const allCategories = await prisma.serviceCategory.findMany({
    include: {
      services: {
        where: { isActive: true },
        orderBy: { name: "asc" },
      },
    },
    orderBy: { sortOrder: "asc" },
  })

  // Only show categories that have at least one active service
  const categories = allCategories.filter(
    (category) => category.services.length > 0
  )

  // Fetch active specialists with their services
  const specialists = await prisma.specialist.findMany({
    where: { isActive: true },
    include: {
      services: {
        include: {
          service: {
            select: {
              id: true,
              name: true,
              durationMinutes: true,
              price: true,
            },
          },
        },
      },
    },
    orderBy: { name: "asc" },
  })

  // Serialize Prisma Decimal to number for client components
  const serializedCategories = categories.map((category) => ({
    ...category,
    services: category.services.map((service) => ({
      ...service,
      price: Number(service.price),
    })),
  }))

  const serializedSpecialists = specialists.map((specialist) => ({
    ...specialist,
    services: specialist.services.map((ss) => ({
      ...ss,
      service: {
        ...ss.service,
        price: Number(ss.service.price),
      },
    })),
  }))

  return (
    <div className="container mx-auto px-6">
      <h1 className="text-4xl font-bold text-center mb-12 pt-16">
        Our Services
      </h1>
      <ServiceCatalog categories={serializedCategories} />
      <SpecialistSection specialists={serializedSpecialists} />
    </div>
  )
}
