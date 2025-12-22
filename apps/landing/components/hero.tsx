import { Button } from "@supadmin/ui/button"
import { Github, Zap } from "lucide-react"
import { BRANDING, LINKS } from "@supadmin/lib"

interface HeroProps {
  onConnectClick?: () => void
}

export function Hero({ onConnectClick }: HeroProps) {
  return (
    <section className="relative overflow-hidden py-24 md:py-32 lg:py-48">
      {/* Background Effects */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-background">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-brand-500/5 opacity-30 blur-[120px] rounded-full mix-blend-screen"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent)]"></div>
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="flex flex-col items-center text-center space-y-10 max-w-5xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center rounded-full border border-brand-500/20 bg-brand-500/5 backdrop-blur-md px-4 py-1.5 text-sm font-medium text-brand-600 dark:text-brand-400 shadow-[0_0_15px_rgba(0,0,0,0.05)] transition-all hover:bg-brand-500/10 cursor-default">
            <span className="flex h-2 w-2 rounded-full bg-brand-500 mr-2 animate-pulse"></span>
            Open Source • Privacy-First • AI-Powered
          </div>

          {/* Heading */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.1] pb-2">
            <span className="bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
              {BRANDING.TAGLINE.split(' for ')[0]}
            </span>
            <br className="hidden md:block" />
            <span className="text-4xl md:text-6xl lg:text-7xl font-bold text-muted-foreground mt-2 block">
              for <span className="text-brand-500">{BRANDING.TAGLINE.split(' for ')[1]}</span>
            </span>
          </h1>

          {/* Description */}
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl leading-relaxed font-light">
            Talk to your Supabase database in plain English. 
            <span className="block mt-2">
              Get instant analytics with AI-generated SQL queries and beautiful visualizations. <span className="font-semibold text-foreground border-b border-brand-500/30 pb-0.5">Your data never leaves your browser.</span>
            </span>
          </p>

          {/* Feature Pills - Redesigned */}
          <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6 text-sm font-medium">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/50 border border-border/50 backdrop-blur-sm shadow-sm hover:border-brand-500/30 transition-colors">
              <span className="text-lg">🤖</span>
              <span>No SQL Required</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/50 border border-border/50 backdrop-blur-sm shadow-sm hover:border-brand-500/30 transition-colors">
              <span className="text-lg">🔒</span>
              <span>Zero-Knowledge Security</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/50 border border-border/50 backdrop-blur-sm shadow-sm hover:border-brand-500/30 transition-colors">
              <span className="text-lg">⚡</span>
              <span>Cloud & Self-Hosted</span>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 w-full justify-center pt-8">
            {onConnectClick ? (
              <Button
                size="lg"
                className="text-lg px-10 h-14 rounded-full shadow-lg hover:shadow-xl hover:bg-brand-600 transition-all hover:scale-105 bg-brand-500 text-white border-0 shadow-brand-500/20"
                onClick={onConnectClick}
              >
                <Zap className="mr-2 h-5 w-5 fill-current" />
                Start Analyzing
              </Button>
            ) : (
              <Button
                size="lg"
                className="text-lg px-10 h-14 rounded-full shadow-lg hover:shadow-xl hover:bg-brand-600 transition-all hover:scale-105 bg-brand-500 text-white border-0 shadow-brand-500/20"
                asChild
              >
                <a href={LINKS.APP}>
                  <Zap className="mr-2 h-5 w-5 fill-current" />
                  Try SupAdmin Free
                </a>
              </Button>
            )}

            <Button
              size="lg"
              variant="outline"
              className="text-lg px-10 h-14 rounded-full hover:bg-white/5 backdrop-blur-sm border-white/10 hover:border-white/20 transition-all hover:scale-105 shadow-sm"
              asChild
            >
              <a
                href={LINKS.GITHUB}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github className="mr-2 h-5 w-5" />
                View on GitHub
              </a>
            </Button>
          </div>
        </div>

        {/* Dashboard Preview - 3D Tilt Effect */}
        <div className="mt-24 md:mt-40 relative perspective-1000 group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-green-500/30 via-emerald-500/30 to-teal-500/30 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative rounded-xl border border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl overflow-hidden aspect-video w-full max-w-7xl mx-auto ring-1 ring-white/10 transform transition-transform duration-500 hover:scale-[1.01]">
            {/* Window Controls */}
            <div className="absolute top-0 left-0 right-0 h-12 bg-black/40 border-b border-white/5 flex items-center px-6 gap-2 backdrop-blur-md z-20">
              <div className="h-3 w-3 rounded-full bg-[#FF5F56]"></div>
              <div className="h-3 w-3 rounded-full bg-[#FFBD2E]"></div>
              <div className="h-3 w-3 rounded-full bg-[#27C93F]"></div>
              <div className="ml-4 h-6 w-96 bg-white/5 rounded-md hidden md:block"></div>
            </div>
            
            {/* Content Placeholder - Improved */}
            <div className="absolute inset-0 top-12 flex items-center justify-center bg-gradient-to-br from-background/50 to-background">
              <div className="grid grid-cols-12 gap-6 p-8 w-full h-full opacity-60 hover:opacity-100 transition-opacity duration-500">
                {/* Mock Sidebar */}
                <div className="col-span-2 border-r border-white/10 hidden lg:block space-y-4 pr-4">
                  <div className="h-8 w-3/4 bg-white/10 rounded animate-pulse"></div>
                  <div className="h-4 w-1/2 bg-white/5 rounded animate-pulse"></div>
                  <div className="h-4 w-2/3 bg-white/5 rounded animate-pulse"></div>
                  <div className="h-4 w-1/2 bg-white/5 rounded animate-pulse"></div>
                </div>
                {/* Mock Main Area */}
                <div className="col-span-12 lg:col-span-10 space-y-6">
                   <div className="flex gap-4">
                      <div className="h-32 w-1/3 bg-white/5 rounded-xl border border-white/5 p-4 space-y-2">
                        <div className="h-4 w-1/2 bg-white/10 rounded"></div>
                        <div className="h-12 w-3/4 bg-green-500/20 rounded"></div>
                      </div>
                      <div className="h-32 w-1/3 bg-white/5 rounded-xl border border-white/5 p-4 space-y-2">
                        <div className="h-4 w-1/2 bg-white/10 rounded"></div>
                        <div className="h-12 w-3/4 bg-emerald-500/20 rounded"></div>
                      </div>
                      <div className="h-32 w-1/3 bg-white/5 rounded-xl border border-white/5 p-4 space-y-2">
                        <div className="h-4 w-1/2 bg-white/10 rounded"></div>
                        <div className="h-12 w-3/4 bg-teal-500/20 rounded"></div>
                      </div>
                   </div>
                   <div className="h-64 bg-white/5 rounded-xl border border-white/5 relative overflow-hidden">
                      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-green-500/10 to-transparent"></div>
                      <div className="absolute bottom-0 left-0 right-0 h-32 flex items-end justify-around px-8 pb-4 gap-2">
                        {[40, 60, 45, 70, 50, 80, 65, 85, 75, 90, 60, 70].map((h, i) => (
                          <div key={i} style={{height: `${h}%`}} className="w-full bg-green-500/40 rounded-t-sm hover:bg-green-500/60 transition-colors"></div>
                        ))}
                      </div>
                   </div>
                </div>
              </div>

              {/* Center Text Overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
                 <div className="text-center p-8 space-y-6 bg-black/60 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl transform hover:scale-105 transition-transform duration-300">
                    <div className="inline-flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/20 shadow-lg shadow-green-500/20">
                      <span className="text-5xl drop-shadow-lg">📊</span>
                    </div>
                    <div>
                      <p className="text-2xl font-bold tracking-tight">Analytics Dashboard Preview</p>
                      <p className="text-sm text-muted-foreground mt-2 font-medium">
                        AI Queries • Data Visualization • Panel Management
                      </p>
                    </div>
                  </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
