import { Card, CardContent, CardHeader, CardTitle } from "@supadmin/ui/card"
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  MessageSquare,
  Activity,
} from "lucide-react"

const useCases = [
  {
    title: "Track User Growth",
    description: '"Show me new user signups per day for the last 30 days"',
    result: "Instant line chart with growth trends",
    icon: Users,
    color: "text-blue-500",
    bgColor: "bg-blue-50 dark:bg-blue-900/10",
  },
  {
    title: "Monitor Revenue",
    description: '"What\'s our total revenue by product this month?"',
    result: "Bar chart with revenue breakdown",
    icon: DollarSign,
    color: "text-green-500",
    bgColor: "bg-green-50 dark:bg-green-900/10",
  },
  {
    title: "Analyze Engagement",
    description: '"Which features are users engaging with most?"',
    result: "Pie chart of feature usage",
    icon: Activity,
    color: "text-purple-500",
    bgColor: "bg-purple-50 dark:bg-purple-900/10",
  },
  {
    title: "Customer Support Metrics",
    description: '"Average response time for support tickets"',
    result: "Metric card with trends",
    icon: MessageSquare,
    color: "text-orange-500",
    bgColor: "bg-orange-50 dark:bg-orange-900/10",
  },
  {
    title: "Product Analytics",
    description: '"Most popular products by region"',
    result: "Table with sortable columns",
    icon: BarChart3,
    color: "text-cyan-500",
    bgColor: "bg-cyan-50 dark:bg-cyan-900/10",
  },
  {
    title: "Performance Tracking",
    description: '"API response times over the last week"',
    result: "Time series visualization",
    icon: TrendingUp,
    color: "text-pink-500",
    bgColor: "bg-pink-50 dark:bg-pink-900/10",
  },
]

export function UseCases() {
  return (
    <section className="py-20 md:py-32 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
      
      {/* Decorative gradient orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] opacity-20"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] opacity-20"></div>

      <div className="container mx-auto px-4 md:px-6 relative">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center rounded-full border bg-background/50 backdrop-blur-sm px-3 py-1 text-sm font-medium text-muted-foreground shadow-sm mb-6">
            <BarChart3 className="h-4 w-4 mr-2 text-blue-500" />
            Ask Anything
          </div>

          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
            From Question to Answer{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              in Seconds
            </span>
          </h2>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Type your question naturally. SupAdmin's AI writes the SQL, executes it, and creates the perfect visualization—automatically.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {useCases.map((useCase, index) => (
            <div
              key={index}
              className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-white/20 bg-white/60 p-8 shadow-sm backdrop-blur-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 dark:bg-black/40 dark:border-white/10"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 dark:from-white/5"></div>
              
              <div className="relative z-10 flex flex-col h-full">
                <div className="mb-6 flex items-center justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${useCase.bgColor} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
                  >
                    <useCase.icon className={`h-7 w-7 ${useCase.color}`} />
                  </div>
                  <div className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                </div>
                
                <h3 className="mb-3 text-xl font-bold tracking-tight text-foreground">
                  {useCase.title}
                </h3>
                
                <div className="mb-6 flex-grow">
                  <div className="relative rounded-2xl bg-white/50 p-4 text-sm font-medium leading-relaxed text-muted-foreground shadow-sm ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10">
                    <span className="absolute -top-2 left-6 border-l-[8px] border-r-[8px] border-b-[8px] border-l-transparent border-r-transparent border-b-white/50 dark:border-b-white/5"></span>
                    {useCase.description}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2 text-sm font-semibold text-foreground/80">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <span className="text-xs">AI</span>
                  </div>
                  {useCase.result}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Feature highlight */}
        <div className="mt-24 max-w-5xl mx-auto">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/20 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 p-10 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:from-blue-500/10 dark:via-purple-500/10 dark:to-pink-500/10">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent)]"></div>
            
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
              <div className="flex-shrink-0">
                <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-blue-600 to-purple-600 shadow-xl shadow-purple-500/30 transition-transform hover:scale-105 hover:rotate-3">
                  <span className="text-5xl">💾</span>
                </div>
              </div>
              <div className="flex-1 text-center md:text-left space-y-4">
                <h3 className="text-3xl font-bold tracking-tight">
                  Every Query Becomes a Reusable Panel
                </h3>
                <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
                  SupAdmin automatically saves your queries as panels. Build custom dashboards,
                  monitor key metrics over time, and never write the same query twice. Store panels
                  locally or persist them in your database—your choice.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
