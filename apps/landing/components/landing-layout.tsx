import { Github, Zap } from "lucide-react"
import { Button } from "@supadmin/ui/button"
import { LINKS } from "@supadmin/lib"

interface LandingLayoutProps {
  children: React.ReactNode
}

export function LandingLayout({ children }: LandingLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="border-b border-brand/5 sticky top-0 bg-background/80 backdrop-blur-xl z-50">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl">
            <span className="text-brand">Sup</span>Admin
          </div>

          <nav className="flex items-center gap-4">
            <a
              href={LINKS.DOCS}
              className="hidden md:inline-flex text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Documentation
            </a>
            
            <a
              href={LINKS.GITHUB}
              target="_blank"
              rel="noopener noreferrer"
              title="View on GitHub"
              className="inline-flex items-center justify-center h-9 w-9 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              <Github className="h-4 w-4" />
              <span className="sr-only">GitHub</span>
            </a>

            <Button size="sm" asChild>
              <a href={LINKS.APP}>
                <Zap className="h-3 w-3 mr-2" />
                Try Now
              </a>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  )
}
