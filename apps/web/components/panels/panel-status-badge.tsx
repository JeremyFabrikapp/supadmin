"use client"

import { Database, Check, AlertCircle, Clock } from "lucide-react"

type RpcFunctionStatus = "pending" | "created" | "outdated"

interface PanelStatusBadgeProps {
  status: RpcFunctionStatus
  compact?: boolean
}

export function PanelStatusBadge({
  status,
  compact = false,
}: PanelStatusBadgeProps) {
  const badges = {
    pending: {
      icon: Clock,
      label: "En attente",
      className: "bg-amber-100 text-amber-700 border-amber-300",
      compactLabel: "Pending",
    },
    created: {
      icon: Check,
      label: "Fonction créée",
      className: "bg-green-100 text-green-700 border-green-300",
      compactLabel: "OK",
    },
    outdated: {
      icon: AlertCircle,
      label: "Mise à jour requise",
      className: "bg-orange-100 text-orange-700 border-orange-300",
      compactLabel: "Outdated",
    },
  }

  const badge = badges[status]
  const Icon = badge.icon

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${badge.className}`}
        title={badge.label}
      >
        <Icon className="h-3 w-3" />
        <span>{badge.compactLabel}</span>
      </div>
    )
  }

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border ${badge.className}`}
    >
      <Database className="h-4 w-4" />
      <Icon className="h-4 w-4" />
      <span>{badge.label}</span>
    </div>
  )
}
