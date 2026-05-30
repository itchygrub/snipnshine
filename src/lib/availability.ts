import { format, isBefore, isToday, parseISO } from "date-fns"

// Type definitions per Pattern 1
export type WorkingDay = { start: string; end: string } | null

export type WorkingHours = {
  mon?: WorkingDay
  tue?: WorkingDay
  wed?: WorkingDay
  thu?: WorkingDay
  fri?: WorkingDay
  sat?: WorkingDay
  sun?: WorkingDay
}

export type ExistingBooking = {
  startTime: string
  endTime: string
}

export type TimeSlot = {
  time: string // "HH:mm" format
  available: boolean
}

// 30-minute slot interval per D-04
export const SLOT_INTERVAL = 30

// Map JavaScript getDay() (0=Sun, 1=Mon, ..., 6=Sat) to working hours keys
export const DAY_MAP: Record<number, keyof WorkingHours> = {
  0: "sun",
  1: "mon",
  2: "tue",
  3: "wed",
  4: "thu",
  5: "fri",
  6: "sat",
}

/**
 * Convert "HH:mm" time string to minutes since midnight
 */
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

/**
 * Convert minutes since midnight to "HH:mm" time string
 */
export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`
}

/**
 * Calculate end time given start time and duration in minutes
 */
export function calculateEndTime(startTime: string, durationMinutes: number): string {
  const startMinutes = timeToMinutes(startTime)
  return minutesToTime(startMinutes + durationMinutes)
}

/**
 * Pure function to calculate available time slots.
 *
 * Algorithm per RESEARCH.md Pattern 1:
 * 1. Get day key from date.getDay(), look up workingHours[dayKey]
 * 2. If null (specialist doesn't work this day), return empty array
 * 3. Parse start/end times to minutes since midnight
 * 4. Generate slots: iterate from start to (end - serviceDuration) in SLOT_INTERVAL steps
 * 5. For each slot, check overlap with existing bookings
 * 6. Check if slot is in the past (for today)
 * 7. Return array of { time: "HH:mm", available: boolean }
 */
export function getAvailableSlots(params: {
  date: Date
  workingHours: WorkingHours
  serviceDuration: number // in minutes
  existingBookings: ExistingBooking[]
}): TimeSlot[] {
  const { date, workingHours, serviceDuration, existingBookings } = params

  // 1. Get the day key and working hours for this day
  const dayKey = DAY_MAP[date.getDay()]
  const dayHours = workingHours[dayKey]

  // 2. If specialist doesn't work this day, return empty array
  if (!dayHours) {
    return []
  }

  const slots: TimeSlot[] = []
  const [startH, startM] = dayHours.start.split(":").map(Number)
  const [endH, endM] = dayHours.end.split(":").map(Number)

  let currentMinutes = startH * 60 + startM
  const endMinutes = endH * 60 + endM

  // 3 & 4. Generate slots within working hours
  while (currentMinutes + serviceDuration <= endMinutes) {
    const timeStr = minutesToTime(currentMinutes)

    // 5. Check for overlap with existing bookings
    const slotEndMinutes = currentMinutes + serviceDuration
    const slotEndStr = minutesToTime(slotEndMinutes)

    const isOverlapping = existingBookings.some((booking) => {
      const bookingStart = timeToMinutes(booking.startTime)
      const bookingEnd = timeToMinutes(booking.endTime)
      // Overlap check: slotStart < bookingEnd AND slotEnd > bookingStart
      return currentMinutes < bookingEnd && slotEndMinutes > bookingStart
    })

    // 6. Check if slot is in the past (for today)
    const now = new Date()
    const isPast = isToday(date) && currentMinutes <= now.getHours() * 60 + now.getMinutes()

    slots.push({
      time: timeStr,
      available: !isOverlapping && !isPast,
    })

    currentMinutes += SLOT_INTERVAL
  }

  return slots
}