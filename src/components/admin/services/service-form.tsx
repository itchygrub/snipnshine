"use client"

import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { serviceSchema, type ServiceInput } from "@/lib/validations/services"
import { createService, updateService, deleteService } from "@/actions/services"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useState } from "react"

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
}

interface ServiceFormProps {
  service?: Service | null
  categories: Category[]
  onSuccess: () => void
}

export function ServiceForm({ service, categories, onSuccess }: ServiceFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ServiceInput>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: service?.name ?? "",
      description: service?.description ?? null,
      durationMinutes: service?.durationMinutes ?? 30,
      price: service ? String(service.price) : "",
      categoryId: service?.categoryId ?? "",
      isActive: service?.isActive ?? true,
    },
  })

  async function onSubmit(data: ServiceInput) {
    setError(null)
    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append("name", data.name)
      formData.append("description", data.description ?? "")
      formData.append("durationMinutes", String(data.durationMinutes))
      formData.append("price", data.price)
      formData.append("categoryId", data.categoryId)
      formData.append("isActive", data.isActive ? "on" : "off")

      const result = service
        ? await updateService(service.id, formData)
        : await createService(formData)

      if (result.error) {
        setError(result.error)
      } else {
        onSuccess()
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
          placeholder="Service name"
          {...register("name")}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Optional description"
          {...register("description")}
        />
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="durationMinutes">Duration (minutes)</Label>
        <Input
          id="durationMinutes"
          type="text"
          inputMode="numeric"
          placeholder="30"
          {...register("durationMinutes", { valueAsNumber: true })}
        />
        {errors.durationMinutes && (
          <p className="text-sm text-destructive">{errors.durationMinutes.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="price">Price ($)</Label>
        <Input
          id="price"
          type="text"
          inputMode="decimal"
          placeholder="0.00"
          {...register("price")}
        />
        {errors.price && (
          <p className="text-sm text-destructive">{errors.price.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Category</Label>
        <Controller
          name="categoryId"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.categoryId && (
          <p className="text-sm text-destructive">{errors.categoryId.message}</p>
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

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <Button
        type="submit"
        className="w-full bg-violet-600 hover:bg-violet-700"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Saving..." : service ? "Update Service" : "Create Service"}
      </Button>
    </form>
  )
}
