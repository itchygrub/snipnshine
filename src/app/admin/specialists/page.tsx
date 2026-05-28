import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { SpecialistsPageClient } from "./specialists-page-client"

export default async function SpecialistsPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const [specialistsRaw, activeServices, businessHours] = await Promise.all([
    prisma.specialist.findMany({
      include: {
        services: {
          include: {
            service: true,
          },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.service.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.businessHours.findMany({
      orderBy: { day: "asc" },
    }),
  ])

  // Serialize Prisma types for client component compatibility
  const specialists = specialistsRaw.map((s) => ({
    ...s,
    workingHours: s.workingHours as Record<string, { start: string; end: string } | null>,
    services: s.services.map((ss) => ({
      ...ss,
      service: {
        ...ss.service,
        price: Number(ss.service.price),
      },
    })),
  }))

  return (
    <SpecialistsPageClient
      specialists={specialists}
      activeServices={activeServices}
      businessHours={businessHours}
    />
  )
}
