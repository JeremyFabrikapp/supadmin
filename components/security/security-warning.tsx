import { AlertTriangle, ShieldAlert } from "lucide-react"

interface SecurityWarningProps {
  type: "service-role" | "weak-key" | "http"
  className?: string
}

export function SecurityWarning({
  type,
  className = "",
}: SecurityWarningProps) {
  const warnings = {
    "service-role": {
      title: "Service Role Key détectée",
      message:
        "Vous utilisez une clé 'service_role' qui contourne toutes les règles RLS. Assurez-vous de ne jamais partager cette clé.",
      color: "bg-amber-50 text-amber-800 border-amber-200",
      icon: ShieldAlert,
    },
    "weak-key": {
      title: "Clé potentiellement faible",
      message:
        "Votre clé API ne semble pas suivre le format standard Supabase. Vérifiez qu'elle est correcte.",
      color: "bg-yellow-50 text-yellow-800 border-yellow-200",
      icon: AlertTriangle,
    },
    http: {
      title: "Connexion non sécurisée",
      message:
        "Vous n'utilisez pas HTTPS. Vos credentials peuvent être interceptés.",
      color: "bg-red-50 text-red-800 border-red-200",
      icon: ShieldAlert,
    },
  }

  const config = warnings[type]
  const Icon = config.icon

  return (
    <div
      className={`flex items-start p-4 rounded-md border ${config.color} ${className}`}
    >
      <Icon className="h-5 w-5 mt-0.5 mr-3 flex-shrink-0" />
      <div>
        <h3 className="font-medium text-sm">{config.title}</h3>
        <p className="text-sm opacity-90 mt-1">{config.message}</p>
      </div>
    </div>
  )
}
