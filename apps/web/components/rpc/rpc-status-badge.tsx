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
 * Badge visuel indiquant le statut d'une fonction RPC
 * - created: Fonction active et prête
 * - pending: Fonction pas encore créée
 * - outdated: Fonction existe mais requête modifiée (hash différent)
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
        ? `Fonction ${functionName} active`
        : "Fonction RPC active",
    },
    pending: {
      variant: "warning" as const,
      icon: Clock,
      label: "RPC Requise",
      description: "Fonction RPC à créer pour cette requête complexe",
    },
    outdated: {
      variant: "destructive" as const,
      icon: AlertCircle,
      label: "RPC Obsolète",
      description:
        "La requête a été modifiée, la fonction doit être mise à jour",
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
 * Version compacte du badge sans description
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
      label: "Requise",
    },
    outdated: {
      variant: "destructive" as const,
      icon: AlertCircle,
      label: "Obsolète",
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
