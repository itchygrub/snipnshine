import Link from "next/link"
import { Button } from "@/components/ui/button"

export function TopNav() {
  return (
    <nav className="sticky top-0 z-40 bg-white border-b">
      <div className="mx-auto max-w-7xl flex items-center justify-between px-6 py-4">
        <Link href="/" className="font-semibold text-xl text-slate-900">
          snipNshine
        </Link>
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-sm font-medium text-slate-700 hover:text-violet-600"
          >
            Home
          </Link>
          <Link
            href="/#services"
            className="text-sm font-medium text-slate-700 hover:text-violet-600"
          >
            Services
          </Link>
          <Link
            href="/#gallery"
            className="text-sm font-medium text-slate-700 hover:text-violet-600"
          >
            Gallery
          </Link>
          <Link
            href="/#reviews"
            className="text-sm font-medium text-slate-700 hover:text-violet-600"
          >
            Reviews
          </Link>
          <Button
            render={<Link href="/book" />}
            className="bg-violet-600 text-white hover:bg-violet-50 hover:text-violet-600"
          >
            Book
          </Button>
        </div>
      </div>
    </nav>
  )
}