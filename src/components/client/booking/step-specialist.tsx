"use client"

import { useEffect, useState } from "react"
import { useBookingStore } from "@/lib/store/booking-store"
import { getAvailableSpecialists } from "@/actions/bookings"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"

type Specialist = {
  id: string
  name: string
  bio: string | null
  photoUrl: string | null
  isActive: boolean
  services: Array<{ service: { id: string; name: string; price: number } }>
}

interface StepSpecialistProps {
  serviceId: string
  onNext: () => void
  onBack: () => void
}

export function StepSpecialist({ serviceId, onNext, onBack }: StepSpecialistProps) {
  const { specialistId, setSpecialist } = useBookingStore()
  const [specialists, setSpecialists] = useState<Specialist[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchSpecialists() {
      setLoading(true)
      setError(null)
      try {
        const result = await getAvailableSpecialists(serviceId)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
setSpecialists(result as any)
      } catch {
        setError("Failed to load specialists. Please try again.")
      } finally {
        setLoading(false)
      }
    }
    fetchSpecialists()
  }, [serviceId])

  function handleSelect(id: string) {
    setSpecialist(id)
  }

  function handleNext() {
    if (specialistId) {
      onNext()
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error}</p>
        <Button variant="outline" onClick={onBack}>Go Back</Button>
      </div>
    )
  }

  if (specialists.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">
          No specialists available for this service. Please select a different service.
        </p>
        <Button variant="outline" onClick={onBack}>Go Back</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-1">Select a Specialist</h2>
        <p className="text-sm text-slate-500">
          Choose a specific stylist or let us match you with whoever is available first.
        </p>
      </div>

      {/* "Any Available" option first */}
      <RadioGroup
        value={specialistId ?? ""}
        onValueChange={handleSelect}
        className="space-y-3"
      >
        <div
          className={`
            flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors
            ${specialistId === "any" ? "bg-violet-50 border-violet-600" : "hover:bg-slate-50"}
          `}
          onClick={() => handleSelect("any")}
        >
          <RadioGroupItem value="any" id="any" className="mt-1" />
          <div className="flex-1">
            <Label htmlFor="any" className="font-medium text-slate-900 cursor-pointer">
              Any Available
            </Label>
            <p className="text-sm text-slate-500 mt-0.5">
              We&apos;ll match you with the specialist who has the earliest availability.
            </p>
          </div>
        </div>

        {/* Individual specialist options */}
        {specialists.map((specialist) => {
          const isSelected = specialistId === specialist.id
          return (
            <div
              key={specialist.id}
              className={`
                flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors
                ${isSelected ? "bg-violet-50 border-violet-600" : "hover:bg-slate-50"}
              `}
              onClick={() => handleSelect(specialist.id)}
            >
              <RadioGroupItem value={specialist.id} id={specialist.id} className="mt-1" />
              <div className="flex-1">
                <Label htmlFor={specialist.id} className="font-medium text-slate-900 cursor-pointer">
                  {specialist.name}
                </Label>
                {specialist.bio && (
                  <p className="text-sm text-slate-500 mt-0.5 line-clamp-2">{specialist.bio}</p>
                )}
              </div>
            </div>
          )
        })}
      </RadioGroup>

      <div className="flex gap-3 pt-4">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button
          onClick={handleNext}
          disabled={!specialistId}
          className="bg-violet-600 hover:bg-violet-700 text-white"
        >
          Continue
        </Button>
      </div>
    </div>
  )
}