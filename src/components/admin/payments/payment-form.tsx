"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { recordPayment } from "@/actions/payments"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface PaymentFormProps {
  bookingId: string
  currentAmount: number
  onSuccess: () => void
  onCancel: () => void
}

export function PaymentForm({
  bookingId,
  currentAmount,
  onSuccess,
  onCancel,
}: PaymentFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<string>("")

  const handlePaymentMethodChange = (value: string | null) => {
    if (value) setPaymentMethod(value)
  }

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true)
    setError(null)
    try {
      const result = await recordPayment(formData)
      if (result && "success" in result && result.success) {
        router.refresh()
        onSuccess()
      } else if (result && "error" in result) {
        setError((result as { error: string }).error)
      }
    } catch {
      setError("Failed to record payment")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4 py-4 border-t border-slate-200">
      {/* Hidden bookingId */}
      <input type="hidden" name="bookingId" value={bookingId} />

      {/* Error Message */}
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      {/* Amount */}
      <div className="space-y-2">
        <Label htmlFor="paymentAmount">Amount</Label>
        <Input
          id="paymentAmount"
          name="paymentAmount"
          type="number"
          step="0.01"
          min="0.01"
          defaultValue={currentAmount.toFixed(2)}
          required
        />
      </div>

      {/* Payment Method */}
      <div className="space-y-2">
        <Label htmlFor="paymentMethod">Payment Method</Label>
        <Select value={paymentMethod} onValueChange={handlePaymentMethodChange} required>
          <SelectTrigger>
            <SelectValue placeholder="Select method" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cash">Cash</SelectItem>
            <SelectItem value="card">Card</SelectItem>
            <SelectItem value="transfer">Transfer</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
        <input type="hidden" name="paymentMethod" value={paymentMethod} />
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Button type="submit" size="sm" disabled={isSubmitting || !paymentMethod}>
          {isSubmitting ? "Recording..." : "Record Payment"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}