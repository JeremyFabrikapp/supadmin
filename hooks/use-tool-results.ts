import { useThread } from "@assistant-ui/react"
import { useEffect } from "react"

interface UseToolResultsProps {
  onPanelCreated?: (panel: any) => void
}

export function useToolResults({ onPanelCreated }: UseToolResultsProps) {
  const { messages } = useThread()

  useEffect(() => {
    // Look through messages for tool results
    messages?.forEach(message => {
      if (message.role === "assistant" && message.content) {
        // Check if this message contains tool results
        // The exact structure depends on the @assistant-ui/react version
        // For now, we'll look for messages that might contain panel creation data
        const content = message.content
        if (typeof content === "string") {
          // Try to parse JSON from the message content
          try {
            const parsed = JSON.parse(content)
            if (parsed.panel && onPanelCreated) {
              onPanelCreated(parsed.panel)
            }
          } catch {
            // Not JSON, ignore
          }
        }
      }
    })
  }, [messages, onPanelCreated])
}
