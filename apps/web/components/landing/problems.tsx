import { Card, CardContent, CardHeader, CardTitle } from "@supadmin/ui/card"
import { AlertCircle, Ban, Code, FileQuestion, HelpCircle } from "lucide-react"

const problems = [
  {
    title: "No Analytics Dashboard in Supabase Studio",
    description:
      "Supabase Studio lacks built-in analytics capabilities. You need to write complex SQL queries just to understand your data.",
    icon: AlertCircle,
    color: "text-red-500",
    bgColor: "bg-red-50 dark:bg-red-900/10",
  },
  {
    title: "SQL Knowledge Required",
    description:
      "Want to know your user growth? Payment trends? You need to be a SQL expert or hire one.",
    icon: Code,
    color: "text-orange-500",
    bgColor: "bg-orange-50 dark:bg-orange-900/10",
  },
  {
    title: "No Query Persistence",
    description:
      "Self-hosted Supabase doesn't save your queries. Every analysis starts from scratch.",
    icon: Ban,
    color: "text-yellow-500",
    bgColor: "bg-yellow-50 dark:bg-yellow-900/10",
  },
  {
    title: "Complex Custom Queries",
    description:
      "The Supabase client doesn't support custom SQL queries easily. You're stuck with limited options.",
    icon: FileQuestion,
    color: "text-blue-500",
    bgColor: "bg-blue-50 dark:bg-blue-900/10",
  },
  {
    title: "No Simple Interface",
    description:
      "Existing solutions are either too complex, too expensive, or don't work with self-hosted instances.",
    icon: HelpCircle,
    color: "text-purple-500",
    bgColor: "bg-purple-50 dark:bg-purple-900/10",
  },
]

export function Problems() {
  return (
    <section className="py-16 md:py-24 relative overflow-hidden">
      {/* Background pattern */}
      <div
        className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      ></div>

      <div className="container mx-auto px-4 md:px-6 relative">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center rounded-full border px-4 py-1.5 text-sm font-medium bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 mb-6">
            <AlertCircle className="h-4 w-4 mr-2" />
            Common Supabase Pain Points
          </div>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            The Problems We Solve
          </h2>
          <p className="text-lg text-muted-foreground">
            Real issues developers face daily, discovered from Reddit
            communities and user feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {problems.map((problem, index) => (
            <Card
              key={index}
              className="border-border/50 bg-background/50 backdrop-blur transition-all hover:shadow-lg hover:scale-[1.02]"
            >
              <CardHeader className="pb-3">
                <div
                  className={`h-12 w-12 rounded-lg ${problem.bgColor} flex items-center justify-center mb-4`}
                >
                  <problem.icon className={`h-6 w-6 ${problem.color}`} />
                </div>
                <CardTitle className="text-lg">{problem.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {problem.description}
                </p>
              </CardContent>
            </Card>
          ))}

          {/* Solution Card - Highlighted */}
          <Card className="border-2 border-primary bg-gradient-to-br from-primary/5 to-primary/10 backdrop-blur transition-all hover:shadow-xl hover:scale-[1.02] md:col-span-2 lg:col-span-3">
            <CardHeader className="pb-3">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl">✨</span>
                </div>
                <div className="flex-1">
                  <CardTitle className="text-xl mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Our Solution: AI-Powered Analytics Dashboard
                  </CardTitle>
                  <p className="text-muted-foreground">
                    Ask your database anything in plain English. Get instant SQL
                    queries, beautiful visualizations, and save everything for
                    later. Works with cloud and self-hosted Supabase. No SQL
                    knowledge required.
                  </p>
                </div>
              </div>
            </CardHeader>
          </Card>
        </div>
      </div>
    </section>
  )
}
