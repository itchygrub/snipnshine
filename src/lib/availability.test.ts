import { describe, it, expect, beforeEach, vi } from "vitest"
import {
  getAvailableSlots,
  timeToMinutes,
  minutesToTime,
  calculateEndTime,
  type WorkingHours,
  type ExistingBooking,
} from "@/lib/availability"

// Fixture: specialist who works Mon 9:00-17:00 and Wed 9:00-17:00, not Tue/Thu
const workingHours: WorkingHours = {
  mon: { start: "09:00", end: "17:00" },
  tue: null,
  wed: { start: "09:00", end: "17:00" },
  thu: null,
  fri: { start: "09:00", end: "17:00" },
  sat: { start: "10:00", end: "14:00" },
  sun: null,
}

// Fixture: existing bookings for overlap detection
const existingBookings: ExistingBooking[] = [
  { startTime: "10:00", endTime: "11:00" },
  { startTime: "14:00", endTime: "15:00" },
]

describe("Availability Algorithm", () => {
  describe("timeToMinutes", () => {
    it("converts '09:00' to 540 minutes", () => {
      expect(timeToMinutes("09:00")).toBe(540)
    })

    it("converts '00:00' to 0 minutes", () => {
      expect(timeToMinutes("00:00")).toBe(0)
    })

    it("converts '23:59' to 1439 minutes", () => {
      expect(timeToMinutes("23:59")).toBe(1439)
    })
  })

  describe("minutesToTime", () => {
    it("converts 540 minutes to '09:00'", () => {
      expect(minutesToTime(540)).toBe("09:00")
    })

    it("converts 0 minutes to '00:00'", () => {
      expect(minutesToTime(0)).toBe("00:00")
    })

    it("converts 1439 minutes to '23:59'", () => {
      expect(minutesToTime(1439)).toBe("23:59")
    })

    it("converts 75 minutes to '01:15'", () => {
      expect(minutesToTime(75)).toBe("01:15")
    })
  })

  describe("calculateEndTime", () => {
    it("adds 60 minutes to '09:00' and returns '10:00'", () => {
      expect(calculateEndTime("09:00", 60)).toBe("10:00")
    })

    it("adds 30 minutes to '16:30' and returns '17:00'", () => {
      expect(calculateEndTime("16:30", 30)).toBe("17:00")
    })

    it("handles crossing hour boundary", () => {
      expect(calculateEndTime("11:45", 30)).toBe("12:15")
    })
  })

  describe("getAvailableSlots", () => {
    describe("null working day", () => {
      it("returns empty array when specialist doesn't work on that day", () => {
        // Tuesday has workingHours.tue = null
        const tuesday = new Date("2026-05-26") // Tuesday
        const slots = getAvailableSlots({
          date: tuesday,
          workingHours,
          serviceDuration: 60,
          existingBookings: [],
        })
        expect(slots).toHaveLength(0)
      })
    })

    describe("past slots for today", () => {
      it("marks slots before current time as unavailable", () => {
        // Use fake timers to control the "now" time
        const now = new Date("2026-05-25T10:15:00") // Monday, 10:15 AM
        vi.useFakeTimers()
        vi.setSystemTime(now)

        try {
          const monday = new Date("2026-05-25") // Monday
          const slots = getAvailableSlots({
            date: monday,
            workingHours,
            serviceDuration: 60,
            existingBookings: [],
          })

          // 9:00 and 9:30 should be unavailable (before 10:15)
          // 10:00 is exactly at current time, so unavailable
          // 10:30 onwards should be available
          const unavailableSlots = slots.filter((s) => !s.available)

          // The 9:00 and 9:30 slots should be unavailable (past)
          expect(unavailableSlots.length).toBeGreaterThan(0)

          // Slots after 10:15 should be available
          const afterCurrentTime = slots.filter((s) => {
            const [h, m] = s.time.split(":").map(Number)
            return h * 60 + m > 10 * 60 + 15
          })
          expect(afterCurrentTime.every((s) => s.available)).toBe(true)
        } finally {
          vi.useRealTimers()
        }
      })
    })

    describe("overlapping bookings", () => {
      it("marks slots that overlap with existing bookings as unavailable", () => {
        const monday = new Date("2026-05-25")
        const slots = getAvailableSlots({
          date: monday,
          workingHours,
          serviceDuration: 60,
          existingBookings,
        })

        // Booking from 10:00-11:00 blocks: 9:30 (overlaps), 10:00 (overlaps), 10:30 (overlaps)
        // 9:00 should be available (before 10:00)
        // 11:00 should be available (after 11:00)

        const slot9 = slots.find((s) => s.time === "09:00")
        const slot930 = slots.find((s) => s.time === "09:30")
        const slot10 = slots.find((s) => s.time === "10:00")
        const slot1030 = slots.find((s) => s.time === "10:30")
        const slot11 = slots.find((s) => s.time === "11:00")

        expect(slot9?.available).toBe(true)
        expect(slot930?.available).toBe(false)
        expect(slot10?.available).toBe(false)
        expect(slot1030?.available).toBe(false)
        expect(slot11?.available).toBe(true)
      })
    })

    describe("all slots within hours (boundary)", () => {
      it("returns correct number of slots within working hours for 60-min service", () => {
        const monday = new Date("2026-05-25")
        const slots = getAvailableSlots({
          date: monday,
          workingHours,
          serviceDuration: 60,
          existingBookings: [],
        })

// Mon 9:00-17:00 (480-1020 min), 60-min service
        // Loop condition: currentMinutes + serviceDuration <= endMinutes
        // Slots at 9:00, 9:30, ..., 15:30, 16:00 (15 total, last 960+60=1020≤1020 ✓)
        // 16:30 would need 990+60=1050 > 1020 ✗

        expect(slots.length).toBe(15)

        // Verify first and last slots
        expect(slots[0].time).toBe("09:00")
        expect(slots[slots.length - 1].time).toBe("16:00")
      })

      it("respects boundary - last slot cannot exceed working hours end", () => {
        const monday = new Date("2026-05-25")
        const slots = getAvailableSlots({
          date: monday,
          workingHours,
          serviceDuration: 60,
          existingBookings: [],
        })

        // No slot should start at 16:30 since 16:30 + 60 = 17:30 > 17:00
        expect(slots.some((s) => s.time === "16:30")).toBe(false)
      })
    })

    describe("empty existingBookings array", () => {
      it("returns all slots as available when no bookings exist", () => {
        const monday = new Date("2026-05-25")
        const slots = getAvailableSlots({
          date: monday,
          workingHours,
          serviceDuration: 60,
          existingBookings: [],
        })

        expect(slots.length).toBeGreaterThan(0)
        expect(slots.every((s) => s.available)).toBe(true)
      })
    })

    describe("merged slots (any available)", () => {
      it("shows slot as available if EITHER specialist has it open", () => {
        // This tests the merged availability logic
        // Specialist A: works Mon 9:00-12:00
        // Specialist B: works Mon 11:00-14:00
        // Overlap zone (11:00-12:00) should show as available
        const specialistA: WorkingHours = {
          mon: { start: "09:00", end: "12:00" },
        }
        const specialistB: WorkingHours = {
          mon: { start: "11:00", end: "14:00" },
        }

        const monday = new Date("2026-05-25")

        const slotsA = getAvailableSlots({
          date: monday,
          workingHours: specialistA,
          serviceDuration: 60,
          existingBookings: [],
        })

        const slotsB = getAvailableSlots({
          date: monday,
          workingHours: specialistB,
          serviceDuration: 60,
          existingBookings: [],
        })

        // Merge logic: collect all times, mark available if A or B has it
        const allTimes = new Set([...slotsA.map((s) => s.time), ...slotsB.map((s) => s.time)])
        const mergedAvailable = [...allTimes].filter((time) => {
          const slotA = slotsA.find((s) => s.time === time)
          const slotB = slotsB.find((s) => s.time === time)
          return (slotA?.available ?? false) || (slotB?.available ?? false)
        })

        // 11:00 should be available (specialist B works then)
        // 10:00 should be available (specialist A works then)
        expect(mergedAvailable.includes("11:00")).toBe(true)
        expect(mergedAvailable.includes("10:00")).toBe(true)
      })
    })
  })
})