import { Panel } from "@supadmin/types/panel"

/**
 * Demo panels that use views instead of complex queries
 * These panels demonstrate the simplified architecture
 */
export const DEMO_PANELS_V2: Panel[] = [
  {
    id: "demo-user-overview",
    title: "User Overview",
    description: "Key user metrics at a glance",
    sourceType: "view",
    sourceName: "user_stats_overview",
    type: "metric",
    config: {
      yAxisKey: "active_users",
      color: "#3b82f6",
    },
    createdAt: Date.now(),
  },
  {
    id: "demo-registration-trend",
    title: "Registration Trend",
    description: "New user registrations over time",
    sourceType: "view",
    sourceName: "daily_user_registrations",
    type: "line",
    config: {
      xAxisKey: "registration_date",
      yAxisKey: "new_users",
      showLegend: true,
      showGrid: true,
      color: "#10b981",
    },
    createdAt: Date.now(),
  },
  {
    id: "demo-revenue-by-plan",
    title: "Revenue by Plan",
    description: "Revenue distribution across subscription plans",
    sourceType: "view",
    sourceName: "revenue_by_subscription_plan",
    type: "pie",
    config: {
      nameKey: "plan_name",
      yAxisKey: "total_revenue",
      showLegend: true,
    },
    createdAt: Date.now(),
  },
  {
    id: "demo-payment-status",
    title: "Payment Status Distribution",
    description: "Breakdown of payment statuses",
    sourceType: "view",
    sourceName: "payment_status_summary",
    type: "bar",
    config: {
      xAxisKey: "status",
      yAxisKey: "count",
      showLegend: true,
      showGrid: true,
      color: "#8b5cf6",
    },
    createdAt: Date.now(),
  },
  {
    id: "demo-monthly-growth",
    title: "Monthly Growth Metrics",
    description: "Month-over-month growth indicators",
    sourceType: "view",
    sourceName: "monthly_growth_metrics",
    type: "area",
    config: {
      xAxisKey: "month",
      yAxisKey: "total_users",
      showLegend: true,
      showGrid: true,
      color: "#f59e0b",
    },
    createdAt: Date.now(),
  },
  {
    id: "demo-active-subscriptions",
    title: "Active Subscriptions",
    description: "Currently active subscription details",
    sourceType: "view",
    sourceName: "active_subscriptions_detail",
    type: "table",
    config: {
      showLegend: false,
      showGrid: true,
    },
    createdAt: Date.now(),
  },
  {
    id: "demo-realtime-activity",
    title: "Real-time Activity",
    description: "Latest user activities",
    sourceType: "view",
    sourceName: "dashboard_realtime_metrics",
    type: "table",
    config: {
      showLegend: false,
      showGrid: true,
    },
    createdAt: Date.now(),
  },
  {
    id: "demo-user-engagement",
    title: "User Engagement Score",
    description: "Average user engagement metrics",
    sourceType: "view",
    sourceName: "user_engagement_scores",
    type: "metric",
    config: {
      yAxisKey: "avg_engagement_score",
      color: "#06b6d4",
    },
    createdAt: Date.now(),
  },
]

/**
 * Get the views required by demo panels
 */
export function getRequiredViews(): string[] {
  const viewNames = new Set<string>()

  DEMO_PANELS_V2.forEach(panel => {
    if (panel.sourceType === "view") {
      viewNames.add(panel.sourceName)
    }
  })

  return Array.from(viewNames)
}

/**
 * Check which required views are missing
 */
export function getMissingViews(existingViews: string[]): string[] {
  const required = getRequiredViews()
  const existing = new Set(existingViews)

  return required.filter(view => !existing.has(view))
}
