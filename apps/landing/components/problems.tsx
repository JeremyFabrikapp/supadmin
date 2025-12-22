import { Card, CardContent, CardHeader, CardTitle } from "@supadmin/ui/card"
import { AlertCircle, Ban, Code, FileQuestion, HelpCircle } from "lucide-react"

const problems = [
  {
    title: "Supabase Studio Has No Analytics",
    description:
      "Want to track user growth, revenue trends, or engagement? Supabase Studio gives you tables and raw data—no dashboards, no insights.",
    icon: AlertCircle,
    color: "text-red-500",
    bgColor: "bg-red-50 dark:bg-red-900/10",
  },
  {
    title: "SQL Required for Everything",
    description:
      "Every question requires writing SQL. How many active users? What's the churn rate? Simple questions, complex queries.",
    icon: Code,
    color: "text-orange-500",
    bgColor: "bg-orange-50 dark:bg-orange-900/10",
  },
  {
    title: "Self-Hosted = No Persistence",
    description:
      "Self-hosted Supabase doesn't save your queries. Write the same analysis over and over, or maintain a separate tool.",
    icon: Ban,
    color: "text-yellow-500",
    bgColor: "bg-yellow-50 dark:bg-yellow-900/10",
  },
  {
    title: "Sharing API Keys is Scary",
    description:
      "Need a teammate to run analytics? Traditional tools require sharing your database credentials through their servers.",
    icon: FileQuestion,
    color: "text-blue-500",
    bgColor: "bg-blue-50 dark:bg-blue-900/10",
  },
  {
    title: "Expensive or Overcomplicated",
    description:
      "Enterprise BI tools cost thousands and take weeks to setup. Simple dashboards shouldn't require a data team.",
    icon: HelpCircle,
    color: "text-purple-500",
    bgColor: "bg-purple-50 dark:bg-purple-900/10",
  },
]

export function Problems() {
  return (
    <section className="py-24 md:py-32 relative overflow-hidden bg-background">
      {/* Background Pattern */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-red-500/5 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-[100px]"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] opacity-20"></div>
      </div>

      <div className="container mx-auto px-4 md:px-6 relative">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center rounded-full border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10 px-4 py-1.5 text-sm font-medium text-red-600 dark:text-red-400 mb-6 shadow-sm">
            <AlertCircle className="h-4 w-4 mr-2" />
            Real Problems, Real Solutions
          </div>

          <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-8">
            Why Supabase Developers <br className="hidden md:block" />
            <span className="text-muted-foreground">Need SupAdmin</span>
          </h2>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            These pain points came straight from Reddit threads, GitHub issues, and developer conversations. Sound familiar?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {problems.map((problem, index) => (
            <Card
              key={index}
              className="group border-border/50 bg-background/50 backdrop-blur-md transition-all duration-300 hover:border-red-500/30 hover:shadow-xl hover:-translate-y-1 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-red-500/5 to-transparent rounded-bl-[100px] transition-opacity opacity-50 group-hover:opacity-100"></div>
              
              <CardHeader className="pb-4 relative z-10">
                <div
                  className={`h-14 w-14 rounded-2xl ${problem.bgColor} flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110 shadow-sm`}
                >
                  <problem.icon className={`h-7 w-7 ${problem.color}`} />
                </div>
                <CardTitle className="text-xl font-bold tracking-tight">{problem.title}</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <p className="text-muted-foreground text-lg leading-relaxed">
                  {problem.description}
                </p>
              </CardContent>
            </Card>
          ))}

          {/* Solution Card - Highlighted */}
          <Card className="relative overflow-hidden border-2 border-brand-500/20 bg-gradient-to-br from-brand-500/5 via-brand-500/10 to-transparent backdrop-blur-xl transition-all duration-300 hover:shadow-xl hover:shadow-brand-500/20 hover:-translate-y-1 md:col-span-2 lg:col-span-3 group">
            <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,hsl(var(--brand-default)/0.05)_50%,transparent_75%,transparent_100%)] bg-[length:250%_250%] animate-[shimmer_3s_infinite]"></div>
            
            <CardHeader className="pb-3 relative z-10">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8 p-6">
                <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-brand-500/30 group-hover:scale-105 transition-transform duration-300">
                  <span className="text-4xl text-white">✨</span>
                </div>
                <div className="flex-1 space-y-6 text-center md:text-left">
                  <CardTitle className="text-3xl font-black bg-gradient-to-r from-brand-600 to-brand-500 bg-clip-text text-transparent">
                    SupAdmin: The Analytics Dashboard Supabase Forgot
                  </CardTitle>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-muted-foreground text-lg">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 backdrop-blur-sm">
                      <p className="font-semibold text-foreground mb-2">Natural Language</p>
                      <p className="text-sm">"Show me user growth" → instant charts.</p>
                    </div>
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 backdrop-blur-sm">
                      <p className="font-semibold text-foreground mb-2">Secure by Design</p>
                      <p className="text-sm">Credentials never leave your browser.</p>
                    </div>
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 backdrop-blur-sm">
                      <p className="font-semibold text-foreground mb-2">Universal</p>
                      <p className="text-sm">Cloud, self-hosted, local.</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>
        </div>
      </div>
    </section>
  )
}
