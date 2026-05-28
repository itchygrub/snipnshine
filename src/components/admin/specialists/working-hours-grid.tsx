"use client"

import { useFormContext, Controller } from "react-hook-form"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const DAYS = [
  { key: "mon", label: "Monday" },
  { key: "tue", label: "Tuesday" },
  { key: "wed", label: "Wednesday" },
  { key: "thu", label: "Thursday" },
  { key: "fri", label: "Friday" },
  { key: "sat", label: "Saturday" },
  { key: "sun", label: "Sunday" },
] as const

type WorkingHours = Record<string, { start: string; end: string } | null>

export function WorkingHoursGrid() {
  const { control } = useFormContext()

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Working Hours</Label>
      {DAYS.map(({ key, label }) => (
        <Controller
          key={key}
          name={`workingHours.${key}`}
          control={control}
          render={({ field }) => {
            const dayHours = field.value as { start: string; end: string } | null | undefined
            const isClosed = !dayHours

            return (
              <div className="flex items-center gap-3 rounded-md border p-3">
                <span className="w-24 text-sm font-medium">{label}</span>
                <Switch
                  checked={!!field.value}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      field.onChange({ start: "09:00", end: "17:00" })
                    } else {
                      field.onChange(null)
                    }
                  }}
                />
                {!isClosed && (
                  <div className="flex items-center gap-2">
                    <Input
                      type="time"
                      value={field.value?.start ?? "09:00"}
                      onChange={(e) =>
                        field.onChange({ ...field.value, start: e.target.value })
                      }
                      className="w-28"
                    />
                    <span className="text-sm text-muted-foreground">to</span>
                    <Input
                      type="time"
                      value={field.value?.end ?? "17:00"}
                      onChange={(e) =>
                        field.onChange({ ...field.value, end: e.target.value })
                      }
                      className="w-28"
                    />
                  </div>
                )}
                {isClosed && (
                  <span className="text-sm text-muted-foreground">Closed</span>
                )}
              </div>
            )
          }}
        />
      ))}
    </div>
  )
}
