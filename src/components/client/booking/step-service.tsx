"use client"

import { useBookingStore } from "@/lib/store/booking-store"
import { Clock, DollarSign } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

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

interface StepServiceProps {
  categories: Category[]
  onNext: () => void
}

export function StepService({ categories, onNext }: StepServiceProps) {
  const { serviceId, setService } = useBookingStore()

  function handleSelect(serviceId: string) {
    setService(serviceId)
    onNext()
  }

  if (categories.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No services available yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {categories.map((category) => (
        <div key={category.id}>
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            {category.name}
          </h2>
          <div className="space-y-3">
            {category.services.map((service) => {
              const isSelected = serviceId === service.id
              return (
                <Card
                  key={service.id}
                  className={`
                    cursor-pointer transition-colors
                    ${isSelected ? "bg-violet-50 border-violet-600" : "hover:bg-slate-50"}
                  `}
                  onClick={() => handleSelect(service.id)}
                >
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-slate-900">{service.name}</h3>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="flex items-center gap-1 text-sm text-slate-500">
                          <Clock className="h-3 w-3" />
                          {service.durationMinutes} min
                        </span>
                        <span className="flex items-center gap-1 text-sm font-medium text-violet-600">
                          <DollarSign className="h-3 w-3" />
                          {typeof service.price === "number" ? service.price : Number(service.price)}
                        </span>
                      </div>
                      {service.description && (
                        <p className="text-sm text-slate-500 mt-1">{service.description}</p>
                      )}
                    </div>
                    <Button
                      variant={isSelected ? "default" : "outline"}
                      className={
                        isSelected
                          ? "bg-violet-600 hover:bg-violet-700 text-white"
                          : "border-violet-600 text-violet-600 hover:bg-violet-50"
                      }
                    >
                      Select
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}