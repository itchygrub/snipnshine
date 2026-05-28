import { TopNav } from "@/components/shared/top-nav"

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />
      <main className="flex-1">{children}</main>
      <footer className="border-t py-8 text-center text-sm text-slate-500">
        © snipNshine
      </footer>
    </div>
  )
}