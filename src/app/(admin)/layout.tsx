import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"

// Force dynamic rendering — admin pages require auth (database access)
// Cannot be statically generated at build time
export const dynamic = "force-dynamic"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session?.user) redirect("/login")

  return (
    <div className="flex h-screen">
      <main className="flex-1 overflow-y-auto bg-white p-6">
        {children}
      </main>
    </div>
  )
}
