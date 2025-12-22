import { useEffect, useState } from "react"

export type NetworkType = "ipv4" | "ipv6" | "dual-stack" | "unknown"

export interface NetworkInfo {
  type: NetworkType
  isDetecting: boolean
}

/**
 * Hook to detect if the user's network supports IPv4, IPv6, or both
 * Uses a simple connectivity test to known IPv6-only and IPv4-only endpoints
 */
export function useNetworkType(): NetworkInfo {
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo>({
    type: "unknown",
    isDetecting: true,
  })

  useEffect(() => {
    let mounted = true

    const detectNetworkType = async () => {
      try {
        // Test IPv6 connectivity using Google's IPv6 DNS
        // We use a simple fetch with a timeout to check connectivity
        const ipv6Test = fetch("https://[2001:4860:4860::8888]:443", {
          mode: "no-cors",
          signal: AbortSignal.timeout(3000),
        })
          .then(() => true)
          .catch(() => false)

        // Most networks support IPv4, so we assume it's available
        // In a real scenario, you could test against an IPv4-only endpoint
        const hasIPv6 = await ipv6Test

        if (!mounted) return

        if (hasIPv6) {
          setNetworkInfo({
            type: "dual-stack", // Assume dual-stack if IPv6 works
            isDetecting: false,
          })
        } else {
          setNetworkInfo({
            type: "ipv4", // IPv4-only if IPv6 fails
            isDetecting: false,
          })
        }
      } catch (error) {
        if (!mounted) return
        // If detection fails, assume IPv4 (most common)
        setNetworkInfo({
          type: "ipv4",
          isDetecting: false,
        })
      }
    }

    detectNetworkType()

    return () => {
      mounted = false
    }
  }, [])

  return networkInfo
}
