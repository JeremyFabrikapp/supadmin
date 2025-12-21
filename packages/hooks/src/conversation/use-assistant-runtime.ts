import {
  useChatRuntime,
  AssistantChatTransport,
} from "@assistant-ui/react-ai-sdk"
import { useMemo } from "react"

interface UseAssistantRuntimeProps {
  apiKey?: string
  credentials?: any
  conversationKey?: string // Used for key prop on provider to force remount
}

export function useAssistantRuntime({
  apiKey,
  credentials,
}: UseAssistantRuntimeProps) {
  // Create transport - stable across conversation switches
  const transport = useMemo(
    () =>
      new AssistantChatTransport({
        api: "/api/chat",
        body: {
          apiKey,
          credentials,
        },
      }),
    [apiKey, credentials]
  )

  // Create runtime with the transport
  const runtime = useChatRuntime({ transport })

  return runtime
}
