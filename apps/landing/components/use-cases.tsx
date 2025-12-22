import { Card, CardContent, CardHeader, CardTitle } from "@supadmin/ui/card"
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  MessageSquare,
  Activity,
  Zap,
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
    <section className="py-24 md:py-32 relative overflow-hidden bg-background">
      {/* Background Pattern */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-green-500/5 rounded-full blur-[120px] mix-blend-screen animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[120px] mix-blend-screen animate-pulse delay-1000"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] opacity-20"></div>
      </div>

      <div className="container mx-auto px-4 md:px-6 relative">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary mb-6 shadow-sm">
            <BarChart3 className="h-4 w-4 mr-2" />
            Ask Anything
          </div>

          <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-8">
            From Question to Answer{" "}
            <span className="text-green-600 dark:text-green-500">
              in Seconds
            </span>
          </h2>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Type your question naturally. SupAdmin's AI writes the SQL, executes it, and creates the perfect visualization—automatically.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {useCases.map((useCase, index) => (
            <Card
              key={index}
              className="group relative flex flex-col overflow-hidden rounded-[2rem] border-border/50 bg-background/50 p-8 shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-primary/20"
            >
              <div className="relative z-10 flex flex-col h-full">
                {/* Header */}
                <div className="mb-6 flex items-start justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${useCase.bgColor} transition-transform duration-300 group-hover:scale-110`}
                  >
                    <useCase.icon className={`h-7 w-7 ${useCase.color}`} />
                  </div>
                  <div className="flex h-3 w-3 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                  </div>
                </div>
                
                <h3 className="mb-4 text-xl font-bold tracking-tight text-foreground">
                  {useCase.title}
                </h3>
                
                {/* Question Box */}
                <div className="mb-6 flex-grow">
                  <div className="relative rounded-2xl bg-muted/50 p-5 text-sm font-medium leading-relaxed text-foreground shadow-sm border border-border/50">
                    "{useCase.description.replace(/"/g, '')}"
                  </div>
                </div>

                {/* Result Preview */}
                <div className="flex items-center gap-3 pt-4 border-t border-border/50 text-sm font-medium text-muted-foreground">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                    <Zap className="h-4 w-4" />
                  </div>
                  <span>{useCase.result}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Feature highlight */}
        <div className="mt-24 max-w-5xl mx-auto">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-green-500/5 via-emerald-500/5 to-teal-500/5 p-10 shadow-2xl backdrop-blur-3xl group">
             <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_at_center,black,transparent)]"></div>
            
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
              <div className="flex-shrink-0">
                <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-green-600 to-emerald-600 shadow-xl shadow-green-500/30 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                  <span className="text-5xl drop-shadow-lg">💾</span>
                </div>
              </div>
              <div className="flex-1 text-center md:text-left space-y-4">
                <h3 className="text-3xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                  Every Query Becomes a Reusable Panel
                </h3>
                <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl font-medium">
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
