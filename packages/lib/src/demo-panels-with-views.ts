import { Panel } from "@supadmin/types/panel"
import { ViewGenerator } from "./panels/view-generator"

/**
 * Demo panels that automatically create views for complex queries
 * Simpler approach than RPC functions - views are first-class in Supabase
 */

interface DemoPanelConfig {
  id: string
  title: string
  description: string
  query: string
  type: Panel["type"]
  vizConfig: Panel["config"]
}

/**
 * Convert a demo panel config to a proper Panel object
 * Automatically determines if it needs a view or can query directly
 */
function createDemoPanel(
  config: DemoPanelConfig
): Panel & { viewDefinition?: any } {
  const needsView = ViewGenerator.needsView(config.query)

  if (needsView) {
    // Generate view for complex query
    const generatedView = ViewGenerator.generateView(
      config.id,
      config.query,
      config.title
    )

    if (!generatedView) {
      throw new Error(`Failed to generate view for panel ${config.id}`)
    }

    return {
      id: config.id,
      title: config.title,
      description: config.description,
      sourceType: "view",
      sourceName: generatedView.viewName,
      type: config.type,
      config: config.vizConfig,
      createdAt: Date.now(),
      // Attach view definition for installation
      viewDefinition: {
        viewName: generatedView.viewName,
        query: generatedView.query,
        description: generatedView.description,
      },
    }
  }

  // Simple query - can query table directly
  // Extract table name from FROM clause
  const tableMatch = config.query.match(/FROM\s+(\w+)/i)
  const tableName = tableMatch?.[1] || "users"

  return {
    id: config.id,
    title: config.title,
    description: config.description,
    sourceType: "table",
    sourceName: tableName,
    query: config.query.includes("*")
      ? undefined
      : config.query.replace(/^SELECT\s+/i, "").replace(/\s+FROM.*/i, ""),
    type: config.type,
    config: config.vizConfig,
    createdAt: Date.now(),
  }
}

