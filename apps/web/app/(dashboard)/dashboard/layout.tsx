import { Sidebar } from "../../../components/layout/sidebar"
import { TableNavigation } from "../../../components/layout/table-navigation"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <TableNavigation />

      {/* Main content area */}
      <main className="flex-1 overflow-auto bg-background">{children}</main>
    </div>
  )
}
