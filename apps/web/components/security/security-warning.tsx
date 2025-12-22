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
      title: "Admin Mode enabled",
      message:
        "Full access to your database (RLS disabled). Keep this tool on your local machine only.",
      color: "bg-blue-50 text-blue-800 border-blue-200",
      icon: ShieldAlert,
    },
    "weak-key": {
      title: "Potentially weak key",
      message:
        "Your API key does not seem to follow the standard Supabase format. Please verify it is correct.",
      color: "bg-yellow-50 text-yellow-800 border-yellow-200",
      icon: AlertTriangle,
    },
    http: {
      title: "Insecure connection",
      message:
        "You are not using HTTPS. Your credentials could be intercepted.",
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
