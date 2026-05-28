import { SidebarNav } from "@/components/admin/sidebar-nav"

export function Sidebar() {
  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-slate-50 border-r">
      <SidebarNav />
    </aside>
  )
}