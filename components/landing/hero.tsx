import Link from "next/link"
import { Button } from "../ui/button"
import { Github, Zap } from "lucide-react"

interface HeroProps {
  onConnectClick?: () => void
}

export function Hero({ onConnectClick }: HeroProps) {
  return (
    <section className="relative overflow-hidden py-16 md:py-24 lg:py-32">
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
          <div className="inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium bg-secondary text-secondary-foreground">
            <span className="flex h-2 w-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
            AI-Powered Analytics
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400">
            The Missing Analytics Dashboard <br />
            for Supabase
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl">
            Ask your database anything, no SQL required. Get instant insights
            with AI-powered queries and beautiful visualizations. Works with
            cloud and self-hosted.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
            <Button
              size="lg"
              className="text-base px-8 h-12"
              onClick={onConnectClick}
            >
              <Zap className="mr-2 h-4 w-4" />
              Start Analyzing
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="text-base px-8 h-12"
              asChild
            >
              <a
                href="https://github.com/agentik-studio/agentik"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github className="mr-2 h-4 w-4" />
                View on GitHub
              </a>
            </Button>
          </div>
        </div>

        <div className="mt-16 md:mt-24 relative rounded-xl border bg-background/50 shadow-2xl overflow-hidden aspect-video w-full max-w-5xl mx-auto ring-1 ring-gray-900/10 dark:ring-white/10">
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10 bottom-0 h-24"></div>
          {/* Placeholder for the dashboard screenshot */}
          <div className="absolute inset-0 flex items-center justify-center bg-muted/20 text-muted-foreground">
            <div className="text-center p-8">
              <div className="text-6xl mb-4">🖥️</div>
              <p className="text-lg font-medium">Analytics Dashboard Preview</p>
              <p className="text-sm opacity-70">
                AI Queries • Data Visualization • Panel Management
              </p>
            </div>
          </div>

          <div className="absolute top-4 right-4 z-20">
            <div className="inline-flex items-center rounded-md border bg-background/80 backdrop-blur px-2 py-1 text-xs font-medium text-foreground shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
              Live Demo
            </div>
          </div>
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-background [background:radial-gradient(125%_125%_at_50%_10%,#fff_40%,#63e_100%)] dark:[background:radial-gradient(125%_125%_at_50%_10%,#000_40%,#63e_100%)] opacity-20"></div>
    </section>
  )
}
