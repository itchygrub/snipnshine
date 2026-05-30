import { create } from "zustand"

export interface BookingWizardState {
  // Current step (1-4)
  step: number

  // Selected values
  serviceId: string | null
  specialistId: string | null // "any" for any-available option
  date: string | null // ISO date string
  startTime: string | null

  // Actions
  setService: (id: string) => void
  setSpecialist: (id: string) => void
  setDate: (date: string) => void
  setStartTime: (time: string) => void
  nextStep: () => void
  prevStep: () => void
  goToStep: (step: number) => void
  reset: () => void
}

export const useBookingStore = create<BookingWizardState>((set) => ({
  // Initial state
  step: 1,
  serviceId: null,
  specialistId: null,
  date: null,
  startTime: null,

  // Action: select a service (resets downstream selections)
  setService: (id) =>
    set({
      serviceId: id,
      specialistId: null,
      date: null,
      startTime: null,
    }),

  // Action: select a specialist (resets downstream selections)
  setSpecialist: (id) =>
    set({
      specialistId: id,
      date: null,
      startTime: null,
    }),

  // Action: select a date (resets downstream selections)
  setDate: (date) =>
    set({
      date,
      startTime: null,
    }),

  // Action: select a time slot
  setStartTime: (time) => set({ startTime: time }),

  // Action: advance to next step
  nextStep: () =>
    set((state) => ({
      step: Math.min(state.step + 1, 4),
    })),

  // Action: go back to previous step
  prevStep: () =>
    set((state) => ({
      step: Math.max(state.step - 1, 1),
    })),

  // Action: jump to specific step
  goToStep: (step) => set({ step }),

  // Action: reset entire wizard state
  reset: () =>
    set({
      step: 1,
      serviceId: null,
      specialistId: null,
      date: null,
      startTime: null,
    }),
}))