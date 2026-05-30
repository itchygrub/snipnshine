"use client"

import { useEffect, useState } from "react"
import { useBookingStore } from "@/lib/store/booking-store"
import { StepService } from "./step-service"
import { StepSpecialist } from "./step-specialist"
import { StepDatetime } from "./step-datetime"
import { StepContact } from "./step-contact"
import { BookingConfirmation } from "./booking-confirmation"
import { Check } from "lucide-react"

const STEPS = [
  { number: 1, label: "Service" },
  { number: 2, label: "Specialist" },
  { number: 3, label: "Date & Time" },
  { number: 4, label: "Confirm" },
]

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

interface BookingWizardProps {
  categories: Category[]
  preselectedServiceId: string | null
}

export function BookingWizard({ categories, preselectedServiceId }: BookingWizardProps) {
  const { step, serviceId, reset } = useBookingStore()
  const [bookingId, setBookingId] = useState<string | null>(null)

  // Auto-advance if service is pre-selected via URL param
  useEffect(() => {
    if (preselectedServiceId && serviceId !== preselectedServiceId) {
      useBookingStore.getState().setService(preselectedServiceId)
      useBookingStore.getState().nextStep()
    }
  }, [preselectedServiceId, serviceId])

  function handleSuccess(newBookingId: string) {
    setBookingId(newBookingId)
  }

  function handleBookAnother() {
    setBookingId(null)
    reset()
  }

  // Show confirmation after successful booking
  if (bookingId) {
    return <BookingConfirmation bookingId={bookingId} onBookAnother={handleBookAnother} />
  }

  return (
    <div className="space-y-8">
      {/* Progress indicator */}
      <div className="flex items-center justify-between">
        {STEPS.map((s, idx) => {
          const isComplete = step > s.number
          const isCurrent = step === s.number
          return (
            <div key={s.number} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`
                    flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium
                    ${isComplete ? "bg-green-500 text-white" : ""}
                    ${isCurrent ? "bg-violet-600 text-white" : ""}
                    ${!isComplete && !isCurrent ? "bg-slate-200 text-slate-500" : ""}
                  `}
                >
                  {isComplete ? <Check className="h-4 w-4" /> : s.number}
                </div>
                <span
                  className={`
                    mt-1 text-xs font-medium
                    ${isCurrent ? "text-violet-600" : "text-slate-400"}
                  `}
                >
                  {s.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`
                    flex-1 h-0.5 w-8 mx-2
                    ${step > s.number ? "bg-green-500" : "bg-slate-200"}
                  `}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Step content */}
      <div className="border-t pt-8">
        {step === 1 && <StepService categories={categories} onNext={() => useBookingStore.getState().nextStep()} />}
        {step === 2 && (
          <StepSpecialist
            serviceId={serviceId!}
            onNext={() => useBookingStore.getState().nextStep()}
            onBack={() => useBookingStore.getState().prevStep()}
          />
        )}
        {step === 3 && (
          <StepDatetime
            serviceId={serviceId!}
            onNext={() => useBookingStore.getState().nextStep()}
            onBack={() => useBookingStore.getState().prevStep()}
          />
        )}
        {step === 4 && (
          <StepContact
            onBack={() => useBookingStore.getState().prevStep()}
            onSuccess={handleSuccess}
          />
        )}
      </div>
    </div>
  )
}