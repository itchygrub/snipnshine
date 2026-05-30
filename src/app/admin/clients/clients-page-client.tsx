"use client"

import { useState } from "react"
import { DataTable } from "@/components/shared/data-table"
import { clientColumns, type ClientWithBookings } from "@/components/admin/clients/client-columns"
import { ClientDetail } from "@/components/admin/clients/client-detail"
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet"

interface ClientsPageClientProps {
  clients: Array<{
    id: string
    firstName: string
    lastName: string
    email: string
    phone: string | null
    createdAt: Date
  }>
}

export function ClientsPageClient({ clients }: ClientsPageClientProps) {
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const handleView = (clientId: string) => {
    setSelectedClientId(clientId)
    setSheetOpen(true)
  }

  const handleClose = () => {
    setSheetOpen(false)
    setSelectedClientId(null)
  }

  // Add empty bookings array for list view (detail view fetches real bookings)
  const clientsWithBookings: ClientWithBookings[] = clients.map((c) => ({
    ...c,
    notes: null,
    bookings: [],
  }))

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Clients</h1>
        <p className="text-sm text-slate-500">{clients.length} total clients</p>
      </div>

      {/* Client DataTable */}
      <DataTable
        columns={clientColumns({ onView: handleView })}
        data={clientsWithBookings}
        searchKey="fullName"
        searchPlaceholder="Search by name or email..."
      />

      {/* Client Detail Sheet */}
      <Sheet open={sheetOpen} onOpenChange={(open) => !open && handleClose()}>
        <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
          {selectedClientId && (
            <ClientDetail
              clientId={selectedClientId}
              onClose={handleClose}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}