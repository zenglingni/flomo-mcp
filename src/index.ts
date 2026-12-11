#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { FlomoClient } from "./flomo.js";

/**
 * 解析命令行参数
 */
function parseArgs() {
  const args: Record<string, string> = {};
  process.argv.slice(2).forEach((arg: string) => {
    if (arg.startsWith("--")) {
      const [key, value] = arg.slice(2).split("=");
      args[key] = value;
    }
  });
  return args;
}

const args = parseArgs();
const apiUrl = args.flomo_api_url || process.env.FLOMO_API_URL || "";

const server = new Server(
  {
    name: "flomo-mcp",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * 注册所有的工具列表
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "write_note",
        description: "Write note to flomo",
        inputSchema: {
          type: "object",
          properties: {
            content: { type: "string", description: "Text content of the note" },
          },
          required: ["content"],
        },
      },
      {
        name: "search_note",
        description: "Search notes in flomo by keyword",
        inputSchema: {
          type: "object",
          properties: {
            keyword: { type: "string", description: "Keyword to search" },
          },
          required: ["keyword"],
        },
      },
      {
        name: "read_note",
        description: "Read a specific note from flomo by its ID",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "number", description: "The unique ID of the note" },
          },
          required: ["id"],
        },
      },
      {
        name: "delete_note",
        description: "Delete a note in flomo by its ID",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "number", description: "The unique ID of the note" },
          },
          required: ["id"],
        },
      },
    ],
  };
});

/**
 * 处理工具的具体调用逻辑
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: toolArgs } = request.params;

  // 如果没有配置 URL，写入工具会报错，但模拟工具有可能还能跑
  if (name === "write_note" && !apiUrl) {
    throw new Error("flomo API URL not set");
  }

  const flomo = new FlomoClient({ apiUrl });

  try {
    switch (name) {
      case "write_note": {
        const content = toolArgs?.content;
        if (typeof content !== "string" || !content) {
          throw new Error("Content is required");
        }
        const result = await flomo.writeNote({ content });
        return {
          content: [{ type: "text", text: `Write success: ${JSON.stringify(result)}` }],
        };
      }

      case "search_note": {
        const keyword = toolArgs?.keyword;
        if (typeof keyword !== "string" || !keyword) {
          throw new Error("Keyword is required");
        }
        const result = await flomo.searchNote({ keyword });
        return {
          content: [
            { 
              type: "text", 
              text: `Found ${result.total} notes for "${result.keyword}":\n${JSON.stringify(result.data, null, 2)}` 
            }
          ],
        };
      }

      case "read_note": {
        const id = Number(toolArgs?.id);
        if (isNaN(id)) throw new Error("ID must be a valid number");
        
        const note = await flomo.readNote({ id });
        return {
          content: [{ type: "text", text: `Note Details:\n${JSON.stringify(note, null, 2)}` }],
        };
      }

      case "delete_note": {
        const id = Number(toolArgs?.id);
        if (isNaN(id)) throw new Error("ID must be a valid number");

        const result = await flomo.deleteNote({ id });
        return {
          content: [{ type: "text", text: result.message }],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: any) {
    // 统一捕获错误，返回给 MCP 客户端
    return {
      content: [{ type: "text", text: `Execution failed: ${error.message}` }],
      isError: true,
    };
  }
});

/**
 * 启动服务
 */
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});