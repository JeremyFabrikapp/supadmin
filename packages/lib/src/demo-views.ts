/**
 * Demo views for common business metrics and analytics
 * These views simplify complex queries and can be used directly with Supabase REST API
 *
 * Based on actual schema:
 * - users: id, email_address, phone_number, created_at, account_status, is_active
 * - payments: id, user_id, type, status, amount, currency, created_at
 * - user_subscriptions: id, user_id, plan_id, status, created_at
 */

export interface DemoView {
  viewName: string
  query: string
  description: string
}

export const DEMO_VIEWS: DemoView[] = [
  // View 1: User Overview with Payment Stats
  {
    viewName: "user_stats_overview",
    query: `CREATE OR REPLACE VIEW user_stats_overview AS
    SELECT 
      u.id,
      u.email_address,
      u.account_status,
      u.is_active,
      u.created_at as user_created_at,
      COUNT(DISTINCT p.id) as total_payments,
      COALESCE(SUM(p.amount), 0) as total_amount_paid,
      COUNT(DISTINCT CASE WHEN p.status = 'completed' THEN p.id END) as completed_payments,
      COUNT(DISTINCT us.id) as subscription_count,
      COUNT(DISTINCT CASE WHEN us.status = 'active' THEN us.id END) as active_subscriptions
    FROM users u
    LEFT JOIN payments p ON u.id = p.user_id
    LEFT JOIN user_subscriptions us ON u.id = us.user_id
    GROUP BY u.id, u.email_address, u.account_status, u.is_active, u.created_at`,
    description:
      "Vue complète des utilisateurs avec leurs statistiques de paiements et abonnements",
  },

  // View 2: Daily Revenue Metrics
  {
    viewName: "daily_revenue_metrics",
    query: `CREATE OR REPLACE VIEW daily_revenue_metrics AS
    SELECT 
      date_trunc('day', created_at) as day,
      COUNT(*) as payment_count,
      COUNT(DISTINCT user_id) as unique_payers,
      SUM(amount) as total_revenue,
      AVG(amount) as avg_payment_amount,
      MAX(amount) as max_payment,
      MIN(amount) as min_payment,
      COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_count,
      COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_count,
      SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as completed_revenue
    FROM payments
    GROUP BY date_trunc('day', created_at)
    ORDER BY day DESC`,
    description:
      "Métriques de revenus quotidiens avec statistiques détaillées des paiements",
  },

  // View 3: Subscription Analytics
  {
    viewName: "subscription_analytics",
    query: `CREATE OR REPLACE VIEW subscription_analytics AS
    SELECT 
      plan_id,
      status,
      COUNT(*) as subscription_count,
      COUNT(DISTINCT user_id) as unique_users,
      date_trunc('month', created_at) as month,
      COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_last_30_days,
      COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as new_last_7_days
    FROM user_subscriptions
    GROUP BY plan_id, status, date_trunc('month', created_at)`,
    description: "Analyse détaillée des abonnements par plan et statut",
  },

  // View 4: Active Users Summary
  {
    viewName: "active_users_summary",
    query: `CREATE OR REPLACE VIEW active_users_summary AS
    SELECT 
      COUNT(*) as total_users,
      COUNT(CASE WHEN is_active = true THEN 1 END) as active_users,
      COUNT(CASE WHEN is_active = false THEN 1 END) as inactive_users,
      COUNT(CASE WHEN account_status = 'verified' THEN 1 END) as verified_users,
      COUNT(CASE WHEN account_status = 'pending' THEN 1 END) as pending_users,
      COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_users_30d,
      COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as new_users_7d,
      COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '1 day' THEN 1 END) as new_users_today
    FROM users`,
    description: "Résumé global des utilisateurs actifs et inactifs",
  },

  // View 5: Monthly Growth Metrics
  {
    viewName: "monthly_growth_metrics",
    query: `CREATE OR REPLACE VIEW monthly_growth_metrics AS
    WITH monthly_users AS (
      SELECT 
        date_trunc('month', created_at) as month,
        COUNT(*) as new_users
      FROM users
      GROUP BY date_trunc('month', created_at)
    ),
    monthly_revenue AS (
      SELECT 
        date_trunc('month', created_at) as month,
        SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as revenue
      FROM payments
      GROUP BY date_trunc('month', created_at)
    ),
    monthly_subscriptions AS (
      SELECT 
        date_trunc('month', created_at) as month,
        COUNT(*) as new_subscriptions
      FROM user_subscriptions
      GROUP BY date_trunc('month', created_at)
    )
    SELECT 
      COALESCE(mu.month, mr.month, ms.month) as month,
      COALESCE(mu.new_users, 0) as new_users,
      COALESCE(mr.revenue, 0) as monthly_revenue,
      COALESCE(ms.new_subscriptions, 0) as new_subscriptions
    FROM monthly_users mu
    FULL OUTER JOIN monthly_revenue mr ON mu.month = mr.month
    FULL OUTER JOIN monthly_subscriptions ms ON COALESCE(mu.month, mr.month) = ms.month
    ORDER BY month DESC`,
    description:
      "Métriques de croissance mensuelle: nouveaux utilisateurs, revenus et abonnements",
  },

  // View 6: Payment Success Rate
  {
    viewName: "payment_success_metrics",
    query: `CREATE OR REPLACE VIEW payment_success_metrics AS
    SELECT 
      type as payment_type,
      COUNT(*) as total_attempts,
      COUNT(CASE WHEN status = 'completed' THEN 1 END) as successful,
      COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed,
      COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
      ROUND(COUNT(CASE WHEN status = 'completed' THEN 1 END) * 100.0 / COUNT(*), 2) as success_rate,
      SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as total_revenue,
      AVG(CASE WHEN status = 'completed' THEN amount END) as avg_successful_amount
    FROM payments
    WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
    GROUP BY type`,
    description:
      "Taux de succès des paiements par type sur les 90 derniers jours",
  },

  // View 7: User Lifetime Value
  {
    viewName: "user_lifetime_value",
    query: `CREATE OR REPLACE VIEW user_lifetime_value AS
    SELECT 
      u.id as user_id,
      u.email_address,
      u.created_at as user_since,
      EXTRACT(days FROM (CURRENT_DATE - u.created_at::date)) as days_active,
      COUNT(DISTINCT p.id) as total_transactions,
      COALESCE(SUM(p.amount), 0) as lifetime_value,
      COALESCE(AVG(p.amount), 0) as avg_transaction_value,
      MAX(p.created_at) as last_payment_date,
      CASE 
        WHEN MAX(p.created_at) >= CURRENT_DATE - INTERVAL '30 days' THEN 'active'
        WHEN MAX(p.created_at) >= CURRENT_DATE - INTERVAL '90 days' THEN 'at_risk'
        ELSE 'churned'
      END as customer_status
    FROM users u
    LEFT JOIN payments p ON u.id = p.user_id AND p.status = 'completed'
    GROUP BY u.id, u.email_address, u.created_at`,
    description:
      "Valeur vie client avec statut d'activité et métriques de transaction",
  },

  // View 8: Real-time Dashboard Metrics
  {
    viewName: "dashboard_realtime_metrics",
    query: `CREATE OR REPLACE VIEW dashboard_realtime_metrics AS
    SELECT 
      (SELECT COUNT(*) FROM users WHERE is_active = true) as active_users,
      (SELECT COUNT(*) FROM users WHERE created_at >= CURRENT_DATE) as users_today,
      (SELECT COUNT(*) FROM payments WHERE created_at >= CURRENT_DATE AND status = 'completed') as payments_today,
      (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE created_at >= CURRENT_DATE AND status = 'completed') as revenue_today,
      (SELECT COUNT(*) FROM user_subscriptions WHERE created_at >= CURRENT_DATE) as new_subscriptions_today,
      (SELECT COUNT(*) FROM user_subscriptions WHERE status = 'active') as active_subscriptions_total`,
    description:
      "Métriques temps réel pour tableau de bord: utilisateurs, paiements et abonnements du jour",
  },
]
