"use client"

import {
  useState,
  useEffect,
  Component,
  type ReactNode,
  useMemo,
  useRef,
} from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  ThreadPrimitive,
  ComposerPrimitive,
  MessagePrimitive,
} from "@assistant-ui/react"
import { MarkdownTextPrimitive } from "@assistant-ui/react-markdown"
import remarkGfm from "remark-gfm"
import {
  ConversationProvider,
  useConversation,
} from "@/providers/conversation-provider"

const MarkdownText = () => {
  return (
    <MarkdownTextPrimitive
      remarkPlugins={[remarkGfm]}
      className="aui-md"
      components={{
        h1: ({ className, ...props }: any) => (
          <h1
            className="mb-4 mt-6 text-2xl font-semibold tracking-tight first:mt-0"
            {...props}
          />
        ),
        h2: ({ className, ...props }: any) => (
          <h2
            className="mb-3 mt-5 text-xl font-semibold tracking-tight first:mt-0"
            {...props}
          />
        ),
        h3: ({ className, ...props }: any) => (
          <h3
            className="mb-2 mt-4 text-lg font-semibold tracking-tight first:mt-0"
            {...props}
          />
        ),
        p: ({ className, ...props }: any) => (
          <p className="mb-3 leading-relaxed last:mb-0" {...props} />
        ),
        ul: ({ className, ...props }: any) => (
          <ul className="my-3 ml-6 list-disc [&>li]:mt-1 mb-6" {...props} />
        ),
        ol: ({ className, ...props }: any) => (
          <ol className="my-3 ml-6 list-decimal [&>li]:mt-1" {...props} />
        ),
        li: ({ className, ...props }: any) => (
          <li className="leading-relaxed" {...props} />
        ),
        blockquote: ({ className, ...props }: any) => (
          <blockquote
            className="mt-3 border-l-2 border-primary pl-6 italic text-muted-foreground"
            {...props}
          />
        ),
        table: ({ className, ...props }: any) => (
          <div className="my-4 w-full overflow-y-auto rounded-lg border bg-card shadow-sm">
            <table className="w-full text-sm" {...props} />
          </div>
        ),
        thead: ({ className, ...props }: any) => (
          <thead className="border-b bg-muted/40" {...props} />
        ),
        tbody: ({ className, ...props }: any) => (
          <tbody className="divide-y" {...props} />
        ),
        tr: ({ className, ...props }: any) => (
          <tr className="m-0 border-t p-0 even:bg-muted/10" {...props} />
        ),
        th: ({ className, ...props }: any) => (
          <th
            className="px-4 py-3 text-left font-semibold [&[align=center]]:text-center [&[align=right]]:text-right"
            {...props}
          />
        ),
        td: ({ className, ...props }: any) => (
          <td
            className="px-4 py-3 text-left [&[align=center]]:text-center [&[align=right]]:text-right"
            {...props}
          />
        ),
        pre: ({ className, children, ...props }: any) => {
          // Extract code element to check for language
          const codeElement = children?.props
          const match = /language-(\w+)/.exec(codeElement?.className || "")
          const language = match?.[1]

          return (
            <pre className="relative my-4 overflow-hidden rounded-lg border bg-zinc-950 text-zinc-50 dark:bg-zinc-900 dark:border-zinc-800">
              {language && (
                <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/50 px-4 py-2">
                  <span className="text-xs font-medium text-zinc-400 uppercase">
                    {language}
                  </span>
                </div>
              )}
              <div className="overflow-x-auto p-4">{children}</div>
            </pre>
          )
        },
        code: ({ className, inline, children, ...props }: any) => {
          const match = /language-(\w+)/.exec(className || "")
          const language = match?.[1]
          const isSql = language === "sql"

          // Inline code
          if (inline) {
            return (
              <code
                className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold"
                {...props}
              >
                {children}
              </code>
            )
          }

          // Block code (will be wrapped by <pre> above)
          return (
            <code
              className={`text-sm font-mono leading-relaxed ${
                isSql ? "text-blue-300" : "text-zinc-300"
              }`}
              {...props}
            >
              {children}
            </code>
          )
        },
      }}
    />
  )
}
import { useConnectionStore } from "@supadmin/lib/stores"
import { Panel } from "@supadmin/types"
import {
  Bot,
  AlertCircle,
  Sparkles,
  Eye,
  Database,
  History,
  User,
  ArrowUp,
  BarChart3,
  X,
  MessageSquare,
  Plus,
  Maximize2,
  Minimize2,
} from "lucide-react"
import { toast } from "sonner"
import { useCreateView } from "@supadmin/hooks/data-sources"
import { Badge } from "@/components/ui/badge"
import { formatSQL } from "@supadmin/lib/utils"
import { PanelExecutor } from "@supadmin/lib/panels"
import { SupabaseCredentials } from "@supadmin/types"

