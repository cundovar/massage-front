import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import type { ZodRawShape, z } from "zod";

export type ToolContent = CallToolResult["content"];

interface ToolOptions<Shape extends ZodRawShape> {
  name: string;
  title: string;
  description: string;
  input: Shape;
  /** Lecture seule : l'outil ne modifie rien. */
  readOnly?: boolean;
  /** L'outil supprime ou met en ligne : le client demande confirmation. */
  destructive?: boolean;
  run: (input: z.objectOutputType<Shape, z.ZodTypeAny>) => Promise<unknown | ToolContent>;
}

function isContent(value: unknown): value is ToolContent {
  return Array.isArray(value) && value.length > 0 && value.every((item) => item && typeof item === "object" && "type" in item);
}

export function text(value: unknown): ToolContent {
  return [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }];
}

/** Registers a tool whose errors come back as a readable message instead of a protocol failure. */
export function addTool<Shape extends ZodRawShape>(server: McpServer, options: ToolOptions<Shape>): void {
  server.registerTool(
    options.name,
    {
      title: options.title,
      description: options.description,
      inputSchema: options.input,
      annotations: {
        readOnlyHint: options.readOnly ?? false,
        destructiveHint: options.destructive ?? false,
        openWorldHint: false,
      },
    },
    (async (input: z.objectOutputType<Shape, z.ZodTypeAny>): Promise<CallToolResult> => {
      try {
        const result = await options.run(input);
        return { content: isContent(result) ? result : text(result) };
      } catch (error) {
        return { content: text(error instanceof Error ? error.message : String(error)), isError: true };
      }
    }) as never,
  );
}
