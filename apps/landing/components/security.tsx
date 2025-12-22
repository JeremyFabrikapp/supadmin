import { Lock, Server, ShieldCheck } from "lucide-react"

export function Security() {
  return (
    <section className="py-24 md:py-32 relative overflow-hidden bg-background">
      {/* Background Pattern */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-brand/5 rounded-full blur-[120px] mix-blend-screen"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] opacity-20"></div>
      </div>

      <div className="container mx-auto px-4 md:px-6 relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          <div className="space-y-10">
            <div>
              <div className="inline-flex items-center rounded-full border border-brand/20 bg-brand/5 backdrop-blur-md px-4 py-1.5 text-sm font-medium text-brand-600 dark:text-brand-400 mb-6 shadow-sm">
                <ShieldCheck className="h-4 w-4 mr-2" />
                Zero-Knowledge Architecture
              </div>
              <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-6">
                Your Credentials Stay{" "}
                <span className="bg-gradient-to-r from-brand to-brand-500 bg-clip-text text-transparent">
                  In Your Browser
                </span>
              </h2>
              <p className="text-xl text-muted-foreground leading-relaxed">
                We built SupAdmin with a zero-knowledge architecture. Your API keys and database credentials
                are <span className="font-semibold text-foreground border-b border-brand/30">stored only in your browser</span> and
                <span className="font-semibold text-foreground border-b border-brand/30"> never sent to our servers</span>.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex gap-6 group">
                <div className="mt-1 h-12 w-12 rounded-2xl bg-brand/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <Lock className="h-6 w-6 text-brand-600 dark:text-brand-400" />
                </div>
                <div>
                  <h3 className="font-bold text-xl mb-2">Browser Storage Only</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Your credentials live in localStorage. Not on our servers, not in a cloud database—just your browser.
                  </p>
                </div>
              </div>

              <div className="flex gap-6 group">
                <div className="mt-1 h-12 w-12 rounded-2xl bg-brand/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <Server className="h-6 w-6 text-brand-600 dark:text-brand-400" />
                </div>
                <div>
                  <h3 className="font-bold text-xl mb-2">Direct to Supabase</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    SupAdmin connects directly from your browser to your Supabase API. No proxy, no middleware, no third party.
                  </p>
                </div>
              </div>

              <div className="flex gap-6 group">
                <div className="mt-1 h-12 w-12 rounded-2xl bg-brand/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <ShieldCheck className="h-6 w-6 text-brand-600 dark:text-brand-400" />
                </div>
                <div>
                  <h3 className="font-bold text-xl mb-2">Fully Open Source</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Read the code, audit the security, deploy it yourself. Complete transparency, zero trust required.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Conceptual Diagram - Redesigned */}
          <div className="relative mx-auto w-full max-w-lg lg:max-w-full perspective-1000">
            <div className="absolute -inset-1 bg-gradient-to-r from-brand to-brand-500 rounded-3xl blur-2xl opacity-20 animate-pulse"></div>
            <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-10 shadow-2xl relative z-10 transform rotate-y-12 transition-transform duration-500 hover:rotate-y-0">
              <div className="flex flex-col gap-12 relative">
                
                {/* Connection Beam */}
                <div className="absolute left-[2.8rem] top-20 bottom-20 w-1 bg-white/5 rounded-full overflow-hidden">
                   <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-transparent via-brand to-transparent animate-beam"></div>
                </div>

                {/* Browser Node */}
                <div className="relative pl-16">
                  <div className="absolute left-0 top-0 h-24 w-24 rounded-2xl bg-gradient-to-br from-brand/20 to-brand-500/20 border border-white/10 flex items-center justify-center shadow-[0_0_30px_rgba(34,197,94,0.2)]">
                    <span className="text-4xl">💻</span>
                    <div className="absolute -bottom-2 -right-2 bg-brand text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-lg">
                      <Lock className="h-2 w-2" /> SECURE
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-brand-400 mb-1 tracking-wider uppercase">Your Browser</div>
                    <h4 className="text-xl font-bold mb-2">Client-Side App</h4>
                    <div className="bg-white/5 rounded-lg p-3 text-sm font-mono border border-white/5">
                      <div className="flex items-center gap-2 text-brand-400 mb-1">
                        <Lock className="h-3 w-3" />
                        <span>SUPABASE_URL</span>
                      </div>
                      <div className="flex items-center gap-2 text-brand-400">
                        <Lock className="h-3 w-3" />
                        <span>SUPABASE_KEY</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Supabase Node */}
                <div className="relative pl-16">
                   <div className="absolute left-0 top-0 h-24 w-24 rounded-2xl bg-gradient-to-br from-brand/20 to-brand-500/20 border border-white/10 flex items-center justify-center shadow-[0_0_30px_rgba(34,197,94,0.2)]">
                    <span className="text-4xl">⚡</span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-brand mb-1 tracking-wider uppercase">Direct Connection</div>
                    <h4 className="text-xl font-bold mb-2">Supabase API</h4>
                    <div className="bg-white/5 rounded-lg p-3 text-sm font-mono border border-white/5 text-muted-foreground">
                       HTTPS / WebSocket
                    </div>
                  </div>
                </div>
              </div>

              {/* Agentik Server (Disconnected) - Improved */}
              <div className="absolute top-8 right-8 w-32 p-4 rounded-xl border border-dashed border-red-500/30 bg-red-500/5 backdrop-blur-sm flex flex-col items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-red-500/20 flex items-center justify-center">
                  <Server className="h-4 w-4 text-red-500" />
                </div>
                <div className="text-[10px] font-bold text-red-400 tracking-wider uppercase">Our Servers</div>
                <div className="w-full h-px bg-red-500/20"></div>
                <div className="text-xs font-mono text-red-300 flex items-center gap-1">
                   <span className="h-1.5 w-1.5 rounded-full bg-red-500"></span> No Access
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
