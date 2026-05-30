# Phase 2: Services & Specialists - Research

**Researched:** 2026-05-28
**Domain:** Admin CRUD with data tables, slide-over forms, specialist working hours, junction table management; public service catalog with tabs
**Confidence:** HIGH

## Summary

Phase 2 builds the admin CRUD management pages for services, categories, and specialists, plus the public service catalog that clients browse. The core technical challenges are: (1) setting up the reusable admin CRUD pattern (data table + slide-over Sheet form) that all subsequent phases inherit, (2) implementing the complex specialist form with a 7-day working hours grid and service assignment checkboxes, and (3) managing the SpecialistService junction table for many-to-many relations between specialists and services.

The Prisma schema already contains all models needed (Specialist, Service, ServiceCategory, SpecialistService, BusinessHours) — no migration is required. The shadcn/ui Sheet component is already installed (base-nova style with @base-ui/react). The missing pieces are: @tanstack/react-table for data tables, additional shadcn/ui components (table, tabs, select, checkbox, switch, form, textarea), and the server actions + Zod validation schemas for CRUD operations.

**Primary recommendation:** Build a reusable `<DataTable>` component wrapping TanStack Table v8 + shadcn Table, and a reusable `<SlideOverForm>` wrapper around shadcn Sheet that handles open/close state and form submission — these become the standard admin CRUD pattern for all phases.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Table + slide-over panel for all admin CRUD (services, categories, specialists) — data table with slide-over Sheet from right for add/edit forms. Establishes the reusable admin CRUD pattern for all phases.
- **D-02:** URL field only for specialist photos — admin pastes an image URL. No upload infrastructure in this phase. Will upgrade to Vercel Blob upload when Phase 6 (Gallery) sets up image storage.
- **D-03:** Day-by-day grid for specialist working hours — 7 rows (Mon–Sun), each with open/close time pickers and a "closed" toggle. Mirrors the BusinessHours table and workingHours JSON structure.
- **D-04:** Checkboxes on specialist form for service assignment — when editing a specialist, all active services shown with checkboxes. Checked = SpecialistService row exists, unchecked = row deleted. Everything about a specialist in one form.
- **D-05:** Category tabs + service cards on the public /services page — tabs for each category (Haircuts, Coloring, Treatments), cards show name, duration, price, and "Book" button (links to future booking flow).
- **D-06:** Specialist cards on the services page — "Meet Our Specialists" section below the service catalog. No separate /specialists page for now (1 specialist doesn't justify it). Grows naturally when more specialists are added.
- **D-07:** Deferred to Phase 3 — "Any available" specialist selection is a booking flow concern, not a catalog concern.

### the agent's Discretion
- Category sort order: simple up/down buttons are sufficient for v1 (draggable is overkill)
- "Book" CTA on service cards should link to `/book?service=[id]` even though booking doesn't exist yet — sets up Phase 3 URL structure
- Specialist working hours should default to salon's BusinessHours when creating a new specialist
- Admin CRUD pattern should be designed for reuse across bookings, clients, inventory, etc.

### Deferred Ideas (OUT OF SCOPE)
- **"Any available" specialist selection** — deferred to Phase 3 (booking flow)
- **Specialist photo upload** — deferred to Phase 6 (Gallery sets up Vercel Blob)
- **Dedicated /specialists page** — deferred until salon has multiple specialists
- **Service add-ons and packages** — v2 feature (SERV-05, SERV-06)
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| SERV-01 | Admin can create, edit, and delete service categories (e.g., Haircuts, Coloring, Treatments) | Server actions for ServiceCategory CRUD; DataTable + Sheet form pattern per D-01; Zod validation for category name/sortOrder |
| SERV-02 | Admin can create, edit, and delete services with name, description, duration, and price | Server actions for Service CRUD with categoryId foreign key; DataTable + Sheet form; Zod validation including Decimal price, Int durationMinutes |
| SERV-03 | Admin can assign services to one or more specialists | SpecialistService junction table CRUD per D-04; checkbox array pattern in specialist form; Prisma deleteMany + createMany transaction |
| SERV-04 | Client can browse services organized by category on the public booking page | Public /services page with Tabs per D-05; Service cards with name/duration/price/Book CTA; Server Component data fetching |
| SPEC-01 | Admin can create, edit, and deactivate specialist profiles with name, bio, and photo | Server actions for Specialist CRUD; photoUrl as URL field per D-02; deactivate = isActive toggle (not delete) |
| SPEC-02 | Admin can set specialist working hours and days off | Working hours JSON grid per D-03; 7-row day grid with time pickers + closed toggle; Zod validation for workingHours JSON shape |
| SPEC-03 | Admin can assign which services each specialist provides | Same as SERV-03 — checkboxes on specialist form per D-04 |
| SPEC-04 | Client can select a specific specialist or "any available" when booking | D-07 defers "any available" to Phase 3; public specialist cards per D-06 show which services each specialist offers |
</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Admin CRUD data table | Browser / Client | Frontend Server (SSR) | TanStack Table runs client-side for sorting/filtering/pagination; data fetched via Server Component and passed as props |
| Slide-over form (add/edit) | Browser / Client | API / Backend | Form is client component (interactive state); submission via Server Action to backend |
| CRUD server actions | API / Backend | Database / Storage | Server Actions execute on server; Prisma writes to PostgreSQL |
| Working hours validation | Browser / Client + API / Backend | — | Zod schema shared between client (form validation) and server (action validation) |
| Junction table sync | API / Backend | Database / Storage | Prisma $transaction with deleteMany + createMany on SpecialistService |
| Public service catalog | Frontend Server (SSR) | Browser / Client | Server Component fetches services by category; Tabs component is client-side interactive |
| Public specialist profiles | Frontend Server (SSR) | Browser / Client | Server Component fetches specialists with service relations; cards are server-rendered |
| Category sort order | API / Backend | Database / Storage | Server Action updates sortOrder; up/down buttons trigger action |
| Specialist deactivation | API / Backend | Database / Storage | isActive toggle via Server Action; not a hard delete (preserves booking history) |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @tanstack/react-table | 8.21.3 | Headless data table engine | Powers shadcn/ui DataTable; sorting, filtering, pagination out of the box [VERIFIED: npm registry] |
| react-hook-form | 7.76.1 | Form state management | Already installed; handles complex forms with nested fields, checkbox arrays [VERIFIED: npm registry] |
| @hookform/resolvers | 5.4.0 | Zod resolver for RHF | Already installed; connects Zod schemas to React Hook Form validation [VERIFIED: npm registry] |
| zod | 4.4.3 | Schema validation | Already installed; shared schemas for client + server validation; workingHours JSON shape validation [VERIFIED: npm registry] |
| prisma | 6.19.3 | Type-safe ORM | Already installed; CRUD operations, junction table management, transactions [VERIFIED: npm registry] |
| @prisma/client | 6.19.3 | Prisma runtime | Already installed; paired with prisma CLI version [VERIFIED: npm registry] |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| lucide-react | 1.16.0 | Icons | Table action icons, service category icons, toggle icons [VERIFIED: npm registry] |
| date-fns | 4.3.0 | Date/time utilities | Formatting service duration, working hours display; not needed for time picker values (already "HH:mm" strings) [VERIFIED: npm registry] |
| @tanstack/react-query | 5.100.14 | Server state caching | Optional for Phase 2 — Server Components can fetch directly; useful if client-side invalidation after mutations is needed [VERIFIED: npm registry] |
| zustand | 5.0.13 | Client-side state | Sheet open/close state could use Zustand or local component state; local state is simpler for this phase [VERIFIED: npm registry] |

### New shadcn/ui Components to Install

| Component | Purpose | Phase 2 Usage |
|-----------|---------|---------------|
| table | HTML table primitives for DataTable | Admin data tables for services, categories, specialists |
| tabs | Tab navigation | Public service catalog category tabs (D-05) |
| select | Dropdown select | Category picker on service form, time pickers for working hours |
| checkbox | Checkbox input | Service assignment checkboxes on specialist form (D-04) |
| switch | Toggle switch | "Closed" toggle on working hours grid (D-03); isActive toggle on specialist |
| form | Form wrapper with RHF integration | All admin CRUD forms in slide-over panels |
| textarea | Multi-line text input | Specialist bio, service description fields |
| tooltip | Hover tooltips | Helpful hints on form fields (optional) |

**Installation:**
```bash
# New dependency for data tables
npm install @tanstack/react-table

# Add shadcn/ui components for Phase 2
npx shadcn@latest add table tabs select checkbox switch form textarea
```

**Version verification:**
```bash
npm view @tanstack/react-table version    # 8.21.3
npm view react-hook-form version          # 7.76.1 (already installed)
npm view @hookform/resolvers version      # 5.4.0 (already installed)
npm view zod version                      # 4.4.3 (already installed)
npm view prisma version                   # 7.8.0 (using @6 → 6.19.3, already installed)
```

## Package Legitimacy Audit

> slopcheck was available but returned no output for npm packages (scans PyPI by default). All packages verified manually on npm registry with source repo confirmation.

| Package | Registry | Age | Downloads | Source Repo | slopcheck | Disposition |
|---------|----------|-----|-----------|-------------|-----------|-------------|
| @tanstack/react-table | npm | 3+ yrs (since v8) | ~2M/wk | github.com/TanStack/table | N/A (wrong registry) | Approved — npm verified, no postinstall script |
| react-hook-form | npm | 6+ yrs | ~5M/wk | github.com/react-hook-form/react-hook-form | N/A | Approved — already installed |
| @hookform/resolvers | npm | 4+ yrs | ~2M/wk | github.com/react-hook-form/resolvers | N/A | Approved — already installed |
| zod | npm | 5+ yrs | ~15M/wk | github.com/colinhacks/zod | N/A | Approved — already installed |
| prisma | npm | 6+ yrs | ~3M/wk | github.com/prisma/prisma | N/A | Approved — already installed |
| @prisma/client | npm | 6+ yrs | ~5M/wk | github.com/prisma/prisma | N/A | Approved — already installed |
| lucide-react | npm | 3+ yrs | ~2M/wk | github.com/lucide-icons/lucide | N/A | Approved — already installed |
| date-fns | npm | 8+ yrs | ~10M/wk | github.com/date-fns/date-fns | N/A | Approved — already installed |

**Packages removed due to slopcheck [SLOP] verdict:** none

**Packages flagged as suspicious [SUS]:** none

*Only one new package for Phase 2: @tanstack/react-table. Verified on npm: no postinstall scripts, official TanStack repository, high download count, 3+ years old.*

## Architecture Patterns

### System Architecture Diagram

```
Admin Browser
  │
  ├── Data Table Page (Server Component)
  │     │ fetches data via Prisma
  │     │ passes to DataTable (Client Component)
  │     ▼
  │   DataTable (Client Component)
  │     ├── Sort / Filter / Pagination (client-side)
  │     └── "Add" button → opens Sheet
  │
  ├── Slide-over Sheet (Client Component)
  │     ├── React Hook Form + Zod validation
  │     ├── Working Hours Grid (7 rows)
  │     ├── Service Assignment Checkboxes
  │     └── Submit → Server Action
  │           │
  │           ▼
  │     Server Action ("use server")
  │       ├── Zod re-validation
  │       ├── Prisma create/update/delete
  │       ├── $transaction for junction table sync
  │       └── revalidatePath() → table refreshes
  │
Client Browser
  │
  ├── /services Page (Server Component)
  │     │ fetches categories + services + specialists
  │     ▼
  │   Category Tabs (Client Component)
  │     ├── TabsList with category names
  │     └── TabsContent per category
  │           └── Service Cards (name, duration, price, Book CTA)
  │
  └── Specialist Section (Server Component)
        └── Specialist Cards (name, bio, photo, services offered)
```

### Recommended Project Structure

```
src/
├── app/
│   ├── (admin)/
│   │   ├── layout.tsx                # Admin sidebar layout (Phase 1)
│   │   ├── services/
│   │   │   └── page.tsx              # Service + category management
│   │   └── specialists/
│   │       └── page.tsx              # Specialist management
│   ├── (client)/
│   │   ├── layout.tsx                # Client branded layout (Phase 1)
│   │   ├── services/
│   │   │   └── page.tsx              # Public service catalog
│   │   └── page.tsx                  # Homepage (Phase 1)
├── components/
│   ├── ui/                           # shadcn/ui components (auto-generated)
│   ├── shared/                       # Reusable across features
│   │   ├── data-table.tsx            # Generic DataTable wrapper (TanStack + shadcn Table)
│   │   ├── slide-over-form.tsx       # Reusable Sheet + Form wrapper
│   │   └── sidebar.tsx               # Admin sidebar (Phase 1)
│   ├── admin/
│   │   ├── services/
│   │   │   ├── service-columns.tsx   # Column definitions for service DataTable
│   │   │   ├── service-form.tsx      # Add/edit service form (in Sheet)
│   │   │   ├── category-columns.tsx  # Column definitions for category DataTable
│   │   │   └── category-form.tsx     # Add/edit category form (in Sheet)
│   │   └── specialists/
│   │       ├── specialist-columns.tsx # Column definitions for specialist DataTable
│   │       ├── specialist-form.tsx    # Add/edit specialist form (in Sheet)
│   │       └── working-hours-grid.tsx # 7-day working hours grid component
│   └── client/
│       ├── service-catalog.tsx       # Category tabs + service cards
│       └── specialist-section.tsx    # Specialist cards section
├── actions/
│   ├── services.ts                   # Server actions for Service + ServiceCategory CRUD
│   └── specialists.ts                # Server actions for Specialist CRUD + junction table
├── lib/
│   ├── prisma.ts                     # Prisma singleton (Phase 1)
│   ├── utils.ts                      # cn() helper (Phase 1)
│   └── validations/
│       ├── services.ts                # Zod schemas for Service + ServiceCategory
│       └── specialists.ts             # Zod schemas for Specialist + WorkingHours
├── types/
│   └── index.ts                      # Shared TypeScript types
└── hooks/
    └── use-mobile.ts                 # Mobile detection hook (Phase 1)
```

### Pattern 1: Reusable DataTable Component

**What:** Generic DataTable wrapper combining TanStack Table v8 with shadcn/ui Table primitives.
**When to use:** Every admin list page in the entire app — services, categories, specialists, bookings, clients, etc.
**Why reusable:** Column definitions change per entity, but sorting/filtering/pagination infrastructure is identical.

```tsx
// components/shared/data-table.tsx
"use client"

import * as React from "react"
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  searchKey?: string
  searchPlaceholder?: string
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchKey,
  searchPlaceholder = "Filter...",
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
    },
  })

  return (
    <div>
      <div className="flex items-center py-4">
        {searchKey && (
          <Input
            placeholder={searchPlaceholder}
            value={(table.getColumn(searchKey)?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn(searchKey)?.setFilterValue(event.target.value)
            }
            className="max-w-sm"
          />
        )}
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
```

Source: [CITED: shadcn/ui docs — data-table.mdx] with adaptations for Phase 2 patterns

### Pattern 2: Slide-Over Form with Sheet

**What:** Reusable wrapper combining shadcn/ui Sheet (base-nova) with React Hook Form for admin add/edit panels.
**When to use:** Every admin CRUD form — service form, category form, specialist form, booking form, etc.

```tsx
// Usage in admin page (simplified)
"use client"

import { useState } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

// The page component manages Sheet open state
export function ServicesPageClient({ categories, services }: ServicesPageProps) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingService, setEditingService] = useState<Service | null>(null)

  function handleAdd() {
    setEditingService(null)
    setSheetOpen(true)
  }

  function handleEdit(service: Service) {
    setEditingService(service)
    setSheetOpen(true)
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Services</h1>
        <Button onClick={handleAdd} className="bg-violet-600 hover:bg-violet-700">
          <Plus className="mr-2 h-4 w-4" /> Add Service
        </Button>
      </div>
      <DataTable columns={serviceColumns({ onEdit: handleEdit })} data={services} searchKey="name" />

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{editingService ? "Edit Service" : "Add Service"}</SheetTitle>
            <SheetDescription>
              {editingService ? "Update service details below." : "Fill in the service details below."}
            </SheetDescription>
          </SheetHeader>
          <ServiceForm
            service={editingService}
            categories={categories}
            onSuccess={() => setSheetOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}
```

Source: [CITED: shadcn/ui Sheet docs — sheet.mdx] + Phase 1 UI-SPEC.md layout patterns

**CRITICAL:** Sheet MUST include `SheetTitle` for accessibility — screen readers need it to identify the panel. If visually hidden, use `sr-only` class. [CITED: shadcn/ui composition rules — "Dialog, Sheet, and Drawer always need a Title"]

### Pattern 3: Working Hours Grid Component

**What:** 7-row grid (Mon–Sun) for specialist working hours, each with open/close time pickers and a "closed" toggle.
**When to use:** Inside the specialist form for creating/editing working hours.
**Data model:** Maps to `Specialist.workingHours` JSON field.

```tsx
// components/admin/specialists/working-hours-grid.tsx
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
]

type WorkingHours = Record<string, { start: string; end: string } | null>

export function WorkingHoursGrid() {
  const { control, watch, setValue } = useFormContext()

  // workingHours is an object like { mon: { start: "09:00", end: "17:00" }, ... }
  // Missing keys or null values = closed that day
  const workingHours = watch("workingHours") as WorkingHours | undefined

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Working Hours</Label>
      {DAYS.map(({ key, label }) => {
        const dayHours = workingHours?.[key]
        const isClosed = !dayHours

        return (
          <div key={key} className="flex items-center gap-3 rounded-md border p-3">
            <span className="w-24 text-sm font-medium">{label}</span>
            <Controller
              name={`workingHours.${key}`}
              control={control}
              render={({ field }) => (
                <>
                  <Switch
                    checked={!!field.value}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        // Default to salon business hours or 09:00-17:00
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
                </>
              )}
            />
          </div>
        )
      })}
    </div>
  )
}
```

Source: Derived from D-03 decision + seed data workingHours structure

### Pattern 4: Service Assignment Checkboxes

**What:** When editing a specialist, show all active services as checkboxes. Checked = SpecialistService row exists.
**When to use:** Inside the specialist form for service assignment (D-04).

```tsx
// Inside specialist form component
function ServiceCheckboxes({ services, selectedIds }: { services: Service[]; selectedIds: string[] }) {
  const { control } = useFormContext()

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Services Offered</Label>
      <div className="grid grid-cols-2 gap-2">
        {services.map((service) => (
          <Controller
            key={service.id}
            name="serviceIds"
            control={control}
            render={({ field }) => {
              const isChecked = field.value?.includes(service.id)
              return (
                <label
                  key={service.id}
                  className="flex items-center gap-2 rounded-md border p-2 cursor-pointer hover:bg-accent"
                >
                  <Checkbox
                    checked={isChecked}
                    onCheckedChange={(checked) => {
                      const current = field.value ?? []
                      if (checked) {
                        field.onChange([...current, service.id])
                      } else {
                        field.onChange(current.filter((id: string) => id !== service.id))
                      }
                    }}
                  />
                  <span className="text-sm">{service.name}</span>
                </label>
              )
            }}
          />
        ))}
      </div>
    </div>
  )
}
```

Source: [CITED: react-hook-form docs — useController checkbox array pattern] + D-04 decision

### Pattern 5: Server Action CRUD with Prisma

**What:** "use server" functions for create, update, delete operations using Prisma.
**When to use:** All admin mutations — services, categories, specialists.

```typescript
// actions/services.ts
"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { serviceSchema, categorySchema } from "@/lib/validations/services"
import { auth } from "@/lib/auth"

// --- Service Category CRUD ---

export async function createCategory(formData: FormData) {
  const session = await auth()
  if (!session?.user) throw new Error("Unauthorized")

  const raw = {
    name: formData.get("name") as string,
    description: formData.get("description") as string || null,
    sortOrder: Number(formData.get("sortOrder")) || 0,
  }

  const data = categorySchema.parse(raw)
  await prisma.serviceCategory.create({ data })
  revalidatePath("/services")
}

export async function updateCategory(id: string, formData: FormData) {
  const session = await auth()
  if (!session?.user) throw new Error("Unauthorized")

  const raw = {
    name: formData.get("name") as string,
    description: formData.get("description") as string || null,
    sortOrder: Number(formData.get("sortOrder")) || 0,
  }

  const data = categorySchema.parse(raw)
  await prisma.serviceCategory.update({ where: { id }, data })
  revalidatePath("/services")
}

export async function deleteCategory(id: string) {
  const session = await auth()
  if (!session?.user) throw new Error("Unauthorized")

  // Check for dependent services before deleting
  const serviceCount = await prisma.service.count({ where: { categoryId: id } })
  if (serviceCount > 0) {
    return { error: "Cannot delete category with services. Move or delete services first." }
  }

  await prisma.serviceCategory.delete({ where: { id } })
  revalidatePath("/services")
}

// --- Service CRUD ---

export async function createService(formData: FormData) {
  const session = await auth()
  if (!session?.user) throw new Error("Unauthorized")

  const raw = {
    name: formData.get("name") as string,
    description: formData.get("description") as string || null,
    durationMinutes: Number(formData.get("durationMinutes")),
    price: formData.get("price") as string, // Decimal comes as string
    categoryId: formData.get("categoryId") as string,
    isActive: formData.get("isActive") === "on",
  }

  const data = serviceSchema.parse(raw)
  await prisma.service.create({ data: { ...data, price: data.price } })
  revalidatePath("/services")
}

// --- Specialist CRUD with junction table sync ---

export async function updateSpecialist(id: string, formData: FormData) {
  const session = await auth()
  if (!session?.user) throw new Error("Unauthorized")

  const raw = {
    name: formData.get("name") as string,
    bio: formData.get("bio") as string || null,
    photoUrl: formData.get("photoUrl") as string || null,
    isActive: formData.get("isActive") === "on",
    workingHours: JSON.parse(formData.get("workingHours") as string),
    serviceIds: JSON.parse(formData.get("serviceIds") as string) as string[],
  }

  const data = specialistSchema.parse(raw)

  // Transaction: update specialist + sync junction table
  await prisma.$transaction(async (tx) => {
    // Update specialist record
    await tx.specialist.update({
      where: { id },
      data: {
        name: data.name,
        bio: data.bio,
        photoUrl: data.photoUrl,
        isActive: data.isActive,
        workingHours: data.workingHours,
      },
    })

    // Sync service assignments: delete all existing, then create new ones
    await tx.specialistService.deleteMany({ where: { specialistId: id } })
    if (data.serviceIds.length > 0) {
      await tx.specialistService.createMany({
        data: data.serviceIds.map((serviceId: string) => ({
          specialistId: id,
          serviceId,
        })),
        skipDuplicates: true,
      })
    }
  })

  revalidatePath("/specialists")
  revalidatePath("/services") // Public catalog shows specialist info too
}
```

Source: [CITED: Prisma docs — transactions, nested writes, deleteMany + createMany] + Phase 1 server action patterns

### Pattern 6: Public Service Catalog with Tabs

**What:** Server Component fetches data, Client Component renders category tabs + service cards.
**When to use:** Public /services page (D-05).

```tsx
// app/(client)/services/page.tsx — Server Component
import { prisma } from "@/lib/prisma"
import { ServiceCatalog } from "@/components/client/service-catalog"

export default async function ServicesPage() {
  const categories = await prisma.serviceCategory.findMany({
    include: {
      services: {
        where: { isActive: true },
        orderBy: { name: "asc" },
      },
    },
    orderBy: { sortOrder: "asc" },
  })

  const specialists = await prisma.specialist.findMany({
    where: { isActive: true },
    include: {
      services: {
        include: { service: true },
      },
    },
  })

  return <ServiceCatalog categories={categories} specialists={specialists} />
}
```

```tsx
// components/client/service-catalog.tsx — Client Component
"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, DollarSign } from "lucide-react"
import Link from "next/link"

export function ServiceCatalog({ categories, specialists }) {
  const firstCategoryId = categories[0]?.id

  return (
    <div className="container mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold text-center mb-12">Our Services</h1>

      <Tabs defaultValue={firstCategoryId} className="w-full">
        <TabsList className="mx-auto mb-8">
          {categories.map((cat) => (
            <TabsTrigger key={cat.id} value={cat.id}>
              {cat.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((cat) => (
          <TabsContent key={cat.id} value={cat.id}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cat.services.map((service) => (
                <Card key={service.id}>
                  <CardHeader>
                    <CardTitle>{service.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {service.description && (
                      <p className="text-sm text-muted-foreground mb-4">{service.description}</p>
                    )}
                    <div className="flex items-center gap-4 mb-4">
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {service.durationMinutes} min
                      </Badge>
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3" /> ${service.price}
                      </Badge>
                    </div>
                    <Button asChild className="w-full bg-violet-600 hover:bg-violet-700">
                      <Link href={`/book?service=${service.id}`}>Book Now</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Specialist section below catalog */}
      <div className="mt-16">
        <h2 className="text-2xl font-semibold text-center mb-8">Meet Our Specialists</h2>
        {/* Specialist cards */}
      </div>
    </div>
  )
}
```

Source: [CITED: shadcn/ui Tabs docs — tabs.mdx] + D-05 + D-06 decisions

### Anti-Patterns to Avoid

- **Deleting specialists with bookings:** Never hard-delete a specialist who has bookings. Use `isActive = false` (soft deactivate) to preserve booking history integrity. [CITED: PITFALLS.md #3 — time zone/hours logic requires stable specialist records]
- **Updating junction table without transaction:** Never delete existing SpecialistService rows and create new ones outside a `$transaction`. If the create fails after delete, the specialist loses all service assignments. [CITED: Prisma docs — batch operations are transactional]
- **Skipping auth check in server actions:** Every server action MUST verify `auth()` session before executing. Without this, any client-side call could mutate data. [CITED: Phase 1 RESEARCH.md — middleware blocks unauthenticated page loads, but actions need their own auth]
- **Using `type="number"` for price input:** Always use `type="text"` with `inputMode="decimal"` for currency. `type="number"` has inconsistent behavior across browsers (allows e/./- and may drop decimals). Parse the string value with Zod or Prisma's Decimal type.
- **Fetching all data client-side:** Admin data tables should use Server Components to fetch data and pass it as props to the client DataTable component. Don't use TanStack Query for initial page load — use it only for invalidation after mutations if needed.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Data table with sorting/filtering/pagination | Custom table component | TanStack Table v8 + shadcn/ui DataTable | Edge cases: multi-column sort, column visibility, keyboard navigation, accessibility |
| Slide-over panel animations | Custom slide-in drawer | shadcn/ui Sheet (already installed) | Accessible by default (@base-ui/react Dialog); handles focus trap, escape key, scroll lock |
| Form validation | Custom validators | Zod schemas shared client + server | Runtime + compile-time type safety; consistent error messages; prevents client/server mismatch |
| Checkbox array state management | Manual state tracking | React Hook Form Controller + field.onChange | Tracks touched/dirty/error state; integrates with form submission; handles controlled/uncontrolled edge cases |
| Junction table updates | Individual create/delete calls | Prisma `$transaction` + `deleteMany` + `createMany` | Atomic: all assignments succeed or none do; prevents partial updates |
| Time picker for working hours | Custom time picker dropdown | HTML5 `<input type="time">` | Native browser support, consistent UX, no extra library; sufficient for "HH:mm" format |
| Category tabs on public page | Custom tab switching with useState | shadcn/ui Tabs | Accessible (WAI-ARIA tabs pattern), keyboard navigation, built-in active state management |
| Currency/Decimal handling | JavaScript parseFloat | Zod `z.string().transform()` → Prisma Decimal | Avoids floating-point precision loss; Prisma Decimal type handles exact decimal arithmetic |

**Key insight:** The admin CRUD pattern established in this phase becomes the template for every management page (bookings, clients, inventory, gallery, reviews, promotions). Invest in making DataTable and the slide-over form pattern clean and reusable — it pays off across 6+ subsequent phases.

## Common Pitfalls

### Pitfall 1: Specialist Working Hours JSON Validation Mismatch
**What goes wrong:** The Zod schema doesn't match the actual workingHours JSON structure that the form produces, causing either validation failures on valid data or allowing invalid data through.
**Why it happens:** The workingHours field is a JSON object with dynamic keys (mon, tue, etc.) that can be null (closed) or have start/end strings. This is harder to validate than a flat schema.
**How to avoid:** Define the Zod schema to match the exact structure: `z.record(z.object({ start: z.string(), end: z.string() }).nullable())` or `z.object({ mon: z.object({ start: z.string(), end: z.string() }).nullable(), ... })`. Test with actual seed data values. Validate that "closed" days are properly represented as null or absent keys.
**Warning signs:** Form submission fails with Zod error on workingHours even though the UI shows valid times; or workingHours saves incorrectly (empty object, missing keys).

### Pitfall 2: Deleting Categories That Have Services
**What goes wrong:** Admin deletes a service category, and all services in that category become orphaned (categoryId references a deleted record) or the delete cascades and wipes out services silently.
**Why it happens:** The Prisma schema doesn't have `onDelete: Cascade` on the Service→ServiceCategory relation, so deleting a category with services either fails with a foreign key constraint error or succeeds but leaves orphaned services.
**How to avoid:** Always check for dependent services before deleting a category. Return an error message if services exist. The action should require the admin to move or delete services first.
**Warning signs:** `Foreign key constraint failed` Prisma error; or services disappear silently when category is deleted.

### Pitfall 3: Sheet Form Not Refreshing After Submit
**What goes wrong:** Admin adds/edits a service via the slide-over form, submits, the Sheet closes, but the data table still shows the old data.
**Why it happens:** Server Actions mutate data server-side, but the client component's props don't automatically update. `revalidatePath()` tells Next.js to re-render Server Components on the next navigation, but the current page render is stale.
**How to avoid:** Call `revalidatePath("/services")` (and any other affected paths) in the server action. If using Server Components for data fetching, the revalidation triggers a re-render. For immediate visual feedback, consider `router.refresh()` in the form's `onSuccess` callback.
**Warning signs:** Data table shows stale data after form submission; requires manual page refresh to see changes.

### Pitfall 4: Checkbox Array Default Values Not Loading for Edit
**What goes wrong:** When editing a specialist, the service assignment checkboxes are all unchecked even though the specialist already has service assignments.
**Why it happens:** The form's `defaultValues` doesn't include the existing `serviceIds` array, or the `serviceIds` field is populated after the form initializes.
**How to avoid:** When opening the edit form, compute `serviceIds` from the specialist's `services` relation (SpecialistService rows) and pass them as `defaultValues` to `useForm`. Ensure the form is reset when switching between add and edit modes.
**Warning signs:** All checkboxes unchecked when editing a specialist who has assigned services; or checkboxes from the previously edited specialist persist when adding a new one.

### Pitfall 5: Time Picker Browser Inconsistency
**What goes wrong:** The `<input type="time">` renders differently across browsers — some show AM/PM, some show 24-hour format, some don't support it at all (Safari had limited support until recently).
**Why it happens:** HTML5 time input rendering is browser-dependent and locale-dependent.
**How to avoid:** Use `<input type="time">` with `step="900"` (15-min increments) for consistent behavior. The value is always "HH:mm" format regardless of display. Test in Chrome, Firefox, and Safari. For broader compatibility, consider a Select dropdown with time options (09:00, 09:15, 09:30, etc.).
**Warning signs:** Time values save as "09:00 AM" instead of "09:00"; or input is empty/unsupported on certain browsers.

### Pitfall 6: Specialist Deactivation vs Delete Confusion
**What goes wrong:** Admin deletes a specialist, and all their past bookings now have a dangling `specialistId` reference, causing errors when viewing booking history.
**Why it happens:** The Specialist model has `bookings Booking[]` relation. If the specialist is hard-deleted without cascade, bookings break. If cascade is on, past bookings are silently deleted.
**How to avoid:** Always use soft deactivation (`isActive = false`) instead of hard delete. Hide deactivated specialists from public pages and admin lists by default (with a "show inactive" toggle). This preserves booking history integrity.
**Warning signs:** `Prisma Client could not find Specialist with id=...` errors when viewing old bookings; or booking records disappear when a specialist is deleted.

## Code Examples

### Zod Validation Schemas for Services & Specialists

```typescript
// lib/validations/services.ts
import { z } from "zod"

export const categorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(50, "Name too long"),
  description: z.string().max(200).nullable(),
  sortOrder: z.number().int().min(0).default(0),
})

export const serviceSchema = z.object({
  name: z.string().min(1, "Service name is required").max(100, "Name too long"),
  description: z.string().max(500).nullable(),
  durationMinutes: z.number().int().min(5, "Minimum 5 minutes").max(480, "Maximum 8 hours"),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price format"),
  categoryId: z.string().min(1, "Category is required"),
  isActive: z.boolean().default(true),
})

// lib/validations/specialists.ts
import { z } from "zod"

const dayHoursSchema = z.object({
  start: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
  end: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format"),
}).nullable()

export const workingHoursSchema = z.object({
  mon: dayHoursSchema,
  tue: dayHoursSchema,
  wed: dayHoursSchema,
  thu: dayHoursSchema,
  fri: dayHoursSchema,
  sat: dayHoursSchema,
  sun: dayHoursSchema,
}).refine(
  (hours) => {
    // At least one day must be open
    return Object.values(hours).some((h) => h !== null)
  },
  { message: "At least one day must have working hours" }
)

export const specialistSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
  bio: z.string().max(1000).nullable(),
  photoUrl: z.string().url("Invalid URL").nullable().or(z.literal("")),
  isActive: z.boolean().default(true),
  workingHours: workingHoursSchema,
  serviceIds: z.array(z.string()).min(1, "At least one service must be assigned"),
})
```

Source: Derived from Prisma schema field types + seed data + D-02/D-03/D-04 constraints

### Server Action with Auth Guard

```typescript
// actions/specialists.ts
"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { specialistSchema } from "@/lib/validations/specialists"
import { auth } from "@/lib/auth"

async function requireAuth() {
  const session = await auth()
  if (!session?.user) throw new Error("Unauthorized")
}

export async function createSpecialist(formData: FormData) {
  await requireAuth()

  const raw = {
    name: formData.get("name") as string,
    bio: (formData.get("bio") as string) || null,
    photoUrl: (formData.get("photoUrl") as string) || null,
    isActive: formData.get("isActive") === "on",
    workingHours: JSON.parse(formData.get("workingHours") as string),
    serviceIds: JSON.parse(formData.get("serviceIds") as string),
  }

  const data = specialistSchema.parse(raw)

  await prisma.$transaction(async (tx) => {
    const specialist = await tx.specialist.create({
      data: {
        name: data.name,
        bio: data.bio,
        photoUrl: data.photoUrl || null,
        isActive: data.isActive,
        workingHours: data.workingHours,
        services: {
          create: data.serviceIds.map((serviceId) => ({ serviceId })),
        },
      },
    })
  })

  revalidatePath("/specialists")
  revalidatePath("/services")
}

export async function deleteSpecialist(id: string) {
  await requireAuth()

  // Check for bookings before deactivating
  const bookingCount = await prisma.booking.count({
    where: { specialistId: id },
  })

  if (bookingCount > 0) {
    // Has bookings — soft deactivate
    await prisma.specialist.update({
      where: { id },
      data: { isActive: false },
    })
  } else {
    // No bookings — safe to hard delete (junction rows cascade)
    await prisma.specialist.delete({ where: { id } })
  }

  revalidatePath("/specialists")
  revalidatePath("/services")
}
```

Source: Phase 1 server action patterns + Prisma transaction/junction table docs

### Column Definitions for DataTable

```tsx
// components/admin/services/service-columns.tsx
"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowUpDown, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type ServiceWithCategory = {
  id: string
  name: string
  durationMinutes: number
  price: number
  isActive: boolean
  category: { id: string; name: string }
}

export const serviceColumns: ColumnDef<ServiceWithCategory>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
        Name <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "category.name",
    header: "Category",
  },
  {
    accessorKey: "durationMinutes",
    header: "Duration",
    cell: ({ row }) => `${row.getValue("durationMinutes")} min`,
  },
  {
    accessorKey: "price",
    header: "Price",
    cell: ({ row }) => `$${row.getValue("price")}`,
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={row.getValue("isActive") ? "default" : "secondary"}>
        {row.getValue("isActive") ? "Active" : "Inactive"}
      </Badge>
    ),
  },
  {
    id: "actions",
    cell: ({ row, table }) => {
      // Access onEdit callback via table options.meta
      const meta = table.options.meta as { onEdit: (service: ServiceWithCategory) => void }
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => meta?.onEdit(row.original)}>
              <Pencil className="mr-2 h-4 w-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive">
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
```

Source: [CITED: shadcn/ui DataTable docs — column definitions] + TanStack Table columnDef API

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| shadcn/ui Radix-based components | shadcn/ui base-nova (@base-ui/react) | 2025 | Sheet uses @base-ui/react/dialog instead of Radix; same API surface, different primitives |
| TanStack Table v7 (react-table) | TanStack Table v8 | 2022-2023 | New API: `useReactTable` instead of `useTable`; column helpers changed; tree-shakeable features |
| Manual form state + validation | React Hook Form + Zod shared schemas | 2023+ | Single source of truth for validation; Zod schemas work on both client and server |
| Server-side pages for data display | Server Components + Client Components split | 2023+ (Next.js 13+) | Server Components fetch data (no loading states needed); Client Components handle interactivity |
| Custom modal/drawer implementations | shadcn/ui Sheet (accessible) | 2023+ | Built-in focus trap, escape key, scroll lock; WAI-ARIA compliant; no custom animation needed |
| Hard delete for all records | Soft delete (isActive) for business entities | Standard practice | Preserves referential integrity (bookings → specialists); required for audit trails |

**Deprecated/outdated:**
- TanStack Table v7 (`useTable` with `columns` + `data` flat options): Replaced by v8 `useReactTable` with stateful API. [CITED: tanstack.com/table/v8]
- `register()` for shadcn controlled components: Use `Controller` or `useController` for Select, Switch, Checkbox, and other controlled shadcn/ui components. `register()` only works for native HTML inputs. [CITED: react-hook-form docs]

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `<input type="time">` is sufficient for working hours pickers across all target browsers | Architecture Patterns / Pattern 3 | Medium — older Safari versions had no time picker support; may need fallback Select dropdown with time options |
| A2 | `revalidatePath()` is sufficient for refreshing data tables after mutations (no need for TanStack Query invalidation) | Architecture Patterns / Pattern 5 | Low — Server Components re-render on path revalidation; but router.refresh() may be needed for immediate feedback without navigation |
| A3 | Specialist delete with no bookings is safe (no cascade side effects) | Code Examples | Low — Prisma schema has `onDelete: Cascade` on SpecialistService only, not on Booking; but verify no other dependent records exist |
| A4 | shadcn/ui base-nova Table, Tabs, Select, Checkbox, Switch, Form, Textarea components exist and work like their Radix-based predecessors | Standard Stack | Low — shadcn/ui v4 has all these components in base-nova style; verified Sheet exists with @base-ui/react |
| A5 | Category sort order with up/down buttons is sufficient for v1 (no drag-and-drop needed) | User Constraints | Low — D-01 confirms simple approach; can add drag-and-drop later with dnd-kit if needed |

## Open Questions (RESOLVED)

1. **Sheet width for specialist form**
   - What we know: Sheet defaults to `sm:max-w-sm` (384px) for right-side panels. The specialist form has many fields (name, bio, photoUrl, working hours grid, service checkboxes).
   - What's unclear: Whether the default width is sufficient or needs to be wider (e.g., `sm:max-w-lg` or `sm:max-w-xl`).
   - Recommendation: Use `sm:max-w-lg` (512px) for specialist form to accommodate the working hours grid and service checkboxes. Keep `sm:max-w-sm` for simpler forms (categories, basic service info).

2. **Admin page structure: services and categories on same page or separate pages?**
   - What we know: Phase 1 sidebar has both "Services" and "Specialists" as separate nav items. Categories could be managed inline on the services page or have their own section.
   - What's unclear: Whether categories need their own admin page or can be managed as a section within the services page.
   - Recommendation: Categories as a collapsible section at the top of the services page (manage categories inline). A separate categories page is overkill for 3-5 categories. The specialist page is separate as its own nav item.

3. **Working hours default values for new specialists**
   - What we know: CONTEXT.md says "default to the salon's BusinessHours when creating a new specialist." The BusinessHours table has 7 rows with day/open/close/isClosed fields.
   - What's unclear: How to convert BusinessHours table rows to the workingHours JSON format (which uses 3-letter day keys like "mon", "tue").
   - Recommendation: Create a utility function `businessHoursToWorkingHours(hours: BusinessHours[])` that maps day numbers (0=Sun, 1=Mon) to keys ("sun", "mon") and converts isClosed rows to null values. Use this to populate form defaults.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next.js runtime | ✓ | 26.2.0 | — |
| npm | Package management | ✓ | 11.13.0 | — |
| Prisma CLI | Database operations | ✓ | 6.19.3 | — |
| PostgreSQL (Neon) | Data storage | ✓ | — | — |
| @tanstack/react-table | Data table | ✗ (not installed) | 8.21.3 | Install via npm |
| shadcn/ui table component | DataTable rendering | ✗ (not installed) | — | Install via `npx shadcn@latest add table` |
| shadcn/ui tabs component | Category tabs | ✗ (not installed) | — | Install via `npx shadcn@latest add tabs` |
| shadcn/ui select component | Category picker | ✗ (not installed) | — | Install via `npx shadcn@latest add select` |
| shadcn/ui checkbox component | Service assignment | ✗ (not installed) | — | Install via `npx shadcn@latest add checkbox` |
| shadcn/ui switch component | Closed toggle | ✗ (not installed) | — | Install via `npx shadcn@latest add switch` |
| shadcn/ui form component | RHF integration | ✗ (not installed) | — | Install via `npx shadcn@latest add form` |
| shadcn/ui textarea component | Bio/description | ✗ (not installed) | — | Install via `npx shadcn@latest add textarea` |

**Missing dependencies with no fallback:**
- `@tanstack/react-table` — required for admin data tables, no alternative
- shadcn/ui components (table, tabs, select, checkbox, switch, form, textarea) — required for UI, installed via CLI

**Missing dependencies with fallback:**
- None — all missing items have clear installation paths

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest + React Testing Library (to be set up in Wave 0) |
| Config file | jest.config.ts (to be created) |
| Quick run command | `npx jest --passWithNoTests` |
| Full suite command | `npx jest` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| SERV-01 | Admin CRUD for service categories | unit | `npx jest actions/services --testPathPattern="category"` | ❌ Wave 0 |
| SERV-02 | Admin CRUD for services | unit | `npx jest actions/services --testPathPattern="service"` | ❌ Wave 0 |
| SERV-03 | Admin assigns services to specialists | unit | `npx jest actions/specialists --testPathPattern="assign"` | ❌ Wave 0 |
| SERV-04 | Client browses services by category | integration | `npx jest --testPathPattern="service-catalog"` | ❌ Wave 0 |
| SPEC-01 | Admin CRUD for specialist profiles | unit | `npx jest actions/specialists --testPathPattern="profile"` | ❌ Wave 0 |
| SPEC-02 | Admin sets specialist working hours | unit | `npx jest --testPathPattern="working-hours"` | ❌ Wave 0 |
| SPEC-03 | Admin assigns services per specialist | unit | `npx jest actions/specialists --testPathPattern="assign"` | ❌ Wave 0 |
| SPEC-04 | Client sees specialist profiles | integration | `npx jest --testPathPattern="specialist-section"` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `npx jest --passWithNoTests`
- **Per wave merge:** `npx jest`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `jest.config.ts` — Jest configuration with Next.js + TypeScript support
- [ ] `tests/actions/services.test.ts` — covers SERV-01, SERV-02
- [ ] `tests/actions/specialists.test.ts` — covers SPEC-01, SPEC-02, SPEC-03
- [ ] `tests/lib/validations/services.test.ts` — Zod schema validation tests
- [ ] `tests/lib/validations/specialists.test.ts` — Zod schema validation tests
- [ ] Test infrastructure: mocked Prisma client, auth session mock

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | yes | Auth.js session check in every server action via `requireAuth()` |
| V3 Session Management | yes | Auth.js JWT sessions; 30-day expiry per Phase 1 D-03 |
| V4 Access Control | yes | Admin-only mutations; public read-only for client catalog |
| V5 Input Validation | yes | Zod schemas on all server action inputs; shared client/server |
| V6 Cryptography | no | No encryption or hashing in Phase 2 (password hashing is Phase 1) |

### Known Threat Patterns for Next.js Server Actions + Prisma

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Unauthenticated server action call | Spoofing | `requireAuth()` guard in every action; middleware blocks page loads but actions need their own auth |
| Mass assignment (extra form fields) | Tampering | Zod schemas strip unknown fields via `.parse()` — only declared fields pass through |
| SQL injection via filter inputs | Tampering | Prisma parameterizes all queries; never use raw SQL for user inputs |
| CSRF on state-changing actions | Tampering | Next.js Server Actions have built-in CSRF protection via `Origin` header check |
| Category deletion with dependent services | Denial of Service | Check for dependent records before deleting; return error instead of cascade |
| Specialist hard delete losing booking history | Information Disclosure | Use soft deactivation (isActive = false) instead of hard delete |

## Sources

### Primary (HIGH confidence)
- /shadcn-ui/ui — DataTable setup, Sheet component, Tabs component, Form integration with RHF, Select/Checkbox/Switch patterns
- /tanstack/table — React Table v8 column definitions, sorting, filtering, pagination API
- /prisma/web — Explicit many-to-many relations, $transaction, deleteMany + createMany, nested writes
- /react-hook-form/documentation — useForm with zodResolver, Controller for controlled components, useController for checkbox arrays

### Secondary (MEDIUM confidence)
- Phase 1 RESEARCH.md — Established patterns (Prisma singleton, server actions, route groups, auth config)
- Phase 1 UI-SPEC.md — Design system (color palette, typography, spacing, component patterns)
- Phase 1 CONTEXT.md — Locked decisions (route groups, feature-based org, sidebar layout)

### Tertiary (LOW confidence)
- None — all claims verified via Context7 or official documentation

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — @tanstack/react-table is the standard data table solution; all other packages already installed and verified
- Architecture: HIGH — patterns derived from shadcn/ui official docs and Prisma docs; Sheet already installed and inspected
- Pitfalls: HIGH — based on Prisma documentation for junction tables, common RHF form patterns, and project-specific constraints from CONTEXT.md

**Research date:** 2026-05-28
**Valid until:** 2026-06-27 (30 days — stable stack, unlikely to change significantly)
