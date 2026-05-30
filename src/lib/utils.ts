import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Convert a time string (e.g., "09:00") to a vertical position in pixels.
 * Each 30-min slot = 40px. Day starts at 7am (420 minutes from midnight).
 */
export function timeToPosition(time: string): number {
  const [hours, minutes] = time.split(":").map(Number)
  const minutesFromMidnight = hours * 60 + minutes
  const slotsFromStart = (minutesFromMidnight - 7 * 60) / 30 // 7am start
  return slotsFromStart * 40 // 40px per slot
}

/**
 * Convert service duration (in minutes) to height in pixels.
 * Each 30-min slot = 40px.
 */
export function durationToHeight(durationMinutes: number): number {
  return (durationMinutes / 30) * 40
}
