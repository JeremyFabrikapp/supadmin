"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Database,
  Terminal,
  Settings,
  LogOut,
  Users,
  FileCode,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Server,
  Eye,
  FolderOpen,
} from "lucide-react"
import { Button } from "../ui/button"
import { useConnectionStore } from "../../lib/stores/connection-store"
import { cn } from "../../lib/utils"

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { disconnect } = useConnectionStore()
  const [isCollapsed, setIsCollapsed] = useState(false)

  const isActive = (path: string) => {
    if (path === "/dashboard/settings/data-sources") {
      return pathname.startsWith("/dashboard/settings/data-sources")
    }
    return pathname === path
  }

  const handleDisconnect = () => {
    disconnect()
    router.push("/login")
  }

  const toggleSidebar = () => setIsCollapsed(!isCollapsed)

  const navItems = [
    { href: "/dashboard", icon: Database, label: "Tables" },
    { href: "/dashboard/views", icon: Eye, label: "Views" },
    { href: "/dashboard/sql-editor", icon: Terminal, label: "SQL Editor" },
    { href: "/dashboard/users", icon: Users, label: "Utilisateurs" },
    { href: "/dashboard/migrations", icon: FileCode, label: "Migrations" },
    { href: "/dashboard/panels", icon: LayoutDashboard, label: "Panels" },
    {
      href: "/dashboard/settings/data-sources",
      icon: FolderOpen,
      label: "Data Sources",
    },
    { href: "/dashboard/settings", icon: Settings, label: "Paramètres" },
  ]

  return (
    <aside
      className={cn(
        "flex flex-col border-r bg-muted/30 transition-all duration-300 ease-in-out relative",
        isCollapsed ? "w-[70px]" : "w-64"
      )}
    >
      <div className="flex items-center justify-between p-4 h-16 border-b">
        {!isCollapsed && (
          <div className="overflow-hidden whitespace-nowrap">
            <h2 className="text-lg font-bold tracking-tight">DB Dashboard</h2>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className={cn("h-8 w-8", isCollapsed && "mx-auto")}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      <nav className="flex-1 space-y-2 p-2">
        {navItems.map(item => (
          <Link key={item.href} href={item.href} className="block w-full">
            <Button
              variant={isActive(item.href) ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start font-medium",
                isCollapsed ? "justify-center px-2" : "px-4"
              )}
              title={isCollapsed ? item.label : undefined}
            >
              <item.icon className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
              {!isCollapsed && <span>{item.label}</span>}
            </Button>
          </Link>
        ))}
      </nav>

      <div className="mt-auto p-2 border-t space-y-2">
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start text-muted-foreground hover:text-destructive",
            isCollapsed ? "justify-center px-2" : "px-4"
          )}
          onClick={handleDisconnect}
          title={isCollapsed ? "Déconnexion" : undefined}
        >
          <LogOut className={cn("h-4 w-4", !isCollapsed && "mr-2")} />
          {!isCollapsed && <span>Déconnexion</span>}
        </Button>

        {!isCollapsed && (
          <div className="px-2 text-xs text-center text-muted-foreground/50 pb-2">
            v0.1.0
          </div>
        )}
      </div>
    </aside>
  )
}
