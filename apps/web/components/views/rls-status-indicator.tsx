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
 * Visual indicator of the RLS status of a view
 * - Lock (green): RLS enabled with policies and security_invoker=true
 * - Warning (yellow): RLS enabled but no policies or security_invoker=false
 * - Unlock (red): RLS not enabled
 */
export function RlsStatusIndicator({
  rlsEnabled,
  rlsForced,
  policyCount,
  securityInvoker,
  className,
}: RlsStatusIndicatorProps) {
  // Determine status and visual configuration
  const getStatusConfig = () => {
    if (!rlsEnabled) {
      return {
        variant: "destructive" as const,
        icon: Unlock,
        label: "RLS Inactive",
        tooltipTitle: "RLS not enabled",
        tooltipDetails: [
          "Row Level Security is not enabled on this view",
          "Data is accessible without restriction",
        ],
        iconColor: "text-red-600 dark:text-red-400",
      }
    }

    if (policyCount === 0 || !securityInvoker) {
      return {
        variant: "warning" as const,
        icon: AlertTriangle,
        label: "RLS Partial",
        tooltipTitle: "RLS enabled with warnings",
        tooltipDetails: [
          policyCount === 0 ? "No policy defined" : undefined,
          !securityInvoker
            ? "security_invoker=false (uses owner permissions)"
            : undefined,
          rlsForced ? "RLS forced (relforcerowsecurity)" : undefined,
        ].filter(Boolean) as string[],
        iconColor: "text-amber-600 dark:text-amber-400",
      }
    }

    return {
      variant: "success" as const,
      icon: Lock,
      label: "RLS Secured",
      tooltipTitle: "RLS correctly configured",
      tooltipDetails: [
        `${policyCount} active polic${policyCount > 1 ? "ies" : "y"}`,
        "security_invoker=true (user permissions)",
        rlsForced ? "RLS forced (relforcerowsecurity)" : undefined,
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
 * Compact version with icon only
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
        tooltip: "RLS not enabled",
      }
    }

    if (policyCount === 0 || !securityInvoker) {
      return {
        icon: AlertTriangle,
        iconColor: "text-amber-600 dark:text-amber-400",
        tooltip: "RLS enabled with warnings",
      }
    }

    return {
      icon: Lock,
      iconColor: "text-green-600 dark:text-green-400",
      tooltip: "RLS correctly configured",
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
                <p className="text-xs font-semibold mb-1">RLS Policies:</p>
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
