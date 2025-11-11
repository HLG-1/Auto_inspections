"use client"

import { useAuth } from "@/lib/auth-context"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { LayoutDashboard, Calendar, FileText, ClipboardCheck, Users, LogOut, MessageSquare, CreditCard } from "lucide-react"

export function Sidebar() {
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  const clientLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/appointments", label: "Appointments", icon: Calendar },
    { href: "/certificates", label: "Certificates", icon: FileText },
    { href: "/payment", label: "Payment", icon: CreditCard },
  ]

  const technicianLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/inspections", label: "Inspections", icon: ClipboardCheck },
    { href: "/certificates", label: "Certificates", icon: FileText },
    { href: "/schedule", label: "Schedule", icon: Calendar },
  ]

  const adminLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/appointments", label: "Appointments", icon: Calendar },
    { href: "/inspections", label: "Inspections", icon: ClipboardCheck },
    { href: "/users", label: "Users", icon: Users },
    { href: "/reports", label: "Reports", icon: FileText },
  ]

  // Mapper "inspector" à "technician" pour la compatibilité
  const userRole = user?.role === "inspector" ? "technician" : user?.role
  const links = userRole === "admin" ? adminLinks : userRole === "technician" ? technicianLinks : clientLinks

  return (
    <div className="flex h-screen w-64 flex-col border-r bg-card">
      <div className="flex h-16 items-center border-b px-6">
        <h1 className="text-xl font-bold text-primary">Inspection Center</h1>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {links.map((link) => {
          const Icon = link.icon
          const isActive = pathname === link.href

          return (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              {link.label}
            </a>
          )
        })}

        {/* Ne pas afficher Support Chat pour les techniciens */}
        {userRole !== "technician" && (
          <a
            href="/chat"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === "/chat"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            <MessageSquare className="h-5 w-5" />
            Support Chat
          </a>
        )}
      </nav>

      <div className="border-t p-4">
        <div className="mb-4 rounded-lg bg-muted p-3">
          <p className="text-sm font-medium">{user?.name}</p>
          <p className="text-xs text-muted-foreground">{user?.email}</p>
          <p className="mt-1 text-xs font-medium capitalize text-primary">{user?.role}</p>
        </div>

        <Button variant="outline" className="w-full justify-start bg-transparent" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  )
}