// Demo panel configurations
const demoPanelConfigs: DemoPanelConfig[] = [
  {
    id: "demo-active-users",
    title: "Active Users",
    description: "Total number of active users in the system",
    query: "SELECT COUNT(*) as count FROM users WHERE is_active = true",
    type: "metric",
    vizConfig: {
      yAxisKey: "count",
      color: "#3b82f6",
    },
  },

  // Panels using demo views for advanced analytics
  {
    id: "demo-user-stats-table",
    title: "User Statistics Overview",
    description: "Complete user overview with payment and subscription stats",
    query:
      "SELECT * FROM user_stats_overview ORDER BY total_amount_paid DESC LIMIT 10",
    type: "table",
    vizConfig: {
      showLegend: false,
      showGrid: true,
    },
  },
  {
    id: "demo-daily-revenue-chart",
    title: "Daily Revenue Trend",
    description: "Revenue trend and payment metrics by day",
    query:
      "SELECT day, total_revenue, payment_count FROM daily_revenue_metrics ORDER BY day DESC LIMIT 30",
    type: "area",
    vizConfig: {
      xAxisKey: "day",
      yAxisKey: "total_revenue",
      showLegend: true,
      showGrid: true,
      color: "#10b981",
    },
  },
  {
    id: "demo-subscription-plans",
    title: "Subscription Plans Distribution",
    description: "Active subscriptions breakdown by plan",
    query:
      "SELECT plan_id, subscription_count FROM subscription_analytics WHERE status = 'active' GROUP BY plan_id, subscription_count ORDER BY subscription_count DESC",
    type: "pie",
    vizConfig: {
      nameKey: "plan_id",
      yAxisKey: "subscription_count",
      showLegend: true,
    },
  },
  {
    id: "demo-active-users-summary",
    title: "Users Summary Dashboard",
    description: "Key metrics about user base and activity",
    query:
      "SELECT 'Total Users' as metric, total_users as value FROM active_users_summary UNION ALL SELECT 'Active Users', active_users UNION ALL SELECT 'New This Week', new_users_7d",
    type: "bar",
    vizConfig: {
      xAxisKey: "metric",
      yAxisKey: "value",
      showLegend: false,
      showGrid: true,
      color: "#8b5cf6",
    },
  },
  {
    id: "demo-payment-success-rate",
    title: "Payment Success Rate by Type",
    description: "Success rate and revenue by payment type",
    query:
      "SELECT payment_type, success_rate, total_revenue FROM payment_success_metrics ORDER BY success_rate DESC",
    type: "bar",
    vizConfig: {
      xAxisKey: "payment_type",
      yAxisKey: "success_rate",
      showLegend: true,
      showGrid: true,
      color: "#f59e0b",
    },
  },
  {
    id: "demo-customer-lifetime-value",
    title: "Customer Lifetime Value",
    description: "Top customers by lifetime value and activity status",
    query:
      "SELECT email_address, lifetime_value, customer_status FROM user_lifetime_value WHERE lifetime_value > 0 ORDER BY lifetime_value DESC LIMIT 15",
    type: "table",
    vizConfig: {
      showLegend: false,
      showGrid: true,
    },
  },
  {
    id: "demo-realtime-metrics",
    title: "Today's Key Metrics",
    description: "Real-time dashboard metrics for today",
    query:
      "SELECT 'Active Users' as metric, active_users as value FROM dashboard_realtime_metrics UNION ALL SELECT 'Revenue Today', revenue_today UNION ALL SELECT 'Payments Today', payments_today UNION ALL SELECT 'New Users', users_today",
    type: "metric",
    vizConfig: {
      yAxisKey: "value",
      color: "#ef4444",
    },
  },
  {
    id: "demo-monthly-growth-metrics",
    title: "Monthly Growth Overview",
    description: "Monthly trends for users, revenue and subscriptions",
    query:
      "SELECT month, new_users, monthly_revenue, new_subscriptions FROM monthly_growth_metrics ORDER BY month DESC LIMIT 12",
    type: "line",
    vizConfig: {
      xAxisKey: "month",
      yAxisKey: "new_users",
      showLegend: true,
      showGrid: true,
      color: "#06b6d4",
    },
  },
  {
    id: "demo-registrations-trend",
    title: "User Registrations (30 days)",
    description: "Daily new user registrations trend",
    query: `SELECT
      date_trunc('day', created_at) as day,
      count(*) as registration_count
    FROM users
    WHERE created_at >= now() - interval '30 days'
    GROUP BY day
    ORDER BY day ASC`,
    type: "line",
    vizConfig: {
      xAxisKey: "day",
      yAxisKey: "registration_count",
      showLegend: true,
      showGrid: true,
      color: "#10b981",
    },
  },
  {
    id: "demo-revenue-7days",
    title: "Revenue (Last 7 Days)",
    description: "Total payment amount received this week",
    query: `SELECT
      sum(amount) as total_amount
    FROM payments
    WHERE created_at >= now() - interval '7 days'
    AND status = 'completed'`,
    type: "metric",
    vizConfig: {
      yAxisKey: "total_amount",
      color: "#10b981",
    },
  },
  {
    id: "demo-payment-status",
    title: "Payment Status Distribution",
    description: "Breakdown of payments by status",
    query: `SELECT
      status,
      count(*) as count
    FROM payments
    GROUP BY status
    ORDER BY count DESC`,
    type: "pie",
    vizConfig: {
      nameKey: "status",
      yAxisKey: "count",
      showLegend: true,
    },
  },
  {
    id: "demo-subscriptions-by-plan",
    title: "Subscriptions by Plan",
    description: "Distribution of active subscriptions across plans",
    query: `SELECT
      plan_id,
      count(*) as subscriber_count
    FROM user_subscriptions
    WHERE status = 'active'
    GROUP BY plan_id
    ORDER BY subscriber_count DESC`,
    type: "bar",
    vizConfig: {
      xAxisKey: "plan_id",
      yAxisKey: "subscriber_count",
      showLegend: true,
      showGrid: true,
      color: "#8b5cf6",
    },
  },
  {
    id: "demo-daily-revenue",
    title: "Daily Revenue Trend",
    description: "Revenue trend over the last 30 days",
    query: `SELECT
      date_trunc('day', created_at) as date,
      sum(amount) as daily_revenue,
      count(*) as transaction_count
    FROM payments
    WHERE status = 'completed'
    AND created_at >= now() - interval '30 days'
    GROUP BY date
    ORDER BY date ASC`,
    type: "area",
    vizConfig: {
      xAxisKey: "date",
      yAxisKey: "daily_revenue",
      showLegend: true,
      showGrid: true,
      color: "#f59e0b",
    },
  },
  {
    id: "demo-recent-users",
    title: "Recent User Registrations",
    description: "Latest users who joined the platform",
    query: `SELECT
      email_address,
      created_at,
      account_status
    FROM users
    ORDER BY created_at DESC
    LIMIT 10`,
    type: "table",
    vizConfig: {
      showLegend: false,
      showGrid: true,
    },
  },
  {
    id: "demo-monthly-growth",
    title: "Monthly User Growth",
    description: "Month-over-month user growth rate",
    query: `WITH monthly_users AS (
      SELECT
        date_trunc('month', created_at) as month,
        count(*) as new_users
      FROM users
      WHERE created_at >= now() - interval '12 months'
      GROUP BY month
    )
    SELECT
      month,
      new_users,
      sum(new_users) OVER (ORDER BY month) as total_users
    FROM monthly_users
    ORDER BY month ASC`,
    type: "line",
    vizConfig: {
      xAxisKey: "month",
      yAxisKey: "total_users",
      showLegend: true,
      showGrid: true,
      color: "#06b6d4",
    },
  },
]

// Generate the demo panels with view definitions
export const DEMO_PANELS_WITH_VIEWS = demoPanelConfigs.map(config =>
  createDemoPanel(config)
)

// Extract just the panels (without view definitions) for the UI
export const DEMO_PANELS_CLEAN = DEMO_PANELS_WITH_VIEWS.map(
  ({ viewDefinition, ...panel }) => panel
)

// Get all view definitions that need to be created
export function getRequiredViewDefinitions() {
  return DEMO_PANELS_WITH_VIEWS.filter(panel => panel.viewDefinition).map(
    panel => panel.viewDefinition
  )
}

// Check which views are missing
export function getMissingViewsForDemos(existingViews: string[]): string[] {
  const requiredViews = DEMO_PANELS_WITH_VIEWS.filter(
    panel => panel.sourceType === "view"
  ).map(panel => panel.sourceName)

  const existingSet = new Set(existingViews)
  return requiredViews.filter(view => !existingSet.has(view))
}
