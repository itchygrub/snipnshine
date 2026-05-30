# Phase 3: Online Booking - Research

**Researched:** 2026-05-28
**Domain:** Client booking flow, time slot availability, email confirmations, booking status management, admin booking list
**Confidence:** HIGH

## Summary

Phase 3 builds the core booking experience — the value proposition of the entire application. The primary technical challenges are: (1) implementing the time slot availability algorithm that calculates open slots from specialist working hours, service duration, and existing bookings, (2) building a multi-step booking wizard with client-side state management, (3) setting up Resend for transactional email with secure confirmation tokens for reschedule/cancel, and (4) auto-creating client profiles on first booking.

The Prisma schema already contains the Booking, Client, BookingStatus, and PaymentStatus models. The only schema change needed is adding a `confirmationToken` field to Booking for secure reschedule/cancel links. The Resend npm package needs to be installed. All shadcn/ui components needed (card, button, input, select, badge, tabs) are already installed from Phase 2.

**Primary recommendation:** Build the availability algorithm as a pure function in `src/lib/availability.ts` that takes specialist working hours, existing bookings, and service duration, and returns available time slots. This keeps the algorithm testable independently of the UI. Use Zustand for booking wizard state (multi-step form with service, specialist, date/time, and contact info). Use Resend's Node.js SDK directly (no React Email dependency — plain HTML emails are sufficient for v1).

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Multi-step wizard on `/book` — 4 steps: service, specialist, date/time, contact info & confirm
- **D-02:** Guest booking with email + name + phone only — no account creation required
- **D-03:** "Any available" specialist option as default — system picks specialist with earliest available slot
- **D-04:** 30-minute slot grid with availability indicators — full service duration must fit without overlap
- **D-05:** Cryptographic confirmationToken for reschedule/cancel links — stored on Booking record
- **D-06:** Resend for transactional email — booking confirmation, reschedule, cancellation emails
- **D-07:** Status transitions: PENDING → CONFIRMED → COMPLETED, PENDING/CONFIRMED → CANCELLED, admin can set NO_SHOW
- **D-08:** Auto-create Client record on first booking — inside booking creation transaction
- **D-09:** Add confirmationToken field to Booking model — nullable String @unique, requires Prisma migration

### At the Agent's Discretion
- Booking wizard state management: Zustand store vs URL params vs React state — Zustand is cleanest for multi-step
- Time slot display format: 30-min grid with "Available"/"Unavailable" indicators
- Email template: plain HTML (no React Email) for v1 simplicity
- "Any available" algorithm: pick specialist with most open slots for the selected service and date
- Booking creation: single Prisma $transaction that creates Client (if needed) + Booking + sends email

### Deferred Ideas (OUT OF SCOPE)
- Auto-confirm bookings (admin confirms manually in v1)
- Email reminders before appointments (Phase 4)
- Visual calendar view (Phase 4)
- Dashboard stats (Phase 4)
- Booking buffer time between appointments (v2)
- Recurring bookings, waitlists (v2)
- SMS reminders (v2)
- Online payment / deposit (v2)

</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| BOOK-01 | Client can book an appointment by selecting service, specialist, and date/time without creating an account | Multi-step wizard per D-01; guest booking per D-02; server action for booking creation with client auto-creation per D-08 |
| BOOK-02 | Client can reschedule or cancel their booking via confirmation link | confirmationToken per D-05; /booking/{token} page with reschedule/cancel actions; email contains links |
| BOOK-04 | Booking status tracks through pending, confirmed, completed, cancelled, and no-show states | BookingStatus enum already in schema; state machine per D-07; admin status change actions |
| BOOK-05 | Available time slots are calculated from specialist working hours, service duration, and existing bookings | availability.ts pure function; 30-min slot grid per D-04; working hours JSON + existing bookings as inputs |
| BOOK-06 | Client receives email confirmation after booking | Resend per D-06; email sent inside booking creation flow; HTML template with booking details + cancel/reschedule links |
| CLNT-04 | Client profile is automatically created when a new client makes a booking | Prisma $transaction per D-08; upsert on Client.email; link booking to client |

