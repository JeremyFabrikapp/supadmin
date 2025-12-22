import { Card, CardContent, CardHeader, CardTitle } from "@supadmin/ui/card"
import { Database, Shield, Terminal, Zap } from "lucide-react"

const features = [
  {
    title: "AI-Generated SQL Queries",
    description:
      "Ask questions in plain English and get instant SQL queries. No SQL knowledge required for analytics.",
    icon: Zap,
  },
  {
    title: "Interactive Data Visualizations",
    description:
      "Create charts, graphs, and dashboards from your data. Save and share insights with your team.",
    icon: Database,
  },
  {
    title: "Persistent Query Management",
    description:
      "Save queries, panels, and dashboards. Works in both cloud and self-hosted Supabase instances.",
    icon: Terminal,
  },
  {
    title: "Zero-Knowledge Security",
    description:
      "Your API keys never leave your browser. Direct connection to Supabase with full RLS support.",
    icon: Shield,
  },
]

export function Features() {
  return (
    <section className="py-16 md:py-24 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            Built for Speed & Utility
          </h2>
          <p className="text-lg text-muted-foreground">
            Everything you need to manage your Supabase project, right in your
            browser.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="border-border/50 bg-background/50 backdrop-blur transition-all hover:border-primary/50 hover:shadow-md"
            >
              <CardHeader className="pb-2">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
