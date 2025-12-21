"use client"

import { Lock, Unlock, AlertTriangle } from "lucide-react"
import { Badge } from "@supadmin/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@supadmin/ui/tooltip"

interface RlsStatusIndicatorProps {
  rlsEnabled: boolean
  rlsForced: boolean
  policyCount: number
  securityInvoker: boolean
  policiesSql?: string | null
  className?: string
}

/**
 * Indicateur visuel du statut RLS d'une vue
 * - Lock (vert): RLS activé avec politiques et security_invoker=true
 * - Warning (jaune): RLS activé mais pas de politiques ou security_invoker=false
 * - Unlock (rouge): RLS non activé
 */
export function RlsStatusIndicator({
  rlsEnabled,
  rlsForced,
  policyCount,
  securityInvoker,
  className,
}: RlsStatusIndicatorProps) {
  // Déterminer le statut et la configuration visuelle
  const getStatusConfig = () => {
    if (!rlsEnabled) {
      return {
        variant: "destructive" as const,
        icon: Unlock,
        label: "RLS Inactif",
        tooltipTitle: "RLS non activé",
        tooltipDetails: [
          "Row Level Security n'est pas activé sur cette vue",
          "Les données sont accessibles sans restriction",
        ],
        iconColor: "text-red-600 dark:text-red-400",
      }
    }

    if (policyCount === 0 || !securityInvoker) {
      return {
        variant: "warning" as const,
        icon: AlertTriangle,
        label: "RLS Partiel",
        tooltipTitle: "RLS activé avec avertissements",
        tooltipDetails: [
          policyCount === 0 ? "Aucune politique définie" : undefined,
          !securityInvoker
            ? "security_invoker=false (utilise les permissions du propriétaire)"
            : undefined,
          rlsForced ? "RLS forcé (relforcerowsecurity)" : undefined,
        ].filter(Boolean) as string[],
        iconColor: "text-amber-600 dark:text-amber-400",
      }
    }

    return {
      variant: "success" as const,
      icon: Lock,
      label: "RLS Sécurisé",
      tooltipTitle: "RLS correctement configuré",
      tooltipDetails: [
        `${policyCount} politique${policyCount > 1 ? "s" : ""} active${policyCount > 1 ? "s" : ""}`,
        "security_invoker=true (permissions de l'utilisateur)",
        rlsForced ? "RLS forcé (relforcerowsecurity)" : undefined,
      ].filter(Boolean) as string[],
      iconColor: "text-green-600 dark:text-green-400",
    }
  }

  const {
    variant,
    icon: Icon,
    label,
    tooltipTitle,
    tooltipDetails,
    iconColor,
  } = getStatusConfig()

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={className}>
            <Badge variant={variant} className="gap-1.5 cursor-help">
              <Icon className={`h-3 w-3 ${iconColor}`} />
              <span>{label}</span>
            </Badge>
          </div>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <div className="space-y-2">
            <p className="font-semibold">{tooltipTitle}</p>
            <ul className="text-xs space-y-1">
              {tooltipDetails.map((detail, index) => (
                <li key={index} className="flex items-start gap-1.5">
                  <span className="text-muted-foreground">•</span>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

/**
 * Version compacte avec icône seule
 */
export function RlsStatusIndicatorCompact({
  rlsEnabled,
  rlsForced: _rlsForced,
  policyCount,
  securityInvoker,
  policiesSql,
  className,
}: RlsStatusIndicatorProps) {
  const getStatusConfig = () => {
    if (!rlsEnabled) {
      return {
        icon: Unlock,
        iconColor: "text-red-600 dark:text-red-400",
        tooltip: "RLS non activé",
      }
    }

    if (policyCount === 0 || !securityInvoker) {
      return {
        icon: AlertTriangle,
        iconColor: "text-amber-600 dark:text-amber-400",
        tooltip: "RLS activé avec avertissements",
      }
    }

    return {
      icon: Lock,
      iconColor: "text-green-600 dark:text-green-400",
      tooltip: "RLS correctement configuré",
    }
  }

  const { icon: Icon, iconColor, tooltip } = getStatusConfig()

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={className}>
            <Icon className={`h-4 w-4 ${iconColor} cursor-help`} />
          </div>
        </TooltipTrigger>
        <TooltipContent className="max-w-2xl">
          <div className="space-y-2">
            <p className="text-xs font-semibold">{tooltip}</p>
            {policiesSql && (
              <div className="mt-2 pt-2 border-t border-border">
                <p className="text-xs font-semibold mb-1">Politiques RLS :</p>
                <pre className="text-[10px] bg-muted p-2 rounded overflow-x-auto max-h-60">
                  <code>{policiesSql}</code>
                </pre>
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
