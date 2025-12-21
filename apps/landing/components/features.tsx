import { Card, CardContent, CardHeader, CardTitle } from "@supadmin/ui/card"
import { Database, Shield, Terminal, Zap } from "lucide-react"

const features = [
  {
    title: "No SQL Required",
    description:
      "Simply ask 'How many users signed up last week?' and get instant answers. Our AI translates your questions into optimized SQL queries automatically.",
    icon: Zap,
  },
  {
    title: "Beautiful Visualizations",
    description:
      "Automatically generates charts, metrics, and tables from your data. Every query becomes a reusable panel you can save and share.",
    icon: Database,
  },
  {
    title: "Works Everywhere",
    description:
      "Cloud or self-hosted, local or remote. If you have a Supabase project, SupAdmin works with it. Saves queries locally or in your database.",
    icon: Terminal,
  },
  {
    title: "Privacy-First Architecture",
    description:
      "Your credentials stay in your browser. Zero-knowledge design means we never see your API keys or data. Direct connection to your Supabase instance.",
    icon: Shield,
  },
]

export function Features() {
  return (
    <section className="py-20 md:py-32 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>

      <div className="container mx-auto px-4 md:px-6 relative">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
            Powerful Analytics,{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Maximum Privacy
            </span>
          </h2>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Everything you need for Supabase analytics, without compromising on security or ease of use.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="group border-border/50 bg-background/50 backdrop-blur-sm transition-all hover:border-primary/20 hover:shadow-xl hover:-translate-y-1"
            >
              <CardHeader className="pb-2">
                <div className="h-12 w-12 rounded-xl bg-primary/5 flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
