import { Lock, Server, ShieldCheck } from "lucide-react"

export function Security() {
  return (
    <section className="py-20 md:py-32 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>

      <div className="container mx-auto px-4 md:px-6 relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
                Your Credentials Stay{" "}
                <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                  In Your Browser
                </span>
              </h2>
              <p className="text-xl text-muted-foreground leading-relaxed">
                We built SupAdmin with a zero-knowledge architecture. Your API keys and database credentials
                are <span className="font-semibold text-foreground">stored only in your browser</span> and
                <span className="font-semibold text-foreground"> never sent to our servers</span>.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex gap-4 group">
                <div className="mt-1 bg-green-100 dark:bg-green-900/20 p-2 rounded-xl h-fit group-hover:scale-110 transition-transform">
                  <Lock className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Browser Storage Only</h3>
                  <p className="text-muted-foreground">
                    Your credentials live in localStorage. Not on our servers, not in a cloud database—just your browser.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 group">
                <div className="mt-1 bg-blue-100 dark:bg-blue-900/20 p-2 rounded-xl h-fit group-hover:scale-110 transition-transform">
                  <Server className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Direct to Supabase</h3>
                  <p className="text-muted-foreground">
                    SupAdmin connects directly from your browser to your Supabase API. No proxy, no middleware, no third party.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 group">
                <div className="mt-1 bg-purple-100 dark:bg-purple-900/20 p-2 rounded-xl h-fit group-hover:scale-110 transition-transform">
                  <ShieldCheck className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Fully Open Source</h3>
                  <p className="text-muted-foreground">
                    Read the code, audit the security, deploy it yourself. Complete transparency, zero trust required.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Conceptual Diagram */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-full">
            <div className="absolute -inset-1 bg-gradient-to-r from-green-500 to-blue-600 rounded-2xl blur opacity-20"></div>
            <div className="bg-background/80 backdrop-blur-xl border rounded-xl p-8 shadow-2xl relative z-10">
              <div className="flex flex-col gap-8">
                {/* Browser Node */}
                <div className="border-2 border-primary/20 bg-background/50 p-4 rounded-xl relative">
                  <div className="absolute -top-3 left-4 bg-background px-2 text-xs font-semibold text-primary border rounded-full">
                    YOUR BROWSER
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-muted rounded-full flex items-center justify-center">
                      <span className="text-2xl">💻</span>
                    </div>
                    <div className="text-sm font-mono">
                      <div className="text-green-500 font-bold flex items-center gap-2">
                        API KEYS <Lock className="h-3 w-3" />
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Stored locally
                      </div>
                    </div>
                  </div>
                </div>

                {/* Connection Line */}
                <div className="flex justify-center items-center h-16 relative">
                  <div className="absolute left-1/2 -translate-x-1/2 h-full w-0.5 bg-gradient-to-b from-primary/20 to-primary/20"></div>
                  <div className="bg-background px-3 py-1 text-xs border rounded-full text-muted-foreground z-10 font-mono shadow-sm">
                    HTTPS (Direct)
                  </div>
                  {/* Arrow head */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-primary/20"></div>
                </div>

                {/* Supabase Node */}
                <div className="border-2 border-green-500/20 bg-background/50 p-4 rounded-xl relative">
                  <div className="absolute -top-3 left-4 bg-background px-2 text-xs font-semibold text-green-600 border rounded-full">
                    SUPABASE API
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                      <span className="text-2xl">⚡</span>
                    </div>
                    <div className="text-sm font-mono">
                      <div className="font-bold">Data & Auth</div>
                      <div className="text-xs text-muted-foreground">
                        PostgreSQL
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Agentik Server (Disconnected) */}
              <div className="absolute top-1/2 -right-4 lg:-right-12 -translate-y-1/2 border-2 border-dashed border-red-200 dark:border-red-900/30 p-4 rounded-xl opacity-60 bg-background/50 backdrop-blur-sm">
                <div className="text-xs font-semibold text-red-400 mb-2">
                  OUR SERVERS
                </div>
                <div className="text-xs text-muted-foreground text-center font-mono">
                  No Access 🚫
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
