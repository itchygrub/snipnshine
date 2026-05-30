import { describe, it, expect } from "vitest"
import { isValidStatusTransition } from "@/lib/validations/bookings"

// Import BookingStatus from @prisma/client for type checking
import type { BookingStatus } from "@prisma/client"

describe("Status Transition Validation", () => {
  describe("Valid transitions from PENDING", () => {
    it("PENDING → CONFIRMED is valid", () => {
      expect(isValidStatusTransition("PENDING", "CONFIRMED")).toBe(true)
    })

    it("PENDING → CANCELLED is valid", () => {
      expect(isValidStatusTransition("PENDING", "CANCELLED")).toBe(true)
    })
  })

  describe("Invalid transitions from PENDING", () => {
    it("PENDING → COMPLETED is invalid (must be confirmed first)", () => {
      expect(isValidStatusTransition("PENDING", "COMPLETED")).toBe(false)
    })

    it("PENDING → NO_SHOW is invalid", () => {
      expect(isValidStatusTransition("PENDING", "NO_SHOW")).toBe(false)
    })

    it("PENDING → PENDING is invalid (no self-transition)", () => {
      expect(isValidStatusTransition("PENDING", "PENDING")).toBe(false)
    })
  })

  describe("Valid transitions from CONFIRMED", () => {
    it("CONFIRMED → COMPLETED is valid", () => {
      expect(isValidStatusTransition("CONFIRMED", "COMPLETED")).toBe(true)
    })

    it("CONFIRMED → CANCELLED is valid", () => {
      expect(isValidStatusTransition("CONFIRMED", "CANCELLED")).toBe(true)
    })

    it("CONFIRMED → NO_SHOW is valid", () => {
      expect(isValidStatusTransition("CONFIRMED", "NO_SHOW")).toBe(true)
    })
  })

  describe("Invalid transitions from CONFIRMED", () => {
    it("CONFIRMED → PENDING is invalid (cannot go backwards)", () => {
      expect(isValidStatusTransition("CONFIRMED", "PENDING")).toBe(false)
    })

    it("CONFIRMED → CONFIRMED is invalid (no self-transition)", () => {
      expect(isValidStatusTransition("CONFIRMED", "CONFIRMED")).toBe(false)
    })
  })

  describe("Terminal states (no valid transitions)", () => {
    it("COMPLETED → any status is invalid (terminal state)", () => {
      expect(isValidStatusTransition("COMPLETED", "PENDING")).toBe(false)
      expect(isValidStatusTransition("COMPLETED", "CONFIRMED")).toBe(false)
      expect(isValidStatusTransition("COMPLETED", "CANCELLED")).toBe(false)
      expect(isValidStatusTransition("COMPLETED", "NO_SHOW")).toBe(false)
      expect(isValidStatusTransition("COMPLETED", "COMPLETED")).toBe(false)
    })

    it("CANCELLED → any status is invalid (terminal state)", () => {
      expect(isValidStatusTransition("CANCELLED", "PENDING")).toBe(false)
      expect(isValidStatusTransition("CANCELLED", "CONFIRMED")).toBe(false)
      expect(isValidStatusTransition("CANCELLED", "COMPLETED")).toBe(false)
      expect(isValidStatusTransition("CANCELLED", "NO_SHOW")).toBe(false)
      expect(isValidStatusTransition("CANCELLED", "CANCELLED")).toBe(false)
    })

    it("NO_SHOW → any status is invalid (terminal state)", () => {
      expect(isValidStatusTransition("NO_SHOW", "PENDING")).toBe(false)
      expect(isValidStatusTransition("NO_SHOW", "CONFIRMED")).toBe(false)
      expect(isValidStatusTransition("NO_SHOW", "COMPLETED")).toBe(false)
      expect(isValidStatusTransition("NO_SHOW", "CANCELLED")).toBe(false)
      expect(isValidStatusTransition("NO_SHOW", "NO_SHOW")).toBe(false)
    })
  })

  describe("Invalid status strings", () => {
    it("invalid current status returns false", () => {
      expect(isValidStatusTransition("INVALID" as BookingStatus, "CONFIRMED")).toBe(false)
    })

    it("invalid next status returns false", () => {
      expect(isValidStatusTransition("PENDING", "INVALID" as BookingStatus)).toBe(false)
    })
  })
})