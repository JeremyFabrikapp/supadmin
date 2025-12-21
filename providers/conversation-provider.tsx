"use client"

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  type ReactNode,
} from "react"
import {
  AssistantRuntimeProvider,
  useExternalStoreRuntime,
  type ThreadMessageLike,
  type AppendMessage,
  type ExternalStoreThreadListAdapter,
} from "@assistant-ui/react"
import { useProject } from "@/lib/contexts/project-context"

// Message format for storage
interface StoredMessage {
  id: string
  role: "user" | "assistant"
  content:
    | string
    | Array<{
        type: string
        text?: string
        toolName?: string
        toolCallId?: string
        args?: unknown
        result?: unknown
      }>
  createdAt: number
}

// Conversation format for storage
interface StoredConversation {
  id: string
  title: string
  messages: StoredMessage[]
  createdAt: number
  updatedAt: number
}

// Context value type
interface ConversationContextValue {
  activeConversationId: string | null
  conversations: StoredConversation[]
  activeMessages: StoredMessage[]
  switchToConversation: (id: string) => void
  createNewConversation: () => void
  getStorageStats: () => {
    conversationCount: number
    messageCount: number
    sizeMB: number
    isNearLimit: boolean
  }
  cleanupStorage: () => void
  sendMessage: (text: string) => Promise<void>
}

const ConversationContext = createContext<ConversationContextValue | null>(null)

export function useConversation() {
  const ctx = useContext(ConversationContext)
  if (!ctx) {
    throw new Error("useConversation must be used within ConversationProvider")
  }
  return ctx
}

// Storage key
const STORAGE_KEY = "assistant-conversations"
const MAX_STORAGE_MB = 4

interface ConversationProviderProps {
  children: ReactNode
  apiKey?: string
  credentials?: unknown
}

export function ConversationProvider({
  children,
  apiKey,
  credentials,
}: ConversationProviderProps) {
  const { projectStorage, isProjectReady } = useProject()

  // State
  const [conversations, setConversations] = useState<StoredConversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isRunning, setIsRunning] = useState(false)

  // Load conversations from storage on mount
  useEffect(() => {
    if (!isProjectReady || !projectStorage) return

    try {
      const stored = projectStorage.getItem(STORAGE_KEY, {
        fallbackToGlobal: false,
      })
      if (stored) {
        const parsed = JSON.parse(stored) as StoredConversation[]
        setConversations(parsed)

        // Set active to most recent
        if (parsed.length > 0) {
          const sorted = [...parsed].sort((a, b) => b.updatedAt - a.updatedAt)
          const firstConv = sorted[0]
          if (firstConv) {
            setActiveConversationId(firstConv.id)
          }
        }
      }
    } catch (e) {
      console.error("Failed to load conversations:", e)
    }
    setIsLoaded(true)
  }, [projectStorage, isProjectReady])

  // Save to storage when conversations change
  useEffect(() => {
    if (!isProjectReady || !projectStorage || !isLoaded) return

    try {
      projectStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
    } catch (e) {
      console.error("Failed to save conversations:", e)
    }
  }, [conversations, projectStorage, isProjectReady, isLoaded])

  // Get active conversation messages
  const activeMessages = useMemo((): StoredMessage[] => {
    if (!activeConversationId) return []
    const conv = conversations.find(c => c.id === activeConversationId)
    return conv?.messages ?? []
  }, [conversations, activeConversationId])

  // Convert stored messages to ThreadMessageLike
  // Only include text content - tool calls are rendered separately
  const convertMessage = useCallback(
    (msg: StoredMessage): ThreadMessageLike => {
      let textContent = ""

      if (typeof msg.content === "string") {
        textContent = msg.content
      } else if (Array.isArray(msg.content)) {
        // Extract only text parts, skip tool-call parts
        textContent = msg.content
          .filter(part => part.type === "text")
          .map(part => part.text ?? "")
          .join("")
      }

      return {
        id: msg.id,
        role: msg.role,
        content: [{ type: "text" as const, text: textContent }],
        createdAt: new Date(msg.createdAt),
      }
    },
    []
  )

  // Set messages for external store - converts ThreadMessageLike back to StoredMessage
  const setMessages = useCallback(
    (newMessages: readonly ThreadMessageLike[]) => {
      if (!activeConversationId) return

      const storedMessages: StoredMessage[] = newMessages.map(msg => ({
        id: msg.id ?? crypto.randomUUID(),
        role: msg.role as "user" | "assistant",
        content:
          typeof msg.content === "string"
            ? msg.content
            : Array.isArray(msg.content)
              ? msg.content.map(part => {
                  if (part.type === "text") {
                    return { type: "text", text: part.text }
                  }
                  if (part.type === "tool-call") {
                    return {
                      type: "tool-call",
                      toolName: part.toolName,
                      toolCallId: part.toolCallId,
                      args: part.args,
                      result: undefined,
                    }
                  }
                  return { type: "text", text: "" }
                })
              : "",
        createdAt:
          msg.createdAt instanceof Date ? msg.createdAt.getTime() : Date.now(),
      }))

      setConversations(prev => {
        const safePrev = Array.isArray(prev) ? prev : []
        return safePrev.map(c => {
          if (c.id !== activeConversationId) return c
          return {
            ...c,
            messages: storedMessages,
            updatedAt: Date.now(),
          }
        })
      })
    },
    [activeConversationId]
  )

  // Handle new message
  const onNew = useCallback(
    async (message: AppendMessage) => {
      // Ensure we have an active conversation
      let convId = activeConversationId
      if (!convId) {
        convId = crypto.randomUUID()
        const now = Date.now()
        setConversations(prev => {
          const safePrev = Array.isArray(prev) ? prev : []
          return [
            {
              id: convId!,
              title: "New conversation",
              messages: [],
              createdAt: now,
              updatedAt: now,
            },
            ...safePrev,
          ]
        })
        setActiveConversationId(convId)
      }

      // Extract text from message content
      const textContent =
        message.content[0]?.type === "text" ? message.content[0].text : ""

      // Create user message
      const userMessage: StoredMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: textContent,
        createdAt: Date.now(),
      }

      // Auto-title from first message
      const currentConv = conversations.find(c => c.id === convId)
      const shouldAutoTitle = !currentConv?.messages.length

      // Add user message to state
      setConversations(prev => {
        const safePrev = Array.isArray(prev) ? prev : []
        return safePrev.map(c => {
          if (c.id !== convId) return c
          return {
            ...c,
            title: shouldAutoTitle
              ? textContent.slice(0, 50) +
                (textContent.length > 50 ? "..." : "")
              : c.title,
            messages: [...c.messages, userMessage],
            updatedAt: Date.now(),
          }
        })
      })

      // Create placeholder assistant message
      const assistantId = crypto.randomUUID()
      const assistantMessage: StoredMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        createdAt: Date.now(),
      }

      setConversations(prev => {
        const safePrev = Array.isArray(prev) ? prev : []
        return safePrev.map(c => {
          if (c.id !== convId) return c
          return {
            ...c,
            messages: [...c.messages, assistantMessage],
            updatedAt: Date.now(),
          }
        })
      })

      // Start streaming
      setIsRunning(true)

      try {
        // Get all messages for API call
        const allMessages = [...(currentConv?.messages ?? []), userMessage]

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: allMessages.map(m => ({
              role: m.role,
              content: m.content,
            })),
            apiKey,
            credentials,
          }),
        })

        if (!response.ok) {
          throw new Error(`Chat API error: ${response.status}`)
        }

        // Process streaming response
        const reader = response.body?.getReader()
        if (!reader) throw new Error("No response body")

        const decoder = new TextDecoder()
        let textContent = ""
        const toolCalls: Map<
          string,
          {
            toolName: string
            toolCallId: string
            args: unknown
            result?: unknown
          }
        > = new Map()

        // Helper to build content array from text and tool calls
        const buildContentArray = () => {
          const parts: Array<{
            type: string
            text?: string
            toolName?: string
            toolCallId?: string
            args?: unknown
            result?: unknown
          }> = []

          if (textContent) {
            parts.push({ type: "text", text: textContent })
          }

          for (const [, toolCall] of toolCalls) {
            parts.push({
              type: "tool-call",
              toolName: toolCall.toolName,
              toolCallId: toolCall.toolCallId,
              args: toolCall.args,
              result: toolCall.result,
            })
          }

          return parts.length > 0 ? parts : ""
        }

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })

          const lines = chunk.split("\n")
          for (const line of lines) {
            if (!line.trim()) continue

            // Strip SSE "data: " prefix if present
            let jsonLine = line.trim()
            if (jsonLine.startsWith("data: ")) {
              jsonLine = jsonLine.slice(6)
            }

            // Skip non-JSON lines
            if (
              !jsonLine ||
              jsonLine === "[DONE]" ||
              !jsonLine.startsWith("{")
            ) {
              continue
            }

            try {
              const event = JSON.parse(jsonLine)

              // Handle text-delta events
              if (event.type === "text-delta") {
                const text = event.delta ?? event.textDelta ?? ""
                if (text) {
                  textContent += text
                }
              }

              // Handle tool input available (tool call started)
              if (event.type === "tool-input-available") {
                const { toolCallId, toolName, input } = event
                if (toolCallId && toolName) {
                  toolCalls.set(toolCallId, {
                    toolName,
                    toolCallId,
                    args: input,
                    result: undefined,
                  })
                }
              }

              // Handle tool output available (tool call completed)
              if (event.type === "tool-output-available") {
                const { toolCallId, output } = event
                if (toolCallId && toolCalls.has(toolCallId)) {
                  const existing = toolCalls.get(toolCallId)!
                  toolCalls.set(toolCallId, {
                    ...existing,
                    result: output,
                  })
                }
              }

              // Update assistant message with current content
              const newContent = buildContentArray()
              setConversations(prev => {
                const safePrev = Array.isArray(prev) ? prev : []
                return safePrev.map(c => {
                  if (c.id !== convId) return c
                  return {
                    ...c,
                    messages: c.messages.map(m =>
                      m.id === assistantId ? { ...m, content: newContent } : m
                    ),
                    updatedAt: Date.now(),
                  }
                })
              })
            } catch {
              // Ignore parse errors
            }
          }
        }
      } catch (error) {
        console.error("Chat error:", error)
        // Update message with error
        setConversations(prev => {
          const safePrev = Array.isArray(prev) ? prev : []
          return safePrev.map(c => {
            if (c.id !== convId) return c
            return {
              ...c,
              messages: c.messages.map(m =>
                m.id === assistantId
                  ? { ...m, content: "Error: Failed to get response" }
                  : m
              ),
              updatedAt: Date.now(),
            }
          })
        })
      } finally {
        setIsRunning(false)
      }
    },
    [activeConversationId, conversations, apiKey, credentials]
  )

  // Thread list adapter for conversation switching
  const threadListAdapter: ExternalStoreThreadListAdapter = useMemo(
    () => ({
      threadId: activeConversationId ?? undefined,
      threads: (Array.isArray(conversations) ? conversations : [])
        .filter(c => c.messages.length > 0)
        .map(c => ({
          threadId: c.id,
          id: c.id,
          title: c.title,
          status: "regular" as const,
        })),
      archivedThreads: [],

      onSwitchToNewThread: () => {
        const id = crypto.randomUUID()
        const now = Date.now()
        setConversations(prev => {
          const safePrev = Array.isArray(prev) ? prev : []
          return [
            {
              id,
              title: "New conversation",
              messages: [],
              createdAt: now,
              updatedAt: now,
            },
            ...safePrev,
          ]
        })
        setActiveConversationId(id)
      },

      onSwitchToThread: (threadId: string) => {
        setActiveConversationId(threadId)
      },

      onRename: (threadId: string, newTitle: string) => {
        setConversations(prev => {
          const safePrev = Array.isArray(prev) ? prev : []
          return safePrev.map(c =>
            c.id === threadId
              ? { ...c, title: newTitle, updatedAt: Date.now() }
              : c
          )
        })
      },

      onDelete: (threadId: string) => {
        setConversations(prev => {
          const safePrev = Array.isArray(prev) ? prev : []
          const filtered = safePrev.filter(c => c.id !== threadId)
          if (activeConversationId === threadId && filtered.length > 0) {
            const first = filtered[0]
            if (first) {
              setActiveConversationId(first.id)
            }
          } else if (filtered.length === 0) {
            setActiveConversationId(null)
          }
          return filtered
        })
      },
    }),
    [conversations, activeConversationId]
  )

  // Convert messages for runtime
  const convertedMessages = useMemo(() => {
    return activeMessages.map(convertMessage)
  }, [activeMessages, convertMessage])

  // Identity converter for already-converted messages
  const identityConverter = useCallback(
    (msg: ThreadMessageLike): ThreadMessageLike => msg,
    []
  )

  // External store runtime
  const runtime = useExternalStoreRuntime({
    messages: convertedMessages,
    isRunning,
    setMessages,
    onNew,
    convertMessage: identityConverter,
    adapters: {
      threadList: threadListAdapter,
    },
  })

  // Storage stats
  const getStorageStats = useCallback(() => {
    const safeConversations = Array.isArray(conversations) ? conversations : []
    const totalMessages = safeConversations.reduce(
      (acc, c) => acc + c.messages.length,
      0
    )
    const sizeBytes = new Blob([JSON.stringify(safeConversations)]).size
    const sizeMB = Math.round((sizeBytes / (1024 * 1024)) * 100) / 100

    return {
      conversationCount: safeConversations.length,
      messageCount: totalMessages,
      sizeMB,
      isNearLimit: sizeMB > MAX_STORAGE_MB * 0.8,
    }
  }, [conversations])

  // Cleanup old conversations
  const cleanupStorage = useCallback(() => {
    const safeConversations = Array.isArray(conversations) ? conversations : []
    const sortedByDate = [...safeConversations].sort(
      (a, b) => b.updatedAt - a.updatedAt
    )
    // Keep only last 10 conversations
    const kept = sortedByDate.slice(0, 10)
    setConversations(kept)
  }, [conversations])

  // Switch to conversation
  const switchToConversation = useCallback((id: string) => {
    setActiveConversationId(id)
  }, [])

  // Create new conversation
  const createNewConversation = useCallback(() => {
    const id = crypto.randomUUID()
    const now = Date.now()
    setConversations(prev => {
      const safePrev = Array.isArray(prev) ? prev : []
      return [
        {
          id,
          title: "New conversation",
          messages: [],
          createdAt: now,
          updatedAt: now,
        },
        ...safePrev,
      ]
    })
    setActiveConversationId(id)
  }, [])

  // Context value
  const contextValue = useMemo<ConversationContextValue>(
    () => ({
      activeConversationId,
      conversations,
      activeMessages,
      switchToConversation,
      createNewConversation,
      getStorageStats,
      cleanupStorage,
      sendMessage: async (text: string) => {
        await onNew({
          content: [{ type: "text", text }],
          role: "user",
        } as any)
      },
    }),
    [
      activeConversationId,
      conversations,
      activeMessages,
      switchToConversation,
      createNewConversation,
      getStorageStats,
      cleanupStorage,
      onNew,
    ]
  )

  // Loading state
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    )
  }

  return (
    <ConversationContext.Provider value={contextValue}>
      <AssistantRuntimeProvider runtime={runtime}>
        {children}
      </AssistantRuntimeProvider>
    </ConversationContext.Provider>
  )
}