</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Booking wizard UI | Browser / Client | — | Multi-step form with client-side state (Zustand); no server round-trips between steps |
| Time slot availability | API / Backend | Browser / Client | Server action fetches specialist hours + existing bookings; availability algorithm runs server-side for correctness |
| Booking creation | API / Backend | Database / Storage | Server Action with Prisma $transaction: create Client (if new) + create Booking + send email |
| Email sending | External Service | API / Backend | Resend API call from server action; fire-and-forget (don't block booking creation on email success) |
| Booking confirmation token | API / Backend | Database / Storage | crypto.randomUUID() generated at booking creation; stored in Booking.confirmationToken |
| Reschedule/cancel flow | Browser / Client + API / Backend | Database / Storage | Client page at /booking/{token} fetches booking by token; server actions for reschedule/cancel |
| Admin booking list | Frontend Server (SSR) | Browser / Client | Server Component fetches bookings; DataTable for display (same pattern as Phase 2) |
| Admin booking status change | API / Backend | Database / Storage | Server Action with requireAuth(); status transition validation per D-07 |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| resend | latest | Transactional email API | User's chosen stack (STACK.md); simple Node.js SDK; HTML email sending [VERIFIED: npm registry, 1M+/wk downloads] |
| date-fns | 4.3.0 | Date/time calculations | Already installed; time slot generation, date formatting, day-of-week mapping [VERIFIED: npm registry] |
| zustand | 5.0.13 | Booking wizard state | Already installed; clean multi-step form state without prop drilling [VERIFIED: npm registry] |
| react-hook-form | 7.76.1 | Contact info form validation | Already installed; final step of booking wizard [VERIFIED: npm registry] |
| zod | 4.4.3 | Booking validation schemas | Already installed; shared client/server validation [VERIFIED: npm registry] |
| prisma | 6.19.3 | Type-safe ORM | Already installed; booking CRUD, client auto-creation, transactions [VERIFIED: npm registry] |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @tanstack/react-table | 8.21.3 | Admin booking data table | Already installed; same DataTable pattern as Phase 2 |
| lucide-react | 1.16.0 | Icons | Calendar icons, clock icons, status icons [VERIFIED: npm registry] |
| @tanstack/react-query | 5.100.14 | Client-side data fetching | Optional — use for fetching available slots when specialist/date changes in the wizard |
| crypto (Node.js built-in) | — | Token generation | crypto.randomUUID() for confirmationToken; no install needed |

### New npm Package to Install

| Package | Purpose | Phase 3 Usage |
|---------|---------|---------------|
| resend | Transactional email | Booking confirmation, reschedule, cancellation emails |

### New shadcn/ui Components Needed

| Component | Purpose | Phase 3 Usage |
|-----------|---------|---------------|
| dialog | Confirmation dialogs | Cancel booking confirmation dialog |
| radio-group | Specialist selection | "Any available" vs specific specialist radio buttons |
| calendar | Date picker | Date selection in booking wizard (shadcn Calendar wraps react-day-picker) |

Note: Check if `calendar` and `radio-group` are already installed. If not, install via `npx shadcn@latest add calendar radio-group dialog`.

## Code Examples

### Pattern 1: Time Slot Availability Algorithm

The availability algorithm is the most complex piece of Phase 3. It must be a pure, testable function.

```typescript
// src/lib/availability.ts

import { addMinutes, format, parseISO, isBefore, isAfter } from "date-fns"

type WorkingDay = { start: string; end: string } | null
type WorkingHours = {
  mon?: WorkingDay; tue?: WorkingDay; wed?: WorkingDay;
  thu?: WorkingDay; fri?: WorkingDay; sat?: WorkingDay; sun?: WorkingDay;
}
type ExistingBooking = { startTime: string; endTime: string; date: Date }

const SLOT_INTERVAL = 30 // minutes

const DAY_MAP: Record<number, keyof WorkingHours> = {
  1: "mon", 2: "tue", 3: "wed", 4: "thu", 5: "fri", 6: "sat", 0: "sun",
}

export function getAvailableSlots(params: {
  date: Date               // The date to check
  workingHours: WorkingHours  // Specialist's working hours JSON
  serviceDuration: number  // Service duration in minutes
  existingBookings: ExistingBooking[]  // Bookings already on this date for this specialist
}): { time: string; available: boolean }[] {
  const { date, workingHours, serviceDuration, existingBookings } = params

  // 1. Get the day key (0=Sun, 1=Mon, ..., 6=Sat)
  const dayKey = DAY_MAP[date.getDay()]
  const dayHours = workingHours[dayKey]

  // 2. If specialist doesn't work this day, return empty
  if (!dayHours) return []

  // 3. Generate all 30-min slots within working hours
  const slots: { time: string; available: boolean }[] = []
  const [startH, startM] = dayHours.start.split(":").map(Number)
  const [endH, endM] = dayHours.end.split(":").map(Number)

  let currentMinutes = startH * 60 + startM
  const endMinutes = endH * 60 + endM

  while (currentMinutes + serviceDuration <= endMinutes) {
    const hours = Math.floor(currentMinutes / 60)
    const minutes = currentMinutes % 60
    const timeStr = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`

    // 4. Check if this slot overlaps with any existing booking
    const slotEndMinutes = currentMinutes + serviceDuration
    const slotEndStr = `${String(Math.floor(slotEndMinutes / 60)).padStart(2, "0")}:${String(slotEndMinutes % 60).padStart(2, "0")}`

    const isOverlapping = existingBookings.some((booking) => {
      const bookingStart = timeToMinutes(booking.startTime)
      const bookingEnd = timeToMinutes(booking.endTime)
      return currentMinutes < bookingEnd && slotEndMinutes > bookingStart
    })

    // 5. Check if slot is in the past (for today)
    const now = new Date()
    const isToday = date.toDateString() === now.toDateString()
    const isPast = isToday && currentMinutes <= (now.getHours() * 60 + now.getMinutes())

    slots.push({
      time: timeStr,
      available: !isOverlapping && !isPast,
    })

    currentMinutes += SLOT_INTERVAL
  }

  return slots
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number)
  return h * 60 + m
}
```

### Pattern 2: Booking Creation Server Action (with Client Auto-Creation)

```typescript
// src/actions/bookings.ts

