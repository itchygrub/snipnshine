import { Suspense } from "react"
import { prisma } from "@/lib/prisma"
import { BookingWizard } from "@/components/client/booking/booking-wizard"

type Service = {
  id: string
  name: string
  description: string | null
  durationMinutes: number
  price: number
  isActive: boolean
  categoryId: string
}

type Category = {
  id: string
  name: string
  description: string | null
  sortOrder: number
  services: Service[]
}

interface BookPageProps {
  searchParams: Promise<{ service?: string }>
}

async function getServiceCategories() {
  const categories = await prisma.serviceCategory.findMany({
    include: {
      services: {
        where: { isActive: true },
        orderBy: { name: "asc" },
      },
    },
    orderBy: { sortOrder: "asc" },
  })
  return categories
}

async function getServiceById(serviceId: string) {
  const service = await prisma.service.findUnique({
    where: { id: serviceId, isActive: true },
    select: { id: true },
  })
  return service
}

export default async function BookPage({ searchParams }: BookPageProps) {
  const params = await searchParams
  const preselectedServiceId = params.service ?? null

  // If service ID provided, verify it exists and is active
  let validPreselectedId: string | null = null
  if (preselectedServiceId) {
    const service = await getServiceById(preselectedServiceId)
    validPreselectedId = service?.id ?? null
  }

  const categories = await getServiceCategories()

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">
          Book Your Appointment
        </h1>
        <Suspense fallback={<BookingWizardLoading />}>
          <BookingWizard
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            categories={categories as any}
            preselectedServiceId={validPreselectedId}
          />
        </Suspense>
      </div>
    </div>
  )
}

function BookingWizardLoading() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="h-8 w-8 rounded-full border-4 border-violet-200 border-t-violet-600 animate-spin" />
    </div>
  )
}