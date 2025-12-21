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
    <section className="py-16 md:py-24 bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-black relative overflow-hidden">
      {/* Decorative gradient orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200 dark:bg-blue-900/20 rounded-full blur-3xl opacity-20"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-200 dark:bg-purple-900/20 rounded-full blur-3xl opacity-20"></div>

      <div className="container mx-auto px-4 md:px-6 relative">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center rounded-full border px-4 py-1.5 text-sm font-medium bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 text-blue-600 dark:text-blue-400 mb-6">
            <BarChart3 className="h-4 w-4 mr-2" />
            Real-World Applications
          </div>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            From Question to Insight <br />
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              in Seconds
            </span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Simply ask your question in plain English. Our AI generates the SQL,
            runs it, and visualizes the results - all automatically.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {useCases.map((useCase, index) => (
            <Card
              key={index}
              className="border-border/50 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm transition-all hover:shadow-xl hover:scale-[1.02] hover:border-primary/50"
            >
              <CardHeader className="pb-3">
                <div
                  className={`h-12 w-12 rounded-xl ${useCase.bgColor} flex items-center justify-center mb-4 transition-transform hover:scale-110`}
                >
                  <useCase.icon className={`h-6 w-6 ${useCase.color}`} />
                </div>
                <CardTitle className="text-lg">{useCase.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
                  <p className="text-sm italic text-muted-foreground">
                    {useCase.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-green-500">→</span>
                  <span className="font-medium text-foreground">
                    {useCase.result}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Feature highlight */}
        <div className="mt-16 max-w-4xl mx-auto">
          <Card className="border-2 border-primary/20 bg-gradient-to-br from-blue-50/50 to-purple-50/50 dark:from-blue-900/10 dark:to-purple-900/10 backdrop-blur-sm">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="flex-shrink-0">
                  <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                    <span className="text-3xl">💡</span>
                  </div>
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-xl font-bold mb-2">
                    Save Every Analysis for Later
                  </h3>
                  <p className="text-muted-foreground">
                    All your queries and visualizations are saved as panels.
                    Build custom dashboards, share insights with your team, and
                    track metrics over time. Perfect for both one-off analyses
                    and ongoing monitoring.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
