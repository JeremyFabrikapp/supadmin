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

      {/* Main content area with footer */}
      <main className="flex-1 overflow-auto bg-background flex flex-col">
        <div className="flex-1">{children}</div>
        <footer className="border-t bg-muted/20 py-2 px-4 text-center text-xs text-muted-foreground">
          <p>
            SupAdmin · Built with{" "}
            <a
              href="https://supabase.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              Supabase
            </a>
          </p>
        </footer>
      </main>
    </div>
  )
}
