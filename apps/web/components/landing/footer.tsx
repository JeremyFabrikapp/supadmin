import Link from "next/link"
import { Github, Twitter } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t py-12 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col items-center md:items-start gap-2">
            <div className="font-bold text-lg">
              Agentik{" "}
              <span className="font-mono text-muted-foreground">
                DB Dashboard
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Built by Agentik Studio. Released under MIT License.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <Link
              href="https://github.com/agentik-studio/agentik"
              target="_blank"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <span className="sr-only">GitHub</span>
              <Github className="h-5 w-5" />
            </Link>
            <Link
              href="https://twitter.com/agentik_studio"
              target="_blank"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <span className="sr-only">Twitter</span>
              <Twitter className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
