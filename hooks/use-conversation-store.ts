/**
 * Layer 1: Reusable Conversation Store
 * Pure storage operations with no UI or runtime dependencies
 */

import { useRef, useCallback, useMemo, useEffect } from "react"
import { useProject } from "@/lib/contexts/project-context"
import type { ThreadMessage } from "@assistant-ui/react"

const STORAGE_KEY = "assistant-conversations"
const MAX_CONVERSATIONS = 50
const MAX_MESSAGES_PER_CONVERSATION = 100
const STORAGE_WARNING_THRESHOLD_MB = 4

export interface Conversation {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  messages: ThreadMessage[]
}

interface ConversationsStore {
  conversations: Record<string, Conversation>
  activeConversationId: string | null
  conversationOrder: string[]
}

function generateTitle(messages: ThreadMessage[]): string {
  const firstUserMessage = messages.find(m => m.role === "user")
  if (!firstUserMessage) return "Nouvelle conversation"

  const text = firstUserMessage.content
    .filter((c: any) => c.type === "text")
    .map((c: any) => c.text)
    .join(" ")
    .trim()
    .slice(0, 50)

  return text || "Conversation sans titre"
}

function optimizeMessages(messages: ThreadMessage[]): ThreadMessage[] {
  if (messages.length <= MAX_MESSAGES_PER_CONVERSATION) return messages

  const systemMessages = messages.filter(m => m.role === "system")
  const otherMessages = messages.filter(m => m.role !== "system")

  if (
    otherMessages.length <=
    MAX_MESSAGES_PER_CONVERSATION - systemMessages.length
  ) {
    return messages
  }

  const keepCount = MAX_MESSAGES_PER_CONVERSATION - systemMessages.length
  return [...systemMessages, ...otherMessages.slice(-keepCount)]
}

function cleanupOldConversations(
  conversations: Record<string, Conversation>,
  conversationOrder: string[],
  maxCount: number
): {
  conversations: Record<string, Conversation>
  conversationOrder: string[]
} {
  if (conversationOrder.length <= maxCount) {
    return { conversations, conversationOrder }
  }

  const sortedIds = conversationOrder
    .map(id => ({ id, conv: conversations[id] }))
    .filter(
      (item): item is { id: string; conv: Conversation } =>
        item.conv !== undefined
    )
    .sort((a, b) => b.conv.updatedAt - a.conv.updatedAt)
    .slice(0, maxCount)
    .map(item => item.id)

  const cleanedConversations: Record<string, Conversation> = {}
  sortedIds.forEach(id => {
    if (conversations[id]) {
      cleanedConversations[id] = conversations[id]
    }
  })

  return { conversations: cleanedConversations, conversationOrder: sortedIds }
}

function getStorageSize(data: string): number {
  return new Blob([data]).size
}

/**
 * Reusable conversation storage hook
 * Manages persistence without coupling to runtime or UI
 */
export function useConversationStore() {
  const { projectStorage, isProjectReady } = useProject()
  const storeRef = useRef<ConversationsStore | null>(null)
  const lastProjectReadyRef = useRef<boolean>(false)

  useEffect(() => {
    if (isProjectReady && projectStorage && !lastProjectReadyRef.current) {
      console.log("🔄 Storage became ready - resetting storeRef")
      storeRef.current = null
    }
    lastProjectReadyRef.current = isProjectReady
  }, [isProjectReady, projectStorage])

  const loadFromStorage = useCallback((): ConversationsStore => {
    if (!projectStorage || !isProjectReady) {
      return {
        conversations: {},
        activeConversationId: null,
        conversationOrder: [],
      }
    }

    try {
      const storedData = projectStorage.getItem(STORAGE_KEY, {
        fallbackToGlobal: false,
      })

      if (!storedData) {
        return {
          conversations: {},
          activeConversationId: null,
          conversationOrder: [],
        }
      }

      const parsed = JSON.parse(storedData)

      // Migrate old format (array) to new format
      if (Array.isArray(parsed)) {
        console.log("Migrating old conversation format")
        const conversationId = crypto.randomUUID()
        return {
          conversations: {
            [conversationId]: {
              id: conversationId,
              title: generateTitle(parsed),
              createdAt: Date.now(),
              updatedAt: Date.now(),
              messages: parsed,
            },
          },
          activeConversationId: conversationId,
          conversationOrder: [conversationId],
        }
      }

      return parsed as ConversationsStore
    } catch (error) {
      console.error("Failed to load conversations:", error)
      return {
        conversations: {},
        activeConversationId: null,
        conversationOrder: [],
      }
    }
  }, [projectStorage, isProjectReady])

  const saveToStorage = useCallback(
    (store: ConversationsStore): void => {
      if (!projectStorage || !isProjectReady) return

      try {
        const freshData = loadFromStorage()
        const freshCount = freshData.conversationOrder.length
        const storeCount = store.conversationOrder.length

        if (freshCount > storeCount && storeCount > 0) {
          console.warn(
            `⚠️ Merge safeguard: fresh=${freshCount}, store=${storeCount}`
          )
          const mergedConversations = { ...freshData.conversations }
          Object.entries(store.conversations).forEach(([id, conv]) => {
            mergedConversations[id] = conv
          })
          const mergedOrder = [
            ...new Set([
              ...store.conversationOrder,
              ...freshData.conversationOrder,
            ]),
          ]
          store = {
            ...store,
            conversations: mergedConversations,
            conversationOrder: mergedOrder,
          }
        }

        const cleaned = cleanupOldConversations(
          store.conversations,
          store.conversationOrder,
          MAX_CONVERSATIONS
        )

        const optimizedConversations: Record<string, Conversation> = {}
        Object.entries(cleaned.conversations).forEach(([id, conv]) => {
          optimizedConversations[id] = {
            ...conv,
            messages: optimizeMessages(conv.messages),
          }
        })

        const optimizedStore: ConversationsStore = {
          ...store,
          conversations: optimizedConversations,
          conversationOrder: cleaned.conversationOrder,
        }

        const serialized = JSON.stringify(optimizedStore)
        const sizeInMB = getStorageSize(serialized) / (1024 * 1024)

        if (sizeInMB > STORAGE_WARNING_THRESHOLD_MB) {
          console.warn(`Large storage: ${sizeInMB.toFixed(2)}MB`)
        }

        projectStorage.setItem(STORAGE_KEY, serialized)
      } catch (error) {
        if (error instanceof Error && error.name === "QuotaExceededError") {
          console.error("Storage quota exceeded, attempting emergency cleanup")
          try {
            const emergency = cleanupOldConversations(
              store.conversations,
              store.conversationOrder,
              20
            )
            projectStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({
                ...store,
                conversations: emergency.conversations,
                conversationOrder: emergency.conversationOrder,
              })
            )
          } catch (retryError) {
            console.error("Emergency cleanup failed:", retryError)
          }
        } else {
          console.error("Failed to save conversations:", error)
        }
      }
    },
    [projectStorage, isProjectReady, loadFromStorage]
  )

  const getStore = useCallback((): ConversationsStore => {
    if (!storeRef.current) {
      storeRef.current = loadFromStorage()
    }
    return storeRef.current
  }, [loadFromStorage])

  const updateStore = useCallback(
    (updater: (store: ConversationsStore) => ConversationsStore): void => {
      const currentStore = getStore()
      const newStore = updater(currentStore)
      storeRef.current = newStore
      saveToStorage(newStore)
    },
    [getStore, saveToStorage]
  )

  const createConversation = useCallback(
    (messages: ThreadMessage[] = []): string => {
      storeRef.current = loadFromStorage()
      const newId = crypto.randomUUID()

      updateStore(store => ({
        ...store,
        conversations: {
          ...store.conversations,
          [newId]: {
            id: newId,
            title:
              messages.length > 0
                ? generateTitle(messages)
                : "Nouvelle conversation",
            createdAt: Date.now(),
            updatedAt: Date.now(),
            messages,
          },
        },
        activeConversationId: newId,
        conversationOrder: [newId, ...store.conversationOrder],
      }))

      return newId
    },
    [loadFromStorage, updateStore]
  )

  const updateConversation = useCallback(
    (id: string, messages: ThreadMessage[]): void => {
      updateStore(store => {
        const conv = store.conversations[id]
        if (!conv) return store

        return {
          ...store,
          conversations: {
            ...store.conversations,
            [id]: {
              ...conv,
              messages,
              updatedAt: Date.now(),
              title:
                messages.length > 0 && conv.title === "Nouvelle conversation"
                  ? generateTitle(messages)
                  : conv.title,
            },
          },
        }
      })
    },
    [updateStore]
  )

  const deleteConversation = useCallback(
    (id: string): void => {
      updateStore(store => {
        const { [id]: removed, ...remaining } = store.conversations
        const newOrder = store.conversationOrder.filter(cid => cid !== id)

        return {
          conversations: remaining,
          conversationOrder: newOrder,
          activeConversationId:
            store.activeConversationId === id
              ? newOrder[0] || null
              : store.activeConversationId,
        }
      })
    },
    [updateStore]
  )

  const setActiveConversation = useCallback(
    (id: string | null): void => {
      updateStore(store => ({
        ...store,
        activeConversationId: id,
      }))
    },
    [updateStore]
  )

  const getConversation = useCallback(
    (id: string): Conversation | null => {
      const store = getStore()
      return store.conversations[id] || null
    },
    [getStore]
  )

  const getAllConversations = useCallback((): Conversation[] => {
    const store = getStore()
    return store.conversationOrder
      .map(id => store.conversations[id])
      .filter((conv): conv is Conversation => conv !== undefined)
  }, [getStore])

  const storageStats = useMemo(() => {
    const store = getStore()
    const allConversations = Object.values(store.conversations)

    const messageCount = allConversations.reduce(
      (sum, conv) => sum + conv.messages.length,
      0
    )

    let sizeBytes = 0
    try {
      const serialized = JSON.stringify(store)
      sizeBytes = getStorageSize(serialized)
    } catch (error) {
      console.error("Failed to calculate storage size:", error)
    }

    const sizeMB = sizeBytes / (1024 * 1024)

    return {
      conversationCount: allConversations.length,
      messageCount,
      sizeBytes,
      sizeMB: parseFloat(sizeMB.toFixed(2)),
      isNearLimit: sizeMB > STORAGE_WARNING_THRESHOLD_MB,
    }
  }, [getStore])

  const cleanupStorage = useCallback(() => {
    updateStore(store => {
      const cleaned = cleanupOldConversations(
        store.conversations,
        store.conversationOrder,
        Math.floor(MAX_CONVERSATIONS / 2)
      )
      return {
        ...store,
        conversations: cleaned.conversations,
        conversationOrder: cleaned.conversationOrder,
      }
    })
    return storageStats
  }, [updateStore, storageStats])

  const clearAll = useCallback((): void => {
    if (!projectStorage || !isProjectReady) return
    try {
      projectStorage.removeItem(STORAGE_KEY)
      storeRef.current = null
    } catch (error) {
      console.error("Failed to clear storage:", error)
    }
  }, [projectStorage, isProjectReady])

  return {
    isReady: isProjectReady && !!projectStorage,
    getStore,
    createConversation,
    updateConversation,
    deleteConversation,
    setActiveConversation,
    getConversation,
    getAllConversations,
    storageStats,
    cleanupStorage,
    clearAll,
  }
}