interface PanelAssistantProps {
  isOpen: boolean
  onOpen?: () => void
  onClose: () => void
  onCreatePanel: (panel: Panel) => void
  initialMessage?: string
}

interface PanelCreationDialogProps {
  panel: Panel | null
  viewDefinition?: {
    viewName: string
    query: string
    description: string
  } | null
  onConfirm: (panel: Panel) => void
  onCancel: () => void
}

interface CreatePanelResult {
  success: boolean
  panel: Panel
  viewDefinition?: {
    viewName: string
    query: string
    description: string
  } | null
  message: string
}

function PanelCreationDialog({
  panel,
  viewDefinition,
  onConfirm,
  onCancel,
}: PanelCreationDialogProps) {
  if (!panel) return null

  const isViewPanel = panel.sourceType === "view" && viewDefinition

  return (
    <Dialog open={!!panel} onOpenChange={() => onCancel()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Create New Panel
            {isViewPanel && (
              <Badge variant="secondary" className="gap-1">
                <Eye className="h-3 w-3" />
                Requires View
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            The AI assistant has suggested a new panel configuration. Review and
            confirm to create it.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Title</label>
              <div className="mt-1 p-2 bg-muted rounded text-sm">
                {panel.title}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Chart Type</label>
              <div className="mt-1 p-2 bg-muted rounded text-sm capitalize">
                {panel.type}
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Description</label>
            <div className="mt-1 p-2 bg-muted rounded text-sm">
              {panel.description}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">SQL Query</label>
            <div className="mt-1 p-2 bg-muted rounded text-sm font-mono text-xs overflow-auto max-h-32 whitespace-pre-wrap">
              {formatSQL(panel.query || "No query specified")}
            </div>
          </div>

          {isViewPanel && (
            <div className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded">
              <div className="flex items-start gap-2">
                <Database className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-blue-900 mb-1">
                    Database View Creation Required
                  </h4>
                  <p className="text-xs text-blue-700 mb-2">
                    This panel uses a complex query that requires creating a
                    database view.
                  </p>
                  <div className="space-y-2">
                    <div>
                      <label className="text-xs font-medium text-blue-900">
                        View Name:
                      </label>
                      <div className="mt-0.5 p-1.5 bg-white rounded text-xs font-mono">
                        {viewDefinition.viewName}
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-blue-900">
                        View SQL:
                      </label>
                      <div className="mt-0.5 p-1.5 bg-white rounded text-xs font-mono overflow-auto max-h-24 whitespace-pre-wrap">
                        {formatSQL(viewDefinition.query)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {panel.config && (
            <div>
              <label className="text-sm font-medium">Chart Configuration</label>
              <div className="mt-1 p-2 bg-muted rounded text-sm">
                <pre className="text-xs">
                  {JSON.stringify(panel.config, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-2 pt-4">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={() => onConfirm(panel)}>
            {isViewPanel ? "Create View & Panel" : "Create Panel"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Error details dialog
function PanelErrorDialog({
  error,
  panel,
  onRetry,
  onAskAgentToFix,
  onCancel,
}: {
  error: string
  panel: Panel
  onRetry: () => void
  onAskAgentToFix: () => void
  onCancel: () => void
}) {
  return (
    <Dialog open={!!error} onOpenChange={() => onCancel()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            Query Validation Failed
          </DialogTitle>
          <DialogDescription>
            The panel query contains errors that need to be fixed before
            creation.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Panel</label>
            <div className="mt-1 p-2 bg-muted rounded text-sm">
              {panel.title}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Error Details</label>
            <div className="mt-1 p-3 bg-destructive/10 border border-destructive/20 rounded text-sm text-destructive font-mono">
              {error}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">SQL Query</label>
            <div className="mt-1 p-2 bg-muted rounded text-sm font-mono text-xs overflow-auto max-h-32 whitespace-pre-wrap">
              {formatSQL(panel.query || "No query specified")}
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-4">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="outline" onClick={onRetry}>
            Try Again
          </Button>
          <Button onClick={onAskAgentToFix}>Ask Agent to Fix Error</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Error boundary to catch streaming errors
class AssistantErrorBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode; fallback?: ReactNode }) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: unknown) {
    console.error("AssistantErrorBoundary caught error:", error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="p-4 text-center text-muted-foreground">
            <AlertCircle className="h-8 w-8 mx-auto mb-2 text-amber-500" />
            <p className="text-sm">
              Streaming error occurred. Please try again.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => this.setState({ hasError: false, error: null })}
            >
              Retry
            </Button>
          </div>
        )
      )
    }

    return this.props.children
  }
}

// Safe tool call renderer
function SafeToolCallRenderer({
  part,
  index,
  onPanelCreated,
}: {
  part: {
    toolName?: string
    toolCallId?: string
    result?: unknown
    args?: unknown
  }
  index: number
  onPanelCreated: (panel: CreatePanelResult) => void
}) {
  const [showResult, setShowResult] = useState(false)

  try {
    const toolName = part.toolName
    const result = part.result as
      | CreatePanelResult
      | { error?: unknown }
      | undefined
    const hasError = result && typeof result === "object" && "error" in result

    if (
      toolName === "create_panel" &&
      result &&
      !hasError &&
      "panel" in result
    ) {
      const panelResult = result as CreatePanelResult
      return (
        <div
          key={part.toolCallId || index}
          className="mb-4 mt-2 overflow-hidden rounded-xl border bg-card shadow-sm animate-in fade-in zoom-in-95 duration-300"
        >
          <div className="border-b bg-muted/40 p-3 flex items-center gap-2">
            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-3 w-3 text-primary" />
            </div>
            <span className="text-sm font-medium">Panel Suggested</span>
          </div>
          <div className="p-4">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h4 className="font-semibold text-base mb-1">
                  {panelResult.panel.title}
                </h4>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {panelResult.panel.description}
                </p>
              </div>
              <Badge variant="outline" className="capitalize shrink-0">
                {panelResult.panel.type}
              </Badge>
            </div>
            <Button
              size="sm"
              className="w-full"
              onClick={() => onPanelCreated(panelResult)}
            >
              Review & Create Panel
            </Button>
          </div>
        </div>
      )
    }

    // Generic tool display
    return (
      <div key={part.toolCallId || index} className="mb-2 text-xs group">
        <div className="flex items-center gap-2">
          <div
            className={`w-1 h-1 rounded-full ${hasError ? "bg-destructive" : result ? "bg-green-500" : "bg-blue-500 animate-pulse"}`}
          />
          <span className="font-mono opacity-70">{toolName}</span>
          {result && (
            <button
              onClick={() => setShowResult(!showResult)}
              className="opacity-0 group-hover:opacity-100 transition-opacity px-1.5 py-0.5 rounded bg-muted hover:bg-accent text-[10px]"
            >
              {showResult ? "Hide details" : "Show details"}
            </button>
          )}
        </div>

        {hasError && (
          <div className="mt-1 ml-3 text-destructive">Error executing tool</div>
        )}

        {showResult && result && (
          <div className="mt-1 ml-3">
            <pre className="p-2 bg-muted/50 rounded text-[10px] overflow-auto max-h-40 border font-mono">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    )
  } catch {
    return null
  }
}

// Store message content type
interface StoredMessageContent {
  type: string
  text?: string
  toolName?: string
  toolCallId?: string
  args?: unknown
  result?: unknown
}

// Welcome screen component
function AssistantWelcomeScreen({
  onSuggestionClick,
}: {
  onSuggestionClick: (text: string) => void
}) {
  return (
    <div className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto p-6 animate-in fade-in zoom-in-95 duration-500">
      <div className="mb-6 p-4 bg-primary/10 rounded-full">
        <Bot className="h-8 w-8 text-primary" />
      </div>

      <h2 className="text-2xl font-semibold mb-2 text-center tracking-tight">
        Panel Assistant
      </h2>
      <p className="text-muted-foreground text-center mb-8 max-w-md">
        I can help you create visualizations, generate SQL queries, and analyze
        your data.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full mb-8">
        <div className="p-4 bg-card hover:bg-accent/50 transition-colors border rounded-xl shadow-sm cursor-default">
          <div className="flex items-center gap-2 mb-2 text-primary">
            <BarChart3 className="h-4 w-4" />
            <span className="font-medium text-sm">Visualizations</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Create charts, tables, and metrics from your data.
          </p>
        </div>
        <div className="p-4 bg-card hover:bg-accent/50 transition-colors border rounded-xl shadow-sm cursor-default">
          <div className="flex items-center gap-2 mb-2 text-primary">
            <Database className="h-4 w-4" />
            <span className="font-medium text-sm">SQL Generation</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Automatically write complex queries for your needs.
          </p>
        </div>
      </div>

      <div className="w-full space-y-3">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider text-center">
          Suggested Queries
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {[
            "Show me sales trends over time",
            "Summary table of recent orders",
            "Pie chart of product categories",
            "Analyze database structure",
          ].map(suggestion => (
            <button
              key={suggestion}
              onClick={() => onSuggestionClick(suggestion)}
              className="text-left px-4 py-2.5 bg-muted/40 hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary/20 rounded-lg text-sm transition-all flex items-center justify-between group"
            >
              <span className="truncate">{suggestion}</span>
              <ArrowUp className="h-3 w-3 opacity-0 group-hover:opacity-100 rotate-45 transition-all" />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// Chat content component
function AssistantChatContent({
  onPanelCreated,
  initialMessage,
}: {
  onPanelCreated: (panel: CreatePanelResult) => void
  initialMessage?: string
}) {
  const { getStorageStats, cleanupStorage, activeMessages, sendMessage } =
    useConversation()
  const stats = getStorageStats()
  const lastSentMessage = useRef<string>("")

  // Send initial message if present and different from last sent
  useEffect(() => {
    if (initialMessage && initialMessage !== lastSentMessage.current) {
      lastSentMessage.current = initialMessage
      sendMessage(initialMessage)
    }
  }, [initialMessage, sendMessage])

  // Get tool calls from the last assistant message
  const lastToolCalls = useMemo(() => {
    const assistantMessages = activeMessages.filter(m => m.role === "assistant")
    const lastMsg = assistantMessages[assistantMessages.length - 1]

    if (!lastMsg || !Array.isArray(lastMsg.content)) return []

    return (lastMsg.content as StoredMessageContent[])
      .filter(
        (
          p
        ): p is StoredMessageContent & {
          toolName: string
          toolCallId: string
        } => p.type === "tool-call" && !!p.toolName && !!p.toolCallId
      )
      .map(p => ({
        toolName: p.toolName,
        toolCallId: p.toolCallId,
        args: p.args,
        result: p.result,
      }))
  }, [activeMessages])

  return (
    <div className="h-full flex flex-col">
      {/* Storage warning */}
      {stats.isNearLimit && (
        <div className="bg-yellow-50 dark:bg-yellow-950/30 border-b border-yellow-200 dark:border-yellow-800 px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs">
            <span>⚠️</span>
            <span className="text-yellow-800 dark:text-yellow-200">
              Storage: {stats.sizeMB}MB ({stats.conversationCount} conv,{" "}
              {stats.messageCount} msg)
            </span>
          </div>
          <button
            onClick={() => {
              cleanupStorage()
              toast.success("Cleanup done!")
            }}
            className="px-2 py-1 text-xs bg-yellow-200 dark:bg-yellow-800 hover:bg-yellow-300 dark:hover:bg-yellow-700 rounded"
          >
            Cleanup
          </button>
        </div>
      )}

      <ThreadPrimitive.Root className="h-full flex flex-col">
        <ThreadPrimitive.Viewport className="flex-1 overflow-y-auto p-4">
          <ThreadPrimitive.Messages
            components={{
              UserMessage: UserMessage,
              AssistantMessage: AssistantMessage,
            }}
          />
          {/* Render tool calls from the last assistant message */}
          <ToolCallsRenderer
            toolCalls={lastToolCalls}
            onPanelCreated={onPanelCreated}
          />
          <ThreadPrimitive.Empty>
            <AssistantWelcomeScreen onSuggestionClick={sendMessage} />
          </ThreadPrimitive.Empty>
        </ThreadPrimitive.Viewport>

        <div className="p-4 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <ComposerPrimitive.Root className="flex gap-2 relative items-end">
            <ComposerPrimitive.Input
              placeholder="Ask about your database or request a new panel..."
              className="flex-1 px-4 py-3 bg-muted/50 border-0 ring-1 ring-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary pr-12 resize-none min-h-[48px] max-h-[200px]"
              autoFocus={true}
              rows={1}
            />
            <div className="absolute right-2 bottom-2">
              <ComposerPrimitive.Send asChild>
                <Button size="icon" className="h-8 w-8 rounded-lg">
                  <ArrowUp className="h-4 w-4" />
                </Button>
              </ComposerPrimitive.Send>
            </div>
          </ComposerPrimitive.Root>
        </div>
      </ThreadPrimitive.Root>
    </div>
  )
}

// History sidebar content
function HistorySidebarContent() {
  const {
    conversations,
    activeConversationId,
    switchToConversation,
    createNewConversation,
  } = useConversation()
  const safeConversations = Array.isArray(conversations) ? conversations : []

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-4 px-2">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider text-xs">
          Conversations
        </h3>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={createNewConversation}
          title="New conversation"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-1">
        <Button
          variant="secondary"
          className="w-full justify-start text-xs font-normal mb-2"
          onClick={createNewConversation}
        >
          <Plus className="mr-2 h-3 w-3" />
          New conversation
        </Button>

        {safeConversations.length === 0 ? (
          <div className="text-xs text-muted-foreground text-center py-8 bg-muted/30 rounded-lg border border-dashed">
            No history yet
          </div>
        ) : (
          safeConversations.map(conv => (
            <button
              key={conv.id}
              onClick={() => switchToConversation(conv.id)}
              className={`w-full text-left p-2.5 rounded-lg text-sm transition-all group relative border ${
                conv.id === activeConversationId
                  ? "bg-primary/5 border-primary/20 text-foreground shadow-sm"
                  : "bg-transparent border-transparent hover:bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 shrink-0 opacity-50" />
                <span className="truncate flex-1 font-medium">
                  {conv.title || "New Chat"}
                </span>
              </div>
              <div className="text-[10px] text-muted-foreground pl-6 mt-0.5 opacity-70">
                {conv.messages.length} message
                {conv.messages.length > 1 ? "s" : ""}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}

// User message component
function UserMessage() {
  return (
    <div className="flex justify-end mb-6 items-end gap-2 group">
      <div className="max-w-[80%] rounded-2xl rounded-tr-sm px-4 py-2.5 bg-primary text-primary-foreground shadow-sm">
        <MessagePrimitive.Parts components={{ Text: MarkdownText }} />
      </div>
      <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center border shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <User className="h-4 w-4 text-muted-foreground" />
      </div>
    </div>
  )
}

// Simple assistant message component
function AssistantMessage() {
  return (
    <div className="flex justify-start mb-6 items-start gap-3">
      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0 mt-1">
        <Bot className="h-4 w-4 text-primary" />
      </div>
      <div className="max-w-[80%] rounded-2xl rounded-tl-sm px-4 py-2.5 bg-muted/50 border shadow-sm text-foreground">
        <MessagePrimitive.Parts components={{ Text: MarkdownText }} />
      </div>
    </div>
  )
}

// Tool calls renderer component
function ToolCallsRenderer({
  toolCalls,
  onPanelCreated,
}: {
  toolCalls: Array<{
    toolName: string
    toolCallId: string
    args: unknown
    result?: unknown
  }>
  onPanelCreated: (panel: CreatePanelResult) => void
}) {
  if (toolCalls.length === 0) return null

  return (
    <div className="px-4 mb-4">
      {toolCalls.map((toolCall, index) => (
        <SafeToolCallRenderer
          key={toolCall.toolCallId || index}
          part={{
            toolName: toolCall.toolName,
            toolCallId: toolCall.toolCallId,
            args: toolCall.args,
            result: toolCall.result,
          }}
          index={index}
          onPanelCreated={onPanelCreated}
        />
      ))}
    </div>
  )
}

function MinimizedAssistant({ onOpen }: { onOpen?: () => void }) {
  const { activeMessages } = useConversation()
  const lastMessage = useMemo(() => {
    if (activeMessages.length === 0) return null
    const last = activeMessages[activeMessages.length - 1]
    if (!last) return null
    if (typeof last.content === "string") return last.content
    if (Array.isArray(last.content)) {
      const textPart = last.content.find((p: any) => p.type === "text")
      return textPart ? textPart.text : "..."
    }
    return "..."
  }, [activeMessages])

  return (
    <div
      onClick={onOpen}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[400px] max-w-[90vw] h-12 bg-background border rounded-full shadow-lg z-50 flex items-center px-4 gap-3 cursor-pointer hover:bg-accent/50 transition-all animate-in slide-in-from-bottom-5 fade-in group"
    >
      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 group-hover:bg-primary/20 transition-colors">
        <Bot className="h-4 w-4 text-primary" />
      </div>
      <span className="text-sm text-muted-foreground truncate flex-1">
        {lastMessage || "Ask me anything..."}
      </span>
      <div className="h-8 w-8 rounded-full hover:bg-muted flex items-center justify-center transition-colors">
        <Maximize2 className="h-4 w-4 text-muted-foreground" />
      </div>
    </div>
  )
}

function PanelAssistantContent({
  isOpen,
  onOpen,
  onClose,
  handlePanelCreated,
  initialMessage,
  showHistory,
  setShowHistory,
  apiKey,
  isConnected,
}: any) {
  const [isExpanded, setIsExpanded] = useState(false)

  // If not open, render minimized view
  if (!isOpen) {
    return <MinimizedAssistant onOpen={onOpen} />
  }

  // Helper to render content inside the docked window
  const renderContent = () => {
    return (
      <div className="flex-1 overflow-hidden flex h-full">
        {showHistory && (
          <div className="w-48 border-r bg-muted/50 overflow-y-auto p-2">
            <HistorySidebarContent />
          </div>
        )}
        <div className="flex-1 h-full overflow-hidden">
          <AssistantErrorBoundary>
            <AssistantChatContent
              onPanelCreated={handlePanelCreated}
              initialMessage={initialMessage}
            />
          </AssistantErrorBoundary>
        </div>
      </div>
    )
  }

  if (isExpanded) {
    return (
      <Dialog
        open={true}
        onOpenChange={open => {
          if (!open) {
            setIsExpanded(false)
            // Optional: You might want to close the whole assistant here if clicking outside
            // onClose()
          }
        }}
      >
        <DialogContent className="max-w-4xl h-[80vh] flex flex-col p-0 overflow-hidden [&>button]:hidden">
          <div className="flex items-center justify-between p-4 border-b bg-muted/10">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                <Bot className="h-4 w-4 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-base font-semibold">
                  Panel Assistant
                </DialogTitle>
                <DialogDescription className="text-xs mt-0.5">
                  AI-powered dashboard creator
                </DialogDescription>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant={showHistory ? "secondary" : "ghost"}
                size="sm"
                className="h-8"
                onClick={() => setShowHistory(!showHistory)}
              >
                <History className="h-4 w-4 mr-2" />
                History
              </Button>
              <div className="w-px h-4 bg-border mx-1" />
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setIsExpanded(false)}
                title="Minimize to Dock"
              >
                <Minimize2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={onClose}
                title="Close"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="flex-1 overflow-hidden relative bg-card">
            {renderContent()}
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[600px] max-w-[95vw] h-[500px] bg-background border rounded-xl shadow-2xl z-50 flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b bg-muted/30">
        <div className="flex items-center gap-2 font-medium text-sm">
          <Bot className="h-4 w-4 text-blue-500" />
          AI Assistant
        </div>
        <div className="flex items-center gap-1">
          {apiKey && isConnected && (
            <>
              <Button
                variant={showHistory ? "secondary" : "ghost"}
                size="icon"
                className="h-7 w-7"
                onClick={() => setShowHistory(!showHistory)}
                title={showHistory ? "Hide history" : "Show history"}
              >
                <History className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setIsExpanded(true)}
                title="Expand view"
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
            </>
          )}
          <div className="w-px h-3 bg-border mx-1" />
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden relative bg-card">
        {renderContent()}
      </div>
    </div>
  )
}

// Manager component that has access to conversation context
function PanelAssistantManager({
  isOpen,
  onOpen,
  onClose,
  onCreatePanel,
  initialMessage,
  showHistory,
  setShowHistory,
  apiKey,
  isConnected,
  credentials,
}: {
  isOpen: boolean
  onOpen?: () => void
  onClose: () => void
  onCreatePanel: (panel: Panel) => void
  initialMessage?: string
  showHistory: boolean
  setShowHistory: (show: boolean) => void
  apiKey: string
  isConnected: boolean
  credentials?: SupabaseCredentials | null
}) {
  const [pendingPanel, setPendingPanel] = useState<Panel | null>(null)
  const [pendingViewDefinition, setPendingViewDefinition] = useState<{
    viewName: string
    query: string
    description: string
  } | null>(null)
  const [validationError, setValidationError] = useState<{
    error: string
    panel: Panel
  } | null>(null)

  const { mutate: createView } = useCreateView()
  const { sendMessage } = useConversation()

  const handleRetryValidation = () => {
    if (validationError) {
      setValidationError(null)
      // Re-run validation
      handleConfirmPanel(validationError.panel)
    }
  }

  const handleAskAgentToFix = () => {
    if (validationError) {
      sendMessage(
        `I tried to create the panel but the query failed with error: ${validationError.error}. Please correct the query.`
      )
      setValidationError(null)
      setPendingPanel(null)
      setPendingViewDefinition(null)
    }
  }

  const handlePanelCreated = (panelData: CreatePanelResult) => {
    const viewDefinition = panelData.viewDefinition || null
    const { id: _existingId, ...panelWithoutId } = panelData.panel
    const panel: Panel = {
      ...panelWithoutId,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    }
    setPendingPanel(panel)
    setPendingViewDefinition(viewDefinition)
  }

  const handleConfirmPanel = async (panel: Panel) => {
    try {
      // 1. Validate query first if it's a direct query panel
      if (!pendingViewDefinition && credentials) {
        const toastId = toast.loading("Validating query...")
        const result = await PanelExecutor.executePanel(panel, credentials)

        if (result.error) {
          toast.dismiss(toastId)
          toast.error("Query validation failed")
          // Show error dialog instead of auto-sending message
          setValidationError({
            error: result.error,
            panel: panel,
          })
          return // Stop creation
        }
        toast.dismiss(toastId)
      }

      // 2. Create view if needed
      if (pendingViewDefinition) {
        toast.info(`Creating view: ${pendingViewDefinition.viewName}`)
        await new Promise<void>((resolve, reject) => {
          createView(
            {
              viewName: pendingViewDefinition.viewName,
              query: pendingViewDefinition.query,
              description: pendingViewDefinition.description,
              force: false,
            },
            {
              onSuccess: () => {
                toast.success(`View ${pendingViewDefinition.viewName} created`)
                resolve()
              },
              onError: (error: Error) => {
                if (error?.message?.includes("already exists")) {
                  toast.warning("View already exists")
                  resolve()
                } else {
                  // toast.error(`Failed to create view: ${error?.message}`)
                  reject(error)
                }
              },
            }
          )
        })
        await new Promise(resolve => setTimeout(resolve, 1000))
      }

      // 3. Create panel
      onCreatePanel(panel)
      setPendingPanel(null)
      setPendingViewDefinition(null)
      toast.success("Panel created!")

      // Feed success back to chat
      sendMessage(
        `Successfully created panel "${panel.title}"${pendingViewDefinition ? ` and view "${pendingViewDefinition.viewName}"` : ""}.`
      )
    } catch (error: any) {
      console.error("Failed to create panel:", error)
      toast.error(`Failed to create panel: ${error.message}`)

      // Feed error back to chat so the AI can correct it
      sendMessage(
        `Failed to create panel/view. Error: ${error.message}. Please fix the query or view definition.`
      )
    }
  }

  return (
    <>
      <PanelAssistantContent
        isOpen={isOpen}
        onOpen={onOpen}
        onClose={onClose}
        handlePanelCreated={handlePanelCreated}
        initialMessage={initialMessage}
        showHistory={showHistory}
        setShowHistory={setShowHistory}
        apiKey={apiKey}
        isConnected={isConnected}
      />

      <PanelCreationDialog
        panel={pendingPanel}
        viewDefinition={pendingViewDefinition}
        onConfirm={handleConfirmPanel}
        onCancel={() => {
          setPendingPanel(null)
          setPendingViewDefinition(null)
          sendMessage("Panel creation cancelled by user.")
        }}
      />

      <PanelErrorDialog
        error={validationError?.error || ""}
        panel={validationError?.panel || ({} as Panel)}
        onRetry={handleRetryValidation}
        onAskAgentToFix={handleAskAgentToFix}
        onCancel={() => setValidationError(null)}
      />
    </>
  )
}

export function PanelAssistant({
  isOpen,
  onOpen,
  onClose,
  onCreatePanel,
  initialMessage,
}: PanelAssistantProps) {
  const [apiKey, setApiKey] = useState<string>("")
  const [isApiKeyLoading, setIsApiKeyLoading] = useState(true)
  const [showHistory, setShowHistory] = useState(false)

  const { credentials: dbCredentials, isConnected } = useConnectionStore()

  useEffect(() => {
    const storedApiKey = localStorage.getItem("ai-api-key")
    if (storedApiKey) {
      setApiKey(storedApiKey)
    }
    setIsApiKeyLoading(false)
  }, [])

  const databaseCredentials = dbCredentials
    ? {
        url: dbCredentials.url,
        apiKey: dbCredentials.apiKey,
        keyType: dbCredentials.keyType,
        dbPassword: dbCredentials.dbPassword,
        dbConnectionString: dbCredentials.dbConnectionString,
      }
    : null

  if (isApiKeyLoading) return null

  // If not ready, handle expanded/minimized states for alerts
  if (!apiKey || !isConnected) {
    if (isOpen) {
      return (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[600px] max-w-[95vw] h-auto bg-background border rounded-xl shadow-2xl z-50 flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300">
          <div className="flex items-center justify-between p-3 border-b bg-muted/30">
            <div className="flex items-center gap-2 font-medium text-sm">
              <Bot className="h-4 w-4 text-blue-500" />
              AI Assistant
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="p-6 flex flex-col gap-4">
            <Alert className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-700">
                {!apiKey
                  ? "Configure your AI API key in Settings first."
                  : "Connect to your database first."}
              </AlertDescription>
            </Alert>
            <div className="flex justify-end">
              <Button
                onClick={() => {
                  onClose()
                  window.location.href = "/dashboard/settings"
                }}
              >
                {!apiKey ? "Go to Settings" : "Connect Database"}
              </Button>
            </div>
          </div>
        </div>
      )
    }

    return (
      <div
        onClick={onOpen}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[300px] h-10 bg-amber-50 border border-amber-200 rounded-full shadow-lg z-50 flex items-center justify-center gap-2 cursor-pointer hover:bg-amber-100 text-amber-800 text-sm font-medium transition-all animate-in slide-in-from-bottom-5 fade-in"
      >
        <AlertCircle className="h-4 w-4" />
        <span>Setup AI Assistant</span>
      </div>
    )
  }

  // If connected, render the assistant with content (Expanded or Minimized handled by Inner)
  return (
    <ConversationProvider
      apiKey={apiKey}
      credentials={isConnected ? databaseCredentials : undefined}
    >
      <PanelAssistantManager
        isOpen={isOpen}
        onOpen={onOpen}
        onClose={onClose}
        onCreatePanel={onCreatePanel}
        initialMessage={initialMessage}
        showHistory={showHistory}
        setShowHistory={setShowHistory}
        apiKey={apiKey}
        isConnected={isConnected}
        credentials={databaseCredentials}
      />
    </ConversationProvider>
  )
}
