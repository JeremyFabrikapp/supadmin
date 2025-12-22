import { Lock, Server, ShieldCheck } from "lucide-react"

export function Security() {
  return (
    <section className="py-16 md:py-24 overflow-hidden relative">
      {/* Background pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      ></div>

      <div className="container mx-auto px-4 md:px-6 relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
                Zero-Knowledge Architecture
              </h2>
              <p className="text-lg text-muted-foreground">
                Your API keys never leave your device. We don't have a backend
                that stores your credentials.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="mt-1 bg-green-100 dark:bg-green-900/20 p-2 rounded-lg h-fit">
                  <Lock className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Local Storage Only</h3>
                  <p className="text-muted-foreground">
                    Credentials are stored in your browser's localStorage and
                    never transmitted to our servers.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="mt-1 bg-blue-100 dark:bg-blue-900/20 p-2 rounded-lg h-fit">
                  <Server className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Direct Connection</h3>
                  <p className="text-muted-foreground">
                    The dashboard connects directly to your Supabase instance
                    via REST/PostgREST APIs.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="mt-1 bg-purple-100 dark:bg-purple-900/20 p-2 rounded-lg h-fit">
                  <ShieldCheck className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Open Source</h3>
                  <p className="text-muted-foreground">
                    Verify the code yourself. No hidden proxies or analytics
                    tracking your data.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Conceptual Diagram */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-full">
            <div className="bg-card border rounded-xl p-8 shadow-lg relative z-10">
              <div className="flex flex-col gap-8">
                {/* Browser Node */}
                <div className="border-2 border-primary/20 bg-background p-4 rounded-lg relative">
                  <div className="absolute -top-3 left-4 bg-background px-2 text-xs font-semibold text-primary">
                    YOUR BROWSER
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                      <span className="text-xl">💻</span>
                    </div>
                    <div className="text-sm font-mono">
                      <div className="text-green-500 font-bold">
                        API KEYS 🔒
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Stored locally
                      </div>
                    </div>
                  </div>
                </div>

                {/* Connection Line */}
                <div className="flex justify-center items-center h-12 relative">
                  <div className="absolute left-1/2 -translate-x-1/2 h-full w-0.5 bg-gradient-to-b from-primary/20 to-primary/20"></div>
                  <div className="bg-background px-2 py-1 text-xs border rounded text-muted-foreground z-10 font-mono">
                    HTTPS (Direct)
                  </div>
                  {/* Arrow head */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-primary/20"></div>
                </div>

                {/* Supabase Node */}
                <div className="border-2 border-green-500/20 bg-background p-4 rounded-lg relative">
                  <div className="absolute -top-3 left-4 bg-background px-2 text-xs font-semibold text-green-600">
                    SUPABASE API
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                      <span className="text-xl">⚡</span>
                    </div>
                    <div className="text-sm font-mono">
                      <div>Data & Auth</div>
                      <div className="text-xs text-muted-foreground">
                        PostgreSQL
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Agentik Server (Disconnected) */}
              <div className="absolute top-1/2 -right-8 lg:-right-24 -translate-y-1/2 border-2 border-dashed border-red-200 dark:border-red-900/30 p-4 rounded-lg opacity-60">
                <div className="text-xs font-semibold text-red-400 mb-2">
                  AGENTIK SERVER
                </div>
                <div className="text-xs text-muted-foreground text-center">
                  No Data Access 🚫
                </div>
              </div>
            </div>

            {/* Glow effect behind diagram */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-primary/10 blur-3xl -z-10 rounded-full"></div>
          </div>
        </div>
      </div>
    </section>
  )
}
