"use client"

import { useState } from "react"
import { uploadGalleryImage } from "@/actions/gallery"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Upload, Loader2 } from "lucide-react"
import { generateBlobFilename } from "@/lib/blob"

interface GalleryUploadProps {
  onBeforeUpload: () => void
  onAfterUpload: (url: string, field: "beforeImageUrl" | "afterImageUrl") => void
}

export function GalleryUpload({ onBeforeUpload, onAfterUpload }: GalleryUploadProps) {
  const [uploadingBefore, setUploadingBefore] = useState(false)
  const [uploadingAfter, setUploadingAfter] = useState(false)

  async function handleBeforeImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingBefore(true)
    onBeforeUpload()

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("filename", generateBlobFilename(file.name, "gallery"))

      const result = await uploadGalleryImage(formData)

      if (result.error) {
        alert(result.error)
      } else if (result.url) {
        onAfterUpload(result.url, "beforeImageUrl")
      }
    } catch (error) {
      console.error("Upload failed:", error)
      alert("Upload failed. Please try again.")
    } finally {
      setUploadingBefore(false)
    }
  }

  async function handleAfterImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingAfter(true)
    onBeforeUpload()

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("filename", generateBlobFilename(file.name, "gallery"))

      const result = await uploadGalleryImage(formData)

      if (result.error) {
        alert(result.error)
      } else if (result.url) {
        onAfterUpload(result.url, "afterImageUrl")
      }
    } catch (error) {
      console.error("Upload failed:", error)
      alert("Upload failed. Please try again.")
    } finally {
      setUploadingAfter(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Before Image</label>
        <div className="flex items-center gap-2">
          <Input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleBeforeImageChange}
            disabled={uploadingBefore}
            className="flex-1"
          />
          {uploadingBefore && (
            <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
          )}
          {!uploadingBefore && (
            <Upload className="h-4 w-4 text-slate-500" />
          )}
        </div>
        <p className="text-xs text-slate-500">JPEG, PNG, or WebP, max 10MB</p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">After Image</label>
        <div className="flex items-center gap-2">
          <Input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleAfterImageChange}
            disabled={uploadingAfter}
            className="flex-1"
          />
          {uploadingAfter && (
            <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
          )}
          {!uploadingAfter && (
            <Upload className="h-4 w-4 text-slate-500" />
          )}
        </div>
        <p className="text-xs text-slate-500">JPEG, PNG, or WebP, max 10MB</p>
      </div>
    </div>
  )
}