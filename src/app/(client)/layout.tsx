export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen">
      <main>{children}</main>
      <footer className="border-t py-8 text-center text-sm text-slate-500">
        © snipNshine
      </footer>
    </div>
  )
}
