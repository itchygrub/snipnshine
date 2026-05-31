"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface RatingProps {
  value?: number
  totalStars?: number
  size?: number
  asInput?: boolean
  onValueChange?: (value: number) => void
  className?: string
}

function StarIcon({ fill = 0, size = 20 }: { fill?: number; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill > 0 ? "#f59e0b" : "none"}
      stroke="#f59e0b"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="transition-colors"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  )
}

export function Rating({
  value = 0,
  totalStars = 5,
  size = 20,
  asInput = false,
  onValueChange,
  className,
}: RatingProps) {
  const [hoverValue, setHoverValue] = React.useState(0)
  const displayValue = asInput && hoverValue > 0 ? hoverValue : value

  return (
    <div
      className={cn("flex gap-1", asInput && "cursor-pointer", className)}
      role={asInput ? "radiogroup" : "img"}
      aria-label={`${value} out of ${totalStars} stars`}
    >
      {Array.from({ length: totalStars }, (_, i) => {
        const starIndex = i + 1
        const isFilled = starIndex <= displayValue

        return (
          <span
            key={i}
            role={asInput ? "radio" : undefined}
            aria-checked={asInput ? isFilled : undefined}
            onClick={() => {
              if (asInput && onValueChange) {
                onValueChange(starIndex)
              }
            }}
            onMouseEnter={() => {
              if (asInput) setHoverValue(starIndex)
            }}
            onMouseLeave={() => {
              if (asInput) setHoverValue(0)
            }}
            className={cn(
              "inline-flex",
              asInput && "hover:scale-110 transition-transform"
            )}
          >
            <StarIcon fill={isFilled ? 1 : 0} size={size} />
          </span>
        )
      })}
    </div>
  )
}