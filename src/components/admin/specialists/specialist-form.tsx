"use client"

import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { specialistSchema, type SpecialistInput } from "@/lib/validations/specialists"
import { createSpecialist, updateSpecialist } from "@/actions/specialists"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { WorkingHoursGrid } from "./working-hours-grid"
import { useState } from "react"
import { useRouter } from "next/navigation"

type Specialist = {
  id: string
  name: string
  photoUrl: string | null
  bio: string | null
  isActive: boolean
  workingHours: Record<string, { start: string; end: string } | null>
  services: { serviceId: string; service: { id: string; name: string } }[]
}

type Service = {
  id: string
  name: string
}

type BusinessHours = {
  id: string
  day: number
  open: string
  close: string
  isClosed: boolean
}

interface SpecialistFormProps {
  specialist?: Specialist | null
  services: Service[]
  businessHoursDefault: BusinessHours[]
  onSuccess: () => void
}

// Map BusinessHours day numbers to workingHours keys
// BusinessHours: 0=Sunday, 1=Monday, ..., 6=Saturday
// workingHours: mon, tue, wed, thu, fri, sat, sun
const DAY_KEY_MAP: Record<number, string> = {
  0: "sun",
  1: "mon",
  2: "tue",
  3: "wed",
  4: "thu",
  5: "fri",
  6: "sat",
}

function businessHoursToWorkingHours(businessHours: BusinessHours[]) {
  const defaults: Record<string, { start: string; end: string } | null> = {
    mon: null,
    tue: null,
    wed: null,
    thu: null,
    fri: null,
    sat: null,
    sun: null,
  }

  for (const bh of businessHours) {
    const key = DAY_KEY_MAP[bh.day]
    if (key) {
      defaults[key] = bh.isClosed ? null : { start: bh.open, end: bh.close }
    }
  }

  return defaults
}

export function SpecialistForm({
  specialist,
  services,
  businessHoursDefault,
  onSuccess,
}: SpecialistFormProps) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Pre-fill serviceIds from specialist.services in edit mode (Anti-Pitfall #4)
  const defaultServiceIds = specialist
    ? specialist.services.map((s) => s.serviceId)
    : []

  // Pre-fill workingHours from specialist data or business hours defaults
  const defaultWorkingHours = specialist
    ? specialist.workingHours
    : businessHoursToWorkingHours(businessHoursDefault)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<SpecialistInput>({
    resolver: zodResolver(specialistSchema),
    defaultValues: {
      name: specialist?.name ?? "",
      bio: specialist?.bio ?? null,
      photoUrl: specialist?.photoUrl ?? "",
      isActive: specialist?.isActive ?? true,
      workingHours: defaultWorkingHours as SpecialistInput["workingHours"],
      serviceIds: defaultServiceIds,
    },
  })

  async function onSubmit(data: SpecialistInput) {
    setError(null)
    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append("name", data.name)
      formData.append("bio", data.bio ?? "")
      formData.append("photoUrl", data.photoUrl ?? "")
      formData.append("isActive", data.isActive ? "on" : "off")
      formData.append("workingHours", JSON.stringify(data.workingHours))
      formData.append("serviceIds", JSON.stringify(data.serviceIds))

      const result = specialist
        ? await updateSpecialist(specialist.id, formData)
        : await createSpecialist(formData)

      if (result.error) {
        setError(result.error)
      } else {
        onSuccess()
        router.refresh()
      }
    } catch {
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 px-4 pb-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          placeholder="Specialist name"
          {...register("name")}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Bio</Label>
        <Textarea
          id="bio"
          placeholder="Optional bio"
          {...register("bio")}
        />
        {errors.bio && (
          <p className="text-sm text-destructive">{errors.bio.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="photoUrl">Photo URL</Label>
        <Input
          id="photoUrl"
          type="url"
          placeholder="https://example.com/photo.jpg"
          {...register("photoUrl")}
        />
        {errors.photoUrl && (
          <p className="text-sm text-destructive">{errors.photoUrl.message}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Controller
          name="isActive"
          control={control}
          render={({ field }) => (
            <Switch
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          )}
        />
        <Label>Active</Label>
      </div>

      {/* Working Hours Grid */}
      <WorkingHoursGrid />
      {errors.workingHours && (
        <p className="text-sm text-destructive">{errors.workingHours.message}</p>
      )}

      {/* Service Assignment Checkboxes (D-04) */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">Services Offered</Label>
        <div className="grid grid-cols-2 gap-2">
          {services.map((service) => (
            <Controller
              key={service.id}
              name="serviceIds"
              control={control}
              render={({ field }) => {
                const isChecked = field.value?.includes(service.id)
                return (
                  <label className="flex items-center gap-2 rounded-md border p-2 cursor-pointer hover:bg-accent">
                    <Checkbox
                      checked={isChecked}
                      onCheckedChange={(checked) => {
                        const current = field.value ?? []
                        if (checked) {
                          field.onChange([...current, service.id])
                        } else {
                          field.onChange(current.filter((id: string) => id !== service.id))
                        }
                      }}
                    />
                    <span className="text-sm">{service.name}</span>
                  </label>
                )
              }}
            />
          ))}
        </div>
        {errors.serviceIds && (
          <p className="text-sm text-destructive">{errors.serviceIds.message}</p>
        )}
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <Button
        type="submit"
        className="w-full bg-violet-600 hover:bg-violet-700"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Saving..." : specialist ? "Update Specialist" : "Create Specialist"}
      </Button>
    </form>
  )
}