"use server"

import { prisma } from "@/lib/prisma"
import { bookingSchema } from "@/lib/validations/bookings"
import { sendBookingConfirmation } from "@/lib/email"
import crypto from "crypto"

export async function createBooking(formData: FormData) {
  const raw = {
    serviceId: formData.get("serviceId") as string,
    specialistId: formData.get("specialistId") as string,
    date: formData.get("date") as string,
    startTime: formData.get("startTime") as string,
    endTime: formData.get("endTime") as string,
    firstName: formData.get("firstName") as string,
    lastName: formData.get("lastName") as string,
    email: formData.get("email") as string,
    phone: (formData.get("phone") as string) || null,
    notes: (formData.get("notes") as string) || null,
  }

  const data = bookingSchema.parse(raw)

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Auto-create or find client (D-08)
      const client = await tx.client.upsert({
        where: { email: data.email },
        update: {
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
        },
        create: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone,
        },
      })

      // 2. Get service price for totalPrice
      const service = await tx.service.findUniqueOrThrow({
        where: { id: data.serviceId },
      })

      // 3. Generate confirmation token (D-05)
      const confirmationToken = crypto.randomUUID()

      // 4. Create booking
      const booking = await tx.booking.create({
        data: {
          clientId: client.id,
          specialistId: data.specialistId,
          serviceId: data.serviceId,
          date: new Date(data.date),
          startTime: data.startTime,
          endTime: data.endTime,
          status: "PENDING",
          paymentStatus: "UNPAID",
          totalPrice: service.price,
          notes: data.notes,
          confirmationToken,
        },
        include: {
          service: true,
          specialist: true,
          client: true,
        },
      })

      return booking
    })

    // 5. Send confirmation email (fire-and-forget, don't block on failure)
    sendBookingConfirmation(result).catch((err) => {
      console.error("Failed to send booking confirmation email:", err)
    })

    revalidatePath("/admin/bookings")
    return { success: true, bookingId: result.id, confirmationToken: result.confirmationToken }
  } catch (error) {
    return { error: "Failed to create booking. Please try again." }
  }
}
```

### Pattern 3: Resend Email Utility

```typescript
// src/lib/email.ts

import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

type BookingWithDetails = {
  id: string
  confirmationToken: string
  date: Date
  startTime: string
  endTime: string
  service: { name: string; price: number; durationMinutes: number }
  specialist: { name: string }
  client: { firstName: string; lastName: string; email: string }
}

export async function sendBookingConfirmation(booking: BookingWithDetails) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
  const cancelUrl = `${baseUrl}/booking/${booking.confirmationToken}?action=cancel`
  const rescheduleUrl = `${baseUrl}/booking/${booking.confirmationToken}?action=reschedule`

  await resend.emails.send({
    from: "SnipNshine <noreply@snipnshine.hair>",
    to: [booking.client.email],
    subject: "Booking Confirmation - SnipNshine",
    html: `
      <h1>Your Booking is Confirmed!</h1>
      <p>Hi ${booking.client.firstName},</p>
      <p>Your appointment has been booked:</p>
      <ul>
        <li><strong>Service:</strong> ${booking.service.name}</li>
        <li><strong>Specialist:</strong> ${booking.specialist.name}</li>
        <li><strong>Date:</strong> ${booking.date.toLocaleDateString()}</li>
        <li><strong>Time:</strong> ${booking.startTime} - ${booking.endTime}</li>
        <li><strong>Price:</strong> $${Number(booking.service.price).toFixed(2)}</li>
      </ul>
      <p>Need to make changes?</p>
      <a href="${rescheduleUrl}">Reschedule</a> | <a href="${cancelUrl}">Cancel Booking</a>
    `,
  })
}
```

### Pattern 4: Booking Wizard Zustand Store

```typescript
// src/lib/store/booking-store.ts

import { create } from "zustand"

interface BookingWizardState {
  step: number                    // Current step (1-4)
  serviceId: string | null       // Selected service
  specialistId: string | null    // Selected specialist (or "any")
  date: string | null            // Selected date (ISO string)
  startTime: string | null       // Selected time slot
  // Contact info is handled by React Hook Form in step 4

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
  step: 1,
  serviceId: null,
  specialistId: null,
  date: null,
  startTime: null,

  setService: (id) => set({ serviceId: id, specialistId: null, date: null, startTime: null }),
  setSpecialist: (id) => set({ specialistId: id, date: null, startTime: null }),
  setDate: (date) => set({ date, startTime: null }),
  setStartTime: (time) => set({ startTime: time }),
  nextStep: () => set((state) => ({ step: Math.min(state.step + 1, 4) })),
  prevStep: () => set((state) => ({ step: Math.max(state.step - 1, 1) })),
  goToStep: (step) => set({ step }),
  reset: () => set({ step: 1, serviceId: null, specialistId: null, date: null, startTime: null }),
}))
```

### Pattern 5: Booking Status State Machine Validation

```typescript
// src/lib/validations/bookings.ts — status transition validation

const VALID_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED", "NO_SHOW"],
  COMPLETED: [],           // Terminal state
  CANCELLED: [],           // Terminal state
  NO_SHOW: [],             // Terminal state
}

export function isValidStatusTransition(
  current: BookingStatus,
  next: BookingStatus
): boolean {
  return VALID_TRANSITIONS[current]?.includes(next) ?? false
}
```

## Anti-Patterns

### Anti-Pattern 1: Calculating Availability Client-Side

**Problem:** Running the availability algorithm in the browser means the client could see stale data (another booking could have been made since the page loaded).

**Prevention:** Fetch available slots via a server action each time the user selects a specialist and date. The server action reads the latest bookings from the database. The client displays what the server returns — it does not compute availability itself.

### Anti-Pattern 2: Blocking Booking Creation on Email Send

**Problem:** If Resend is down or slow, the booking creation server action hangs or fails, even though the booking was successfully saved to the database.

**Prevention:** Send the email fire-and-forget after the Prisma transaction commits. Log the error but don't fail the booking creation. The booking is the source of truth; the email is a notification.

### Anti-Pattern 3: Using Sequential Server Action Calls for Multi-Step Data

**Problem:** Making a separate server action call for each wizard step (create client, then create booking, then send email) creates partial state if any step fails.

**Prevention:** Use a single Prisma $transaction for the entire booking creation: upsert Client + create Booking in one atomic operation. Email is sent after the transaction commits (fire-and-forget per Anti-Pattern 2).

### Anti-Pattern 4: Storing Booking Wizard State in URL Search Params

**Problem:** URL params are easily tampered with and don't handle complex state well (service selection, specialist selection, date, time).

**Prevention:** Use Zustand store for wizard state. Only the initial `?service={id}` param is read from the URL (from service catalog "Book Now" links). All subsequent state is in the Zustand store.

### Anti-Pattern 5: Not Validating Booking Time on Server

**Problem:** A malicious client could submit a booking for a time slot that is already taken or outside working hours by directly calling the server action.

**Prevention:** The `createBooking` server action MUST re-validate the time slot availability before creating the booking. Check: (1) the specialist works on that day, (2) the time is within working hours, (3) the full service duration fits, (4) no overlapping bookings exist. This is a server-side check, not just client-side.

### Anti-Pattern 6: Using Email as Client Identifier Without Dedup

**Problem:** If a client books twice with the same email, you get duplicate Client records or a unique constraint error.

**Prevention:** Use `prisma.client.upsert` with `where: { email }` — if the email exists, update the name/phone; if not, create a new client. This is inside the $transaction per D-08.

## Pitfalls

### Pitfall 1: Time Zone Confusion

**Risk:** The salon operates in one time zone, but the server might be in UTC (especially on Vercel). Working hours like "09:00" need to be interpreted in the salon's local time, not UTC.

**Prevention:** Store times as simple "HH:mm" strings (already the pattern in the schema). When comparing with "now" for past-slot detection, use the server's local time or explicitly set the time zone. For v1, assume the server runs in the salon's time zone (configure TZ env var on Vercel if needed). Add a `NEXT_PUBLIC_TIMEZONE` env var for future-proofing.

### Pitfall 2: Double Booking Race Condition

**Risk:** Two clients could request the same time slot simultaneously, and both pass the availability check before either booking is committed.

**Prevention:** Add a database-level constraint or re-check availability inside the $transaction. The simplest approach: inside the transaction, query for overlapping bookings again right before the insert. If an overlap is found, abort the transaction and return an error. Prisma's $transaction with interactive transactions supports this.

### Pitfall 3: ConfirmationToken Guessability

**Risk:** If tokens are predictable (e.g., booking ID), anyone could cancel/reschedule other people's bookings.

**Prevention:** Use `crypto.randomUUID()` which provides 122 bits of entropy. This is cryptographically unguessable. Never use sequential IDs or simple hashes as tokens.

### Pitfall 4: Email From Address Rejection

**Risk:** Resend requires a verified domain or uses `onboarding@resend.dev` for testing. If the from address isn't verified, emails silently fail.

**Prevention:** For development, use `onboarding@resend.dev` as the from address. For production, verify the `snipnshine.hair` domain in Resend dashboard. Add `EMAIL_FROM` env var to configure the from address per environment.

### Pitfall 5: Specialist "Any Available" With No Specialists

**Risk:** If no specialists offer the selected service, the "any available" option has no one to assign.

**Prevention:** When fetching specialists for a service, if the list is empty, show a message "No specialists available for this service" and disable the date/time step. Don't let the user proceed to booking creation.

## Package Legitimacy Audit

| Package | Registry | Weekly Downloads | Postinstall Script | Verdict |
|---------|----------|-----------------|-------------------|---------|
| resend | npm | 1M+ | None | SAFE — official Resend SDK, well-maintained |

---

*Phase: 3-online-booking*
*Research completed: 2026-05-28*
