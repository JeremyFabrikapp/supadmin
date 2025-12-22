import { Panel } from "@supadmin/types/panel"
import { PanelQueryAnalyzer } from "./panels/analyzer"
import { RpcFunctionGenerator } from "./panels/generator"

/**
 * Demo panels with pre-configured queries for common business metrics
 * These panels use real database tables to demonstrate the panel system
 *
 * Based on actual schema:
 * - users: id, email_address, phone_number, created_at, account_status, is_active
 * - payments: id, user_id, type, status, amount, currency, created_at
 * - user_subscriptions: id, user_id, plan_id, status, created_at
 */

/**
 * Generates RPC metadata for a panel if necessary
 */
function generatePanelMetadata(id: string, query: string) {
  const analysis = PanelQueryAnalyzer.analyzeQuery(query)

  if (analysis.isComplex) {
    const rpcFunction = RpcFunctionGenerator.generateRpcFunction(id, query)
    return {
      executionMode: "rpc" as const,
      rpcFunction,
      queryMetadata: analysis,
    }
  }

  return {
    executionMode: "rest" as const,
    queryMetadata: analysis,
  }
}

export const DEMO_PANELS: Panel[] = [
  // Panel 7: User registrations trend (Line Chart)
  (() => {
    const id = "demo-registrations-trend"
    const query = `SELECT
  date_trunc('day', created_at) as day,
  count(*) as registration_count
FROM users
WHERE created_at >= now() - interval '30 days'
GROUP BY day
ORDER BY day ASC`
    const metadata = generatePanelMetadata(id, query)

    return {
      id,
      title: "Registrations (last 30 days)",
      description: "Daily evolution of new registrations",
      sourceType: "query" as const,
      sourceName: "",
      query,
      type: "line" as const,
      config: {
        xAxisKey: "day",
        yAxisKey: "registration_count",
        showLegend: true,
        showGrid: true,
        color: "#2563eb",
      },
      createdAt: Date.now(),
      ...metadata,
    }
  })(),

  // Panel 8: Payments received (last 7 days)
  (() => {
    const id = "demo-payments-7days"
    const query = `SELECT
  sum(amount) as total_amount
FROM payments
WHERE created_at >= now() - interval '7 days'
AND status = 'completed'`
    const metadata = generatePanelMetadata(id, query)

    return {
      id,
      title: "Revenue (last 7 days)",
      description: "Total amount of payments received this week",
      sourceType: "query" as const,
      sourceName: "",
      query,
      type: "metric" as const,
      config: {
        yAxisKey: "total_amount",
        color: "#10b981",
      },
      createdAt: Date.now(),
      ...metadata,
    }
  })(),

  // Panel 9: New subscribers (last 7 days)
  (() => {
    const id = "demo-new-subs-7days"
    const query = `SELECT
  count(*) as new_subs
FROM user_subscriptions
WHERE created_at >= now() - interval '7 days'`
    const metadata = generatePanelMetadata(id, query)

    return {
      id,
      title: "New subscribers (7 days)",
      description: "Number of new subscriptions this week",
      sourceType: "query" as const,
      sourceName: "",
      query,
      type: "metric" as const,
      config: {
        yAxisKey: "new_subs",
        color: "#8b5cf6",
      },
      createdAt: Date.now(),
      ...metadata,
    }
  })(),

  // Panel 10: New 'simone_plus' subscribers (last 7 days)
  (() => {
    const id = "demo-simone-plus-7days"
    const query = `SELECT
  count(*) as plus_subs
FROM user_subscriptions
WHERE created_at >= now() - interval '7 days'
AND plan_id = 'simone_plus'`
    const metadata = generatePanelMetadata(id, query)

    return {
      id,
      title: "New Simone Plus (7 days)",
      description: "New subscribers to the Simone Plus plan this week",
      sourceType: "query" as const,
      sourceName: "",
      query,
      type: "metric" as const,
      config: {
        yAxisKey: "plus_subs",
        color: "#f43f5e",
      },
      createdAt: Date.now(),
      ...metadata,
    }
  })(),

  // Panel 1: Total active users (Metric) - Requires RPC (COUNT aggregation)
  (() => {
    const id = "demo-total-users"
    const query = `SELECT
  count(*) as total_users
FROM users
WHERE is_active = true`
    const metadata = generatePanelMetadata(id, query)

    return {
      id,
      title: "Total active users",
      description: "Total number of users with an active account",
      sourceType: "query" as const,
      sourceName: "",
      query,
      type: "metric" as const,
      config: {
        yAxisKey: "total_users",
        color: "#3b82f6",
      },
      createdAt: Date.now(),
      ...metadata,
    }
  })(),

  // Panel 2: Total completed payments amount (Metric) - Requires RPC (SUM aggregation)
  (() => {
    const id = "demo-total-payments"
    const query = `SELECT
  sum(amount) as total_amount
FROM payments
WHERE status = 'completed'`
    const metadata = generatePanelMetadata(id, query)

    return {
      id,
      title: "Total completed payments",
      description: "Total amount of payments with 'completed' status",
      sourceType: "query" as const,
      sourceName: "",
      query,
      type: "metric" as const,
      config: {
        yAxisKey: "total_amount",
        color: "#10b981",
      },
      createdAt: Date.now(),
      ...metadata,
    }
  })(),

  // Panel 3: Active subscriptions count (Metric) - Requires RPC (COUNT aggregation)
  (() => {
    const id = "demo-active-subscriptions"
    const query = `SELECT
  count(*) as active_count
FROM user_subscriptions
WHERE status = 'active'`
    const metadata = generatePanelMetadata(id, query)

    return {
      id,
      title: "Active subscriptions",
      description: "Total number of subscriptions with active status",
      sourceType: "query" as const,
      sourceName: "",
      query,
      type: "metric" as const,
      config: {
        yAxisKey: "active_count",
        color: "#8b5cf6",
      },
      createdAt: Date.now(),
      ...metadata,
    }
  })(),

  // Panel 4: Subscription distribution by plan (Pie Chart) - Requires RPC (GROUP BY + COUNT)
  (() => {
    const id = "demo-subscription-distribution"
    const query = `SELECT
  plan_id as plan_name,
  count(*) as subscription_count
FROM user_subscriptions
WHERE status = 'active'
GROUP BY plan_id`
    const metadata = generatePanelMetadata(id, query)

    return {
      id,
      title: "Subscription distribution by plan",
      description: "Distribution of active subscriptions by plan type",
      sourceType: "query" as const,
      sourceName: "",
      query,
      type: "pie" as const,
      config: {
        nameKey: "plan_name",
        yAxisKey: "subscription_count",
        showLegend: true,
        color: "#f59e0b",
      },
      createdAt: Date.now(),
      ...metadata,
    }
  })(),

  // Panel 5: Payments by status (Bar Chart) - Requires RPC (GROUP BY + COUNT)
  (() => {
    const id = "demo-payments-by-status"
    const query = `SELECT
  status,
  count(*) as payment_count
FROM payments
GROUP BY status`
    const metadata = generatePanelMetadata(id, query)

    return {
      id,
      title: "Payments by status",
      description: "Distribution of payments according to their status",
      sourceType: "query" as const,
      sourceName: "",
      query,
      type: "bar" as const,
      config: {
        xAxisKey: "status",
        yAxisKey: "payment_count",
        showLegend: true,
        showGrid: true,
        color: "#ef4444",
      },
      createdAt: Date.now(),
      ...metadata,
    }
  })(),

  // Panel 6: User account status (Table) - Requires RPC (GROUP BY + COUNT)
  (() => {
    const id = "demo-user-status-table"
    const query = `SELECT
  account_status,
  count(*) as user_count
FROM users
GROUP BY account_status`
    const metadata = generatePanelMetadata(id, query)

    return {
      id,
      title: "User account statistics",
      description: "Distribution of users by account status",
      sourceType: "query" as const,
      sourceName: "",
      query,
      type: "table" as const,
      config: {
        showLegend: false,
        showGrid: true,
      },
      createdAt: Date.now(),
      ...metadata,
    }
  })(),
]
