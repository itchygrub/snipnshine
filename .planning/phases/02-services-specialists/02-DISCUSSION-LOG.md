# Phase 2: Services & Specialists - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-28
**Phase:** 2-services-specialists
**Areas discussed:** Admin Service UI, Specialist Photos, Working Hours UI, Service Assignment, Public Catalog, Specialist Profiles, "Any Available" Option

---

## Admin Service Management UI

| Option | Description | Selected |
|--------|-------------|----------|
| Table + slide-over panel | Data table with slide-over form from right | ✓ |
| Table + separate form page | Table with navigation to /new or /edit pages | |
| Card grid + modal dialog | Cards grouped by category, modal for forms | |
| You decide | Agent picks | |

**User's choice:** You decide → Agent chose Table + slide-over panel
**Notes:** Standard admin CRUD pattern reusable across all phases. shadcn/ui Sheet component built for this. Keeps context while editing.

---

## Specialist Photo Handling

| Option | Description | Selected |
|--------|-------------|----------|
| Vercel Blob | Upload to Vercel Blob storage | |
| URL field only | Admin pastes image URL | ✓ |
| Local file upload to public/ | Save to public/uploads/ | |
| You decide | Agent picks | |

**User's choice:** You decide → Agent chose URL field only
**Notes:** Minimizes infrastructure complexity for a first project. Phase 6 (Gallery) will set up Vercel Blob — upgrade specialist photo then. No point building upload infrastructure twice.

---

## Specialist Working Hours UI

| Option | Description | Selected |
|--------|-------------|----------|
| Day-by-day grid | 7 rows with open/close pickers + closed toggle | ✓ |
| Copy weekday hours + exceptions | Set standard hours, override individual days | |
| Simple schedule builder | Add time blocks per day for breaks | |
| You decide | Agent picks | |

**User's choice:** You decide → Agent chose Day-by-day grid
**Notes:** Directly mirrors BusinessHours table and workingHours JSON. Clearest mental model. Not over-engineered for a single specialist on a regular schedule.

---

## Specialist-Service Assignment

| Option | Description | Selected |
|--------|-------------|----------|
| Checkboxes on specialist form | All services listed with checkboxes when editing specialist | ✓ |
| Separate assignment section | Dedicated tab/section on specialist detail page | |
| Assign from service side | Pick specialists when editing a service | |
| You decide | Agent picks | |

**User's choice:** You decide → Agent chose Checkboxes on specialist form
**Notes:** Everything about a specialist in one place. Checkboxes mirror SpecialistService junction table directly — checked = row exists, unchecked = row deleted.

---

## Public Service Catalog Layout

| Option | Description | Selected |
|--------|-------------|----------|
| Category tabs + service cards | Tabs for categories, cards with name/duration/price/book | ✓ |
| Accordion by category | Collapsible sections per category | |
| Full page with category headers | All categories visible, scroll to browse | |
| You decide | Agent picks | |

**User's choice:** You decide → Agent chose Category tabs + service cards
**Notes:** Clean and scannable with 3 categories. Standard service catalog pattern. Sets up visual pattern for Phase 3 booking flow where client picks a service.

---

## Public Specialist Profiles

| Option | Description | Selected |
|--------|-------------|----------|
| Cards on services page | Specialist cards below service catalog on same page | ✓ |
| Separate specialists page | Dedicated /specialists page with profile cards | |
| Inline in booking flow only | Specialists only appear when booking | |
| You decide | Agent picks | |

**User's choice:** You decide → Agent chose Cards on services page
**Notes:** Home-based salon with 1 specialist — a separate page feels empty. "Meet Our Specialists" section on /services page. Grows naturally when more specialists are added.

---

## "Any Available Specialist" Option

| Option | Description | Selected |
|--------|-------------|----------|
| "Any Available" as first option | Default choice in specialist selector | |
| No preference checkbox | Separate checkbox to skip specialist selection | |
| Defer to Phase 3 | Booking flow concern, decide when building booking | ✓ |
| You decide | Agent picks | |

**User's choice:** You decide → Agent chose Defer to Phase 3
**Notes:** "Any available" only matters during booking. Phase 2 builds the catalog; Phase 3 builds the booking flow where specialist selection lives. Deciding now would be premature.

---

## Deferred Ideas

None — discussion stayed within phase scope
