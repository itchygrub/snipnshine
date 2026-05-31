"use client"

import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { galleryItemSchema } from "@/lib/validations/gallery"
import { createGalleryItem, updateGalleryItem } from "@/actions/gallery"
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
import type { GalleryItemWithRelations } from "./gallery-columns"

type Service = {
  id: string
  name: string
}

type Specialist = {
  id: string
  name: string
}

interface GalleryFormProps {
  galleryItem?: GalleryItemWithRelations | null
  services: Service[]
  specialists: Specialist[]
  onSuccess: () => void
}

export function GalleryForm({
  galleryItem,
  services,
  specialists,
  onSuccess,
}: GalleryFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(galleryItemSchema),
    defaultValues: {
      title: galleryItem?.title ?? "",
      description: galleryItem?.description ?? "",
      category: galleryItem?.category ?? "",
      serviceId: galleryItem?.service?.id ?? "",
      specialistId: galleryItem?.specialist?.id ?? "",
      sortOrder: galleryItem?.sortOrder ?? 0,
      isPublished: galleryItem?.isPublished ?? false,
    },
  })

  async function onSubmit(data: any) {
    setError(null)
    setIsSubmitting(true)

    try {
      const formData = new FormData()
      // Include existing image URLs (upload is handled separately by parent component)
      formData.append("beforeImageUrl", galleryItem?.beforeImageUrl ?? "")
      formData.append("afterImageUrl", galleryItem?.afterImageUrl ?? "")
      formData.append("title", data.title ?? "")
      formData.append("description", data.description ?? "")
      formData.append("category", data.category ?? "")
      formData.append("serviceId", data.serviceId ?? "")
      formData.append("specialistId", data.specialistId ?? "")
      formData.append("isPublished", data.isPublished ? "on" : "off")

      const result = galleryItem
        ? await updateGalleryItem(galleryItem.id, formData)
        : await createGalleryItem(formData)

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
      {/* Image URLs - passed as hidden fields, set by parent after upload */}
      <input type="hidden" {...register("serviceId")} />
      <input type="hidden" {...register("specialistId")} />

      {/* Current Images Display (when editing) */}
      {galleryItem && (
        <div className="space-y-2">
          <Label>Current Images</Label>
          <div className="flex gap-2">
            <div>
              <p className="text-sm text-slate-500 mb-1">Before</p>
              <img
                src={galleryItem.beforeImageUrl}
                alt="Before"
                className="h-24 w-24 rounded object-cover border"
              />
            </div>
            <div>
              <p className="text-sm text-slate-500 mb-1">After</p>
              <img
                src={galleryItem.afterImageUrl}
                alt="After"
                className="h-24 w-24 rounded object-cover border"
              />
            </div>
          </div>
          <p className="text-xs text-slate-500">
            To change images, use the upload component above the form.
          </p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          placeholder="Optional title"
          {...register("title")}
        />
        {errors.title && (
          <p className="text-sm text-destructive">{String(errors.title.message)}</p>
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
          <p className="text-sm text-destructive">{String(errors.description.message)}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Input
          id="category"
          placeholder="e.g., Haircuts, Color, Styling"
          {...register("category")}
        />
        {errors.category && (
          <p className="text-sm text-destructive">{String(errors.category.message)}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Service</Label>
        <Controller
          name="serviceId"
          control={control}
          render={({ field }) => (
            <Select
              value={field.value ?? ""}
              onValueChange={(value) => field.onChange(value || null)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a service (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {services.map((service) => (
                  <SelectItem key={service.id} value={service.id}>
                    {service.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.serviceId && (
          <p className="text-sm text-destructive">{String(errors.serviceId.message)}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Specialist</Label>
        <Controller
          name="specialistId"
          control={control}
          render={({ field }) => (
            <Select
              value={field.value ?? ""}
              onValueChange={(value) => field.onChange(value || null)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a specialist (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                {specialists.map((specialist) => (
                  <SelectItem key={specialist.id} value={specialist.id}>
                    {specialist.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.specialistId && (
          <p className="text-sm text-destructive">{String(errors.specialistId.message)}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Controller
          name="isPublished"
          control={control}
          render={({ field }) => (
            <Switch
              checked={field.value ?? false}
              onCheckedChange={field.onChange}
            />
          )}
        />
        <Label>Published</Label>
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <Button
        type="submit"
        className="w-full bg-violet-600 hover:bg-violet-700"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Saving..." : galleryItem ? "Update Gallery Item" : "Create Gallery Item"}
      </Button>
    </form>
  )
}