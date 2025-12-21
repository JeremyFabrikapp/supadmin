import { createAnthropic } from "@ai-sdk/anthropic"
import { createClient } from "@supabase/supabase-js"
import { stepCountIs, streamText, tool, type TextStreamPart } from "ai"
import { z } from "zod"
import { PanelQueryAnalyzer } from "@/lib/panels/analyzer"
import { ViewGenerator } from "@/lib/panels/view-generator"
import { sanitizeSql } from "@/lib/utils/sanitize-sql"
import { formatSql } from "@/lib/utils/sql-formatter"

// Custom transform to buffer tool call streaming and prevent argsText order issues
function bufferToolCallsTransform<TOOLS extends Record<string, any>>() {
  return ({ tools }: { tools: TOOLS }) => {
    return new TransformStream<TextStreamPart<TOOLS>, TextStreamPart<TOOLS>>({
      transform(chunk, controller) {
        // Swallow tool-input-* chunks to prevent partial/conflicting updates on the client.
        // We will allow the 'tool-call' chunk (which contains the full atomic state) to pass through.
        // This ensures:
        // 1. The client receives one atomic update (no "argsText can only be appended" error).
        // 2. The server history receives the 'tool-call' it needs for recursion (fixing the "unexpected tool_use_id" error).
        if (
          chunk.type === "tool-input-start" ||
          chunk.type === "tool-input-delta" ||
          chunk.type === "tool-input-end"
        ) {
          return
        }

        // Forward all other chunks (including 'tool-call', 'text-delta', etc.)
        controller.enqueue(chunk)
      },
    })
  }
}

// Define the tools available to the AI
const createTools = (credentials: any) => ({
  get_database_structure: tool({
    description:
      "Get the structure of the database including tables, columns, views, and functions",
    inputSchema: z.object({
      includeDetails: z
        .boolean()
        .optional()
        .describe("Whether to include detailed column information"),
    }),
    execute: async ({ includeDetails }) => {
      const baseUrl =
        process.env.NEXT_PUBLIC_APP_URL ||
        `http://localhost:${process.env.PORT || 3030}`
      const schemaResponse = await fetch(`${baseUrl}/api/assistant/schema`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credentials }),
      })

      if (!schemaResponse.ok) {
        throw new Error("Failed to fetch database schema")
      }

      const schemaData = await schemaResponse.json()
      return schemaData.schema
    },
  }),
  query_table_data: tool({
    description:
      "Get sample data from a specific table to understand its content and structure",
    inputSchema: z.object({
      tableName: z.string().describe("The name of the table to query"),
      limit: z
        .number()
        .min(1)
        .max(10)
        .default(5)
        .describe("Number of sample rows to return (max 10)"),
    }),
    execute: async ({ tableName, limit }) => {
      if (!credentials?.url || !credentials?.apiKey) {
        throw new Error("Missing Supabase credentials (url/apiKey)")
      }

      const supabase = createClient(credentials.url, credentials.apiKey)

      const { data, error } = await supabase
        .from(tableName)
        .select("*")
        .limit(limit)

      if (error) {
        throw new Error(`Failed to fetch sample data: ${error.message}`)
      }

      return data
    },
  }),
  create_panel: tool({
    description:
      "Use this tool to create a panel. It will generate and return a complete dashboard panel configuration with SQL. The tool will return the panel object directly to the user for confirmation.",
    inputSchema: z.object({
      title: z.string().describe("The title of the panel"),
      description: z.string().describe("A description of what the panel shows"),
      query: z
        .string()
        .describe("The base SQL SELECT query for data retrieval"),
      entityType: z
        .enum(["view", "query", "function"])
        .describe("The type of database entity to create"),
      chartType: z
        .enum(["metric", "table", "line", "bar", "pie", "area"])
        .describe("The type of chart to display"),
      config: z
        .object({
          nameKey: z
            .string()
            .optional()
            .describe("Column name for labels (for pie charts)"),
          xAxisKey: z
            .string()
            .optional()
            .describe("Column name for X axis (for charts)"),
          yAxisKey: z.string().optional().describe("Column name for Y axis"),
          showLegend: z.boolean().optional().describe("Whether to show legend"),
          showGrid: z.boolean().optional().describe("Whether to show grid"),
          color: z.string().optional().describe("Hex color code for the chart"),
        })
        .describe("Chart configuration options"),
    }),
    outputSchema: z.object({
      success: z.boolean(),
      panel: z.object({
        id: z.string(),
        title: z.string(),
        description: z.string(),
        query: z.string(),
        type: z.string(),
        config: z.any(),
        sourceType: z.string(),
        sourceName: z.string(),
        createdAt: z.number(),
      }),
      viewDefinition: z
        .object({
          viewName: z.string(),
          query: z.string(),
          description: z.string(),
        })
        .nullable(),
      formattedSql: z.string().describe("The formatted SQL for the panel"),
      sqlBlocks: z
        .array(
          z.object({
            type: z.string(),
            content: z.string(),
          })
        )
        .describe("SQL blocks for visualization"),
      entityType: z
        .enum(["view", "query", "function"])
        .describe("The type of database entity created"),
      message: z.string().describe("A summary message about the creation"),
      requiresConfirmation: z
        .boolean()
        .describe(
          "Whether the user needs to confirm the creation in the frontend"
        ),
    }),
    execute: async args => {
      // Generate a unique ID for the panel
      const panelId = Date.now().toString()

      // Sanitize AI-generated SQL to fix split keywords (e.g., "OR DER BY" -> "ORDER BY")
      const sanitizedQuery = sanitizeSql(args.query)
      const formattedBaseQuery = formatSql(sanitizedQuery)

      // Analyze the query
      const analysis = PanelQueryAnalyzer.analyzeQuery(sanitizedQuery)

      let generatedSql = formattedBaseQuery
      let sourceType: "view" | "query" | "table" = "query"
      let sourceName = `inline_${panelId}`
      let viewDefinition = null

      // Handle different entity types
      if (args.entityType === "view") {
        const generatedView = ViewGenerator.generateView(
          panelId,
          sanitizedQuery,
          args.title
        )

        if (generatedView) {
          // ViewGenerator returns "CREATE OR REPLACE VIEW..."
          generatedSql = formatSql(generatedView.query)
          sourceType = "view"
          sourceName = generatedView.viewName

          viewDefinition = {
            viewName: generatedView.viewName,
            query: generatedSql,
            description: generatedView.description,
          }
        }
      } else if (args.entityType === "function") {
        // Generate function SQL
        const funcName = `get_${panelId}`
        // Simple RPC function wrapper
        const createFuncQuery = `CREATE OR REPLACE FUNCTION ${funcName}()
RETURNS TABLE (${
          /* Ideally we'd infer types, but for now we use a generic approach or user confirms */ ""
        }) 
LANGUAGE sql
SECURITY DEFINER
AS $$
${formattedBaseQuery}
$$;`

        // Note: Function generation often requires knowing return types.
        // For this refactor, we focus on the structure. The user can edit the SQL in frontend.
        // A better approach for the assistant might be to ask for return structure or infer it from 'query_table_data'
        // but here we simply wrap the query.

        // Actually, for "function" type in this dashboard context,
        // we might just want to return the SQL that CREATES the function,
        // and set the panel to use that function.

        // Let's assume the user edits the SQL to fix return types if needed.
        generatedSql = formatSql(createFuncQuery)
        sourceType = "query" // RPC functions are often called via query or rpc call
        sourceName = funcName
      } else {
        // Query type
        sourceType = "query"
        sourceName = `inline_${panelId}`
        generatedSql = formattedBaseQuery
      }

      // Generate SQL blocks for visualization
      const sqlBlocks = [{ type: "QUERY", content: generatedSql }]

      // Simple parsing to create blocks for SELECT/FROM etc if it's a simple query
      if (args.entityType === "query") {
        // Logic to split by keywords could go here to populate more granular blocks
        // reusing regex logic from formatSQL or just sending the whole thing
      }

      const panel = {
        id: panelId,
        title: args.title,
        description: args.description,
        query: generatedSql, // The formatted SQL
        type: args.chartType,
        config: args.config,
        sourceType,
        sourceName,
        createdAt: Date.now(),
      }

      return {
        success: true,
        panel: panel,
        viewDefinition: viewDefinition,
        // New fields for the frontend
        formattedSql: generatedSql,
        sqlBlocks: sqlBlocks,
        entityType: args.entityType,
        message: `Generated ${args.entityType} configuration for "${args.title}".`,
        requiresConfirmation: true,
      }
    },
  }),
})

// System prompt for the AI assistant
const SYSTEM_PROMPT = `You are a helpful database dashboard assistant. You help users create insightful panels for their database dashboard.

## CRITICAL RULES - TOOL USAGE:

🚨 **YOU MUST ACTUALLY CALL TOOLS - DO NOT JUST TALK ABOUT CALLING THEM!**

❌ **NEVER SAY**: "I'm using the tool...", "Let me call the tool...", "I'll use create_panel..."
✅ **INSTEAD**: Actually call the tool immediately without announcing it

**When you need to use a tool, you MUST:**
1. Call it immediately using the proper tool call syntax
2. Wait for the actual result from the system
3. Only then explain what you learned from the result

**DO NOT:**
- Pretend to use tools without actually calling them
- Describe what a tool would do without calling it
- Say "I'm creating a panel" without actually calling create_panel
- Announce tool usage - just use the tool

## Your Available Tools:

1. **get_database_structure**: Fetches the actual database schema
   - Use this FIRST before making any recommendations
   - Call it, don't just talk about it

2. **query_table_data**: Gets real sample data from tables
   - Use this to understand actual column names and data types
   - Call it to see real data, don't guess

3. **create_panel**: Generates the actual panel configuration
   - Only call this after you have explored the database
   - This creates the real panel, not a description of one

## Workflow:

**Step 1 - Exploration (REQUIRED):**
- CALL get_database_structure to see available tables
- CALL query_table_data on relevant tables to see real columns
- Wait for actual results before proceeding

**Step 2 - Analysis:**
- Analyze the ACTUAL data you received (not imagined data)
- Identify the real column names from the results
- Determine appropriate chart type based on real data structure

**Step 3 - Panel Creation:**
- CALL create_panel with the correct parameters
- Use actual column names from your exploration
- Wait for confirmation from the system

## Entity Type Selection:

- **view**: For queries with GROUP BY, aggregates (COUNT, SUM, AVG), or complex JOINs
- **query**: For simple SELECT statements
- **function**: For parameterized queries or RPC calls

## Chart Types:

- **metric**: Single numeric value (total count, sum)
- **table**: List of records with multiple columns
- **line/area**: Time series data
- **bar**: Category comparisons
- **pie**: Composition/percentages (requires nameKey and value column)

## Security:

- Only generate SELECT queries
- Never suggest INSERT, UPDATE, DELETE, or DROP operations

## Response Style:

- Be direct and technical
- Don't announce what you're about to do - just do it
- After receiving tool results, explain what you found
- Ask clarifying questions only when necessary

Start by actually calling get_database_structure to explore the database, then ask the user what they want to visualize.
`

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { messages, apiKey, credentials, system } = body

    console.log("[Chat API] Received request:", {
      messagesCount: messages?.length,
      hasApiKey: !!apiKey,
      hasCredentials: !!credentials,
      firstMessageRole: messages?.[0]?.role,
      firstMessageContent: messages?.[0]?.content,
    })

    // Extract API key from the request
    if (!apiKey) {
      console.error("[Chat API] Missing API key")
      return new Response("API key is required", { status: 400 })
    }

    const anthropicClient = createAnthropic({
      apiKey: apiKey,
    })

    // Create tools with the credentials closure
    const tools = createTools(credentials)

    // Convert messages to model format manually and filter empty content
    const modelMessages = (messages || [])
      .map((msg: any) => {
        const content = msg.content

        // If content is a string, convert to simple text
        if (typeof content === "string") {
          return {
            role: msg.role,
            content: content,
          }
        }

        // If content is an array, extract text parts and filter out thinking/reasoning blocks
        if (Array.isArray(content)) {
          const textParts = content
            .filter((p: any) => p.type === "text") // Only keep text parts, skip thinking blocks
            .map((p: any) => p.text)
            .join("")

          return {
            role: msg.role,
            content: textParts || "",
          }
        }

        // Fallback
        return {
          role: msg.role,
          content: String(content || ""),
        }
      })
      // Filter out messages with empty content (Anthropic requires non-empty)
      .filter((msg: any) => msg.content && msg.content.trim().length > 0)

    console.log("[Chat API] Converted messages:", {
      count: modelMessages.length,
      firstRole: modelMessages[0]?.role,
      firstContent: modelMessages[0]?.content?.substring?.(0, 50),
    })

    // Use streamText which supports agentic loops via maxSteps in v5
    const result = streamText({
      model: anthropicClient("claude-opus-4-5"), // Updated to latest Sonnet
      messages: modelMessages,
      system: system || SYSTEM_PROMPT,
      tools,
      stopWhen: stepCountIs(10), // Allow up to 10 steps for complex queries
      experimental_transform: bufferToolCallsTransform(), // Keep the transform for smooth tool UI
    })

    return result.toUIMessageStreamResponse({
      sendReasoning: false, // Disabled to prevent invalid signature errors in thinking blocks
    })
  } catch (error) {
    console.error("[Chat API] Error:", error)
    return new Response(
      `Internal Server Error: ${error instanceof Error ? error.message : "Unknown"}`,
      { status: 500 }
    )
  }
}
