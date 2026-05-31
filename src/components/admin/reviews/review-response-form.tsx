"use client"

import { useState } from "react"
import { respondToReview } from "@/actions/reviews"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"

interface ReviewResponseFormProps {
  reviewId: string
  existingResponse: string | null
  onSuccess: () => void
  onCancel: () => void
}

export function ReviewResponseForm({
  reviewId,
  existingResponse,
  onSuccess,
  onCancel,
}: ReviewResponseFormProps) {
  const [responseText, setResponseText] = useState(existingResponse ?? "")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const MAX_CHARS = 500

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!responseText.trim()) {
      setError("Response cannot be empty.")
      return
    }

    if (responseText.length > MAX_CHARS) {
      setError(`Response must be ${MAX_CHARS} characters or less.`)
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const result = await respondToReview(reviewId, responseText.trim())

      if (result && "error" in result) {
        setError((result as { error: string }).error)
      } else {
        onSuccess()
      }
    } catch {
      setError("Failed to submit response. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Existing response display */}
      {existingResponse && (
        <div className="rounded-md bg-slate-50 border border-slate-200 p-3">
          <p className="text-sm font-medium text-slate-500 mb-1">Current response:</p>
          <p className="text-sm text-slate-700">{existingResponse}</p>
        </div>
      )}

      {/* Response textarea */}
      <div className="space-y-2">
        <Label htmlFor="adminResponse">Your Response</Label>
        <Textarea
          id="adminResponse"
          value={responseText}
          onChange={(e) => setResponseText(e.target.value)}
          placeholder="Write a response to this review..."
          rows={4}
          maxLength={MAX_CHARS}
        />
        <div className="flex justify-between items-center">
          {error && <p className="text-sm text-destructive">{error}</p>}
          <p className="text-xs text-muted-foreground ml-auto">
            {responseText.length}/{MAX_CHARS}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          type="submit"
          size="sm"
          disabled={isSubmitting || !responseText.trim()}
        >
          {isSubmitting ? "Posting..." : existingResponse ? "Update Response" : "Post Response"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}