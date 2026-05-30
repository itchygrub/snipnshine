---
status: testing
phase: 03-online-booking
source: [03-01-SUMMARY.md, 03-02-SUMMARY.md, 03-03-SUMMARY.md, 03-04-SUMMARY.md]
started: 2026-05-30T06:00:00Z
updated: 2026-05-30T06:01:00Z
---

## Current Test

number: 3
name: Date & Time Selection
expected: |
  At step 2 (Specialist Selection), a list of specialists
  appears. Each specialist shows name and photo. "Any Available"
  is listed as the first option. Select any specialist. Wizard
  advances to step 3 (Date & Time).
  
  If "Any Available" is selected, it should still advance.
awaiting: user response

## Tests

### 1. Service Selection & Wizard Progression
expected: |
  Open /book in browser. The booking wizard appears with
  step 1 (Service Selection) showing services grouped by
  category. Each service shows name, duration, and price.
  Click "Select" on any service. Wizard advances to
  step 2 (Specialist Selection).
  
  If a service is pre-selected via ?service={id}, wizard
  starts at step 2.
result: pass

### 2. Specialist Selection
expected: |
  At step 2 (Specialist Selection), a list of specialists
  appears. Each specialist shows name and photo. "Any Available"
  is listed as the first option. Select any specialist. Wizard
  advances to step 3 (Date & Time).
  
  If "Any Available" is selected, it should still advance.
result: pass

### 3. Date & Time Selection
expected: |
  At step 3, a calendar shows available dates. Past dates
  are disabled. Select a future date. A grid of time slots
  appears. Available slots are selectable; unavailable slots
  (conflicting with existing bookings) are disabled. Select
  a slot. Wizard advances to step 4 (Contact Info).
result: pass

### 4. Contact Form Submission
expected: |
  At step 4, a form asks for first name, last name, and email.
  A booking summary panel shows selected service, specialist,
  and date/time. Fill the form with valid data and submit.
  A booking is created in the database and a confirmation
  email is sent. The "You're booked!" confirmation page appears.
result: pass

### 5. Booking Confirmation Page
expected: |
  After successful booking, the confirmation page shows:
  - "You're booked!" heading
  - Selected service name and duration
  - Selected specialist name
  - Date and time in readable format
  - Client name and email
  - A note that a confirmation email was sent
result: pending

### 6. Booking Management via Email Link
expected: |
  Open the booking management link from the confirmation email
  (or navigate to /booking/{token}). The page shows the booking
  details with options to Cancel or Reschedule.
result: pending

### 7. Admin Booking List
expected: |
  Log in as admin, navigate to /admin/bookings. A DataTable
  shows all bookings with columns: Client, Service, Specialist,
  Date, Time, Status, Payment. Status badges use color coding
  (amber=Pending, green=Confirmed, etc.). Search by client name
  works.
result: pending

### 8. Admin Status Change
expected: |
  On the admin bookings page, click the actions dropdown on a
  booking. Valid transitions appear (e.g., PENDING shows
  "Confirm" and "Cancel"). Selecting a valid transition updates
  the booking status. Selecting an invalid transition (e.g.,
  PENDING→COMPLETED) is not possible. After status change,
  the DataTable refreshes to show the new status.
result: pending

### 9. Admin Booking Detail
expected: |
  Click on a booking row to open the Detail Sheet panel on
  the right. The sheet shows full booking information including
  client details, service, specialist, date/time, status, and
  payment info. The sheet can be closed by clicking X or outside.
result: pending

## Summary

total: 9
passed: 2
issues: 0
pending: 7
skipped: 0
blocked: 0

## Gaps

[none yet]
