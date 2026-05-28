"use client"

import { useState } from "react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Menu } from "lucide-react"
import { useMobile } from "@/hooks/use-mobile"
import { SidebarNav } from "@/components/admin/sidebar-nav"

export function MobileSidebar() {
  const [open, setOpen] = useState(false)
  const isMobile = useMobile()

  const handleNavClick = () => {
    if (isMobile) {
      setOpen(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="md:hidden" />
        }
      >
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle sidebar</span>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0" showCloseButton={false}>
        <div onClick={handleNavClick}>
          <SidebarNav />
        </div>
      </SheetContent>
    </Sheet>
  )
}