"use client"

import { Badge } from "@supadmin/ui/badge"
import { CheckCircle2, AlertCircle, Clock } from "lucide-react"

type RpcFunctionStatus = "pending" | "created" | "outdated"

interface RpcStatusBadgeProps {
  status: RpcFunctionStatus
  functionName?: string
  className?: string
}

/**
 * Visual badge indicating the status of an RPC function
 * - created: Function active and ready
 * - pending: Function not yet created
 * - outdated: Function exists but query modified (different hash)
 */
export function RpcStatusBadge({
  status,
  functionName,
  className,
}: RpcStatusBadgeProps) {
  const config = {
    created: {
      variant: "success" as const,
      icon: CheckCircle2,
      label: "RPC Active",
      description: functionName
        ? `Function ${functionName} active`
        : "RPC function active",
    },
    pending: {
      variant: "warning" as const,
      icon: Clock,
      label: "RPC Required",
      description: "RPC function to be created for this complex query",
    },
    outdated: {
      variant: "destructive" as const,
      icon: AlertCircle,
      label: "RPC Outdated",
      description:
        "The query has been modified, the function must be updated",
    },
  }

  const { variant, icon: Icon, label, description } = config[status]

  return (
    <div className={className}>
      <Badge variant={variant} className="gap-1.5">
        <Icon className="h-3 w-3" />
        <span>{label}</span>
      </Badge>
      {description && (
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      )}
    </div>
  )
}

/**
 * Compact version of the badge without description
 */
export function RpcStatusBadgeCompact({
  status,
  className,
}: Omit<RpcStatusBadgeProps, "functionName">) {
  const config = {
    created: {
      variant: "success" as const,
      icon: CheckCircle2,
      label: "Active",
    },
    pending: {
      variant: "warning" as const,
      icon: Clock,
      label: "Required",
    },
    outdated: {
      variant: "destructive" as const,
      icon: AlertCircle,
      label: "Outdated",
    },
  }

  const { variant, icon: Icon, label } = config[status]

  return (
    <Badge variant={variant} className={className}>
      <Icon className="h-3 w-3 mr-1" />
      <span className="text-xs">{label}</span>
    </Badge>
  )
}
