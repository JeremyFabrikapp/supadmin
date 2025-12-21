import { Button } from "@supadmin/ui/button"
import { Github, Zap } from "lucide-react"
import { BRANDING, LINKS } from "@supadmin/lib"

interface HeroProps {
  onConnectClick?: () => void
}

export function Hero({ onConnectClick }: HeroProps) {
  return (
    <section className="relative overflow-hidden py-20 md:py-32 lg:py-40">
      {/* Background Effects */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]">
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary/20 opacity-20 blur-[100px]"></div>
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="flex flex-col items-center text-center space-y-8 max-w-5xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center rounded-full border bg-background/50 backdrop-blur-sm px-3 py-1 text-sm font-medium text-muted-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground">
            <span className="flex h-2 w-2 rounded-full bg-green-500 mr-2 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]"></span>
            Open Source • Privacy-First • AI-Powered
          </div>

          {/* Heading */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70 pb-2">
            {BRANDING.TAGLINE.split(' for ')[0]} <br className="hidden md:block" />
            for <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{BRANDING.TAGLINE.split(' for ')[1]}</span>
          </h1>

          {/* Description */}
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl leading-relaxed">
            Talk to your Supabase database in plain English. Get instant analytics with AI-generated SQL queries and beautiful visualizations. <span className="font-semibold text-foreground">Your data never leaves your browser.</span>
          </p>

          {/* Feature Pills */}
          <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8 text-sm font-medium text-muted-foreground">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50">
              <span className="text-lg">🤖</span>
              <span>No SQL Required</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50">
              <span className="text-lg">🔒</span>
              <span>Zero-Knowledge Security</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50">
              <span className="text-lg">⚡</span>
              <span>Cloud & Self-Hosted</span>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 w-full justify-center pt-4">
            {onConnectClick ? (
              <Button
                size="lg"
                className="text-base px-8 h-12 rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:scale-105"
                onClick={onConnectClick}
              >
                <Zap className="mr-2 h-4 w-4" />
                Start Analyzing
              </Button>
            ) : (
              <Button
                size="lg"
                className="text-base px-8 h-12 rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all hover:scale-105"
                asChild
              >
                <a href={LINKS.APP}>
                  <Zap className="mr-2 h-4 w-4" />
                  Try SupAdmin Free
                </a>
              </Button>
            )}

            <Button
              size="lg"
              variant="outline"
              className="text-base px-8 h-12 rounded-full hover:bg-accent hover:text-accent-foreground transition-all hover:scale-105"
              asChild
            >
              <a
                href={LINKS.GITHUB}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github className="mr-2 h-4 w-4" />
                View on GitHub
              </a>
            </Button>
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className="mt-20 md:mt-32 relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur opacity-20"></div>
          <div className="relative rounded-xl border bg-background/80 backdrop-blur-xl shadow-2xl overflow-hidden aspect-video w-full max-w-6xl mx-auto ring-1 ring-white/10">
            {/* Window Controls */}
            <div className="absolute top-0 left-0 right-0 h-10 bg-muted/50 border-b flex items-center px-4 gap-2">
              <div className="h-3 w-3 rounded-full bg-red-500/80"></div>
              <div className="h-3 w-3 rounded-full bg-yellow-500/80"></div>
              <div className="h-3 w-3 rounded-full bg-green-500/80"></div>
            </div>
            
            {/* Content Placeholder */}
            <div className="absolute inset-0 top-10 flex items-center justify-center bg-muted/5">
              <div className="text-center p-8 space-y-4">
                <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-white/10 shadow-xl">
                  <span className="text-4xl">📊</span>
                </div>
                <div>
                  <p className="text-xl font-semibold">Analytics Dashboard Preview</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    AI Queries • Data Visualization • Panel Management
                  </p>
                </div>
              </div>
            </div>
            
            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 pointer-events-none"></div>
          </div>
        </div>
      </div>
    </section>
  )
}
