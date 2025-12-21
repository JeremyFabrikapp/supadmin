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
    <section className="py-20 md:py-32 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>

      <div className="container mx-auto px-4 md:px-6 relative">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center rounded-full border bg-red-50 dark:bg-red-900/20 px-3 py-1 text-sm font-medium text-red-600 dark:text-red-400 mb-6">
            <AlertCircle className="h-4 w-4 mr-2" />
            Real Problems, Real Solutions
          </div>

          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
            Why Supabase Developers Need SupAdmin
          </h2>
          <p className="text-xl text-muted-foreground leading-relaxed">
            These pain points came straight from Reddit threads, GitHub issues, and developer conversations. Sound familiar?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {problems.map((problem, index) => (
            <Card
              key={index}
              className="group border-border/50 bg-background/50 backdrop-blur-sm transition-all hover:shadow-xl hover:-translate-y-1 hover:border-red-500/20"
            >
              <CardHeader className="pb-3">
                <div
                  className={`h-12 w-12 rounded-xl ${problem.bgColor} flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}
                >
                  <problem.icon className={`h-6 w-6 ${problem.color}`} />
                </div>
                <CardTitle className="text-lg font-semibold">{problem.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {problem.description}
                </p>
              </CardContent>
            </Card>
          ))}

          {/* Solution Card - Highlighted */}
          <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10 backdrop-blur-sm transition-all hover:shadow-xl hover:-translate-y-1 md:col-span-2 lg:col-span-3">
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row items-start gap-6 p-4">
                <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-3xl">✨</span>
                </div>
                <div className="flex-1 space-y-4">
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    SupAdmin: The Analytics Dashboard Supabase Forgot
                  </CardTitle>
                  <div className="space-y-2 text-muted-foreground text-lg">
                    <p>
                      <span className="font-semibold text-foreground">Just ask questions in English.</span> "Show me user growth this month" → instant charts.
                    </p>
                    <p>
                      <span className="font-semibold text-foreground">Your credentials never leave your browser.</span> Direct connection to your Supabase instance.
                    </p>
                    <p>
                      <span className="font-semibold text-foreground">Works everywhere.</span> Cloud, self-hosted, local development—if it's Supabase, SupAdmin works.
                    </p>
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
