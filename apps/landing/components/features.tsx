import { Card, CardContent, CardHeader, CardTitle } from "@supadmin/ui/card"
import { Database, Shield, Terminal, Zap, ArrowRight } from "lucide-react"

const features = [
  {
    title: "No SQL Required",
    description:
      "Simply ask 'How many users signed up last week?' and get instant answers. Our AI translates your questions into optimized SQL queries automatically.",
    icon: Zap,
    className: "lg:col-span-2",
  },
  {
    title: "Beautiful Visualizations",
    description:
      "Automatically generates charts, metrics, and tables from your data. Every query becomes a reusable panel you can save and share.",
    icon: Database,
    className: "lg:col-span-1",
  },
  {
    title: "Works Everywhere",
    description:
      "Cloud or self-hosted, local or remote. If you have a Supabase project, SupAdmin works with it. Saves queries locally or in your database.",
    icon: Terminal,
    className: "lg:col-span-1",
  },
  {
    title: "Privacy-First Architecture",
    description:
      "Your credentials stay in your browser. Zero-knowledge design means we never see your API keys or data. Direct connection to your Supabase instance.",
    icon: Shield,
    className: "lg:col-span-2",
  },
]

export function Features() {
  return (
    <section className="py-24 md:py-32 relative overflow-hidden bg-background">
      {/* Background Pattern */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,hsl(var(--brand-default)/0.1)_0%,transparent_70%)]"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] opacity-20"></div>
      </div>

      <div className="container mx-auto px-4 md:px-6 relative">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center rounded-full border border-brand/20 bg-brand/5 px-3 py-1 text-sm font-medium text-brand mb-6">
            <span className="flex h-2 w-2 rounded-full bg-brand mr-2 animate-pulse"></span>
            Features
          </div>
          <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-8">
            Powerful Analytics,{" "}
            <span className="text-brand-600 dark:text-brand-500">
              Maximum Privacy
            </span>
          </h2>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Everything you need for Supabase analytics, without compromising on security or ease of use.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {features.map((feature, index) => (
            <Card
              key={index}
              className={`group relative overflow-hidden border-border/50 bg-background/50 backdrop-blur-md transition-all duration-300 hover:border-primary/20 hover:shadow-xl hover:-translate-y-1 ${feature.className}`}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <CardHeader className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="h-7 w-7 text-primary" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                </div>
                <CardTitle className="text-2xl font-bold tracking-tight">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <p className="text-muted-foreground text-lg leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
