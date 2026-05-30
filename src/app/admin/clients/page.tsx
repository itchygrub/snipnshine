import { requireAuth } from "@/lib/auth"
import { getClients } from "@/actions/clients"
import { ClientsPageClient } from "./clients-page-client"

export default async function ClientsPage() {
  await requireAuth()
  const clients = await getClients()

  return <ClientsPageClient clients={clients} />
}