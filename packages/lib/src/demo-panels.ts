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
 * Génère les métadonnées RPC pour un panel si nécessaire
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
      title: "Inscriptions (30 derniers jours)",
      description: "Évolution quotidienne des nouvelles inscriptions",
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
      title: "Revenus (7 derniers jours)",
      description: "Montant total des paiements reçus cette semaine",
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
      title: "Nouveaux abonnés (7 jours)",
      description: "Nombre de nouveaux abonnements cette semaine",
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
      title: "Nouveaux Simone Plus (7 jours)",
      description: "Nouveaux abonnés au plan Simone Plus cette semaine",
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

  // Panel 1: Total active users (Metric) - Nécessite RPC (agrégation COUNT)
  (() => {
    const id = "demo-total-users"
    const query = `SELECT
  count(*) as total_users
FROM users
WHERE is_active = true`
    const metadata = generatePanelMetadata(id, query)

    return {
      id,
      title: "Total d'utilisateurs actifs",
      description: "Nombre total d'utilisateurs avec compte actif",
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

  // Panel 2: Total completed payments amount (Metric) - Nécessite RPC (agrégation SUM)
  (() => {
    const id = "demo-total-payments"
    const query = `SELECT
  sum(amount) as total_amount
FROM payments
WHERE status = 'completed'`
    const metadata = generatePanelMetadata(id, query)

    return {
      id,
      title: "Total des paiements complétés",
      description: "Montant total des paiements avec statut 'completed'",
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

  // Panel 3: Active subscriptions count (Metric) - Nécessite RPC (agrégation COUNT)
  (() => {
    const id = "demo-active-subscriptions"
    const query = `SELECT
  count(*) as active_count
FROM user_subscriptions
WHERE status = 'active'`
    const metadata = generatePanelMetadata(id, query)

    return {
      id,
      title: "Abonnements actifs",
      description: "Nombre total d'abonnements avec statut actif",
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

  // Panel 4: Subscription distribution by plan (Pie Chart) - Nécessite RPC (GROUP BY + COUNT)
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
      title: "Distribution des abonnements par plan",
      description: "Répartition des abonnements actifs par type de plan",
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

  // Panel 5: Payments by status (Bar Chart) - Nécessite RPC (GROUP BY + COUNT)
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
      title: "Paiements par statut",
      description: "Distribution des paiements selon leur statut",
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

  // Panel 6: User account status (Table) - Nécessite RPC (GROUP BY + COUNT)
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
      title: "Statistiques des comptes utilisateurs",
      description: "Répartition des utilisateurs par statut de compte",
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
