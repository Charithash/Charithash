import Anthropic from "@anthropic-ai/sdk";
import { SYSTEM_PROMPT, toolLabel } from "@/lib/prompt";
import { extractProducts, extractDelivery, extractCheckout } from "@/lib/parse";
import type { StreamEvent, WireMessage } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-4-8";
const MCP_URL = process.env.KAPRUKA_MCP_URL || "https://mcp.kapruka.com/mcp";
const MCP_BETA = "mcp-client-2025-11-20";

/** Encode one StreamEvent as an NDJSON line. */
function line(evt: StreamEvent): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(evt) + "\n");
}

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  let body: { messages?: WireMessage[] };
  try {
    body = await req.json();
  } catch {
    return new Response("Invalid request body", { status: 400 });
  }

  const incoming = (body.messages ?? [])
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-24); // keep context bounded

  if (incoming.length === 0) {
    return new Response("No messages provided", { status: 400 });
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (evt: StreamEvent) => controller.enqueue(line(evt));

      if (!apiKey) {
        send({
          type: "error",
          message:
            "The server is missing its ANTHROPIC_API_KEY. Add it in your Vercel project settings (or .env.local) and redeploy.",
        });
        send({ type: "done" });
        controller.close();
        return;
      }

      const client = new Anthropic({ apiKey });

      // The model+MCP loop is stateful within a turn: server-side MCP tool use
      // may pause (`pause_turn`) and need to be resumed. We carry the assistant
      // content forward across resumes.
      const messages: Anthropic.Beta.Messages.BetaMessageParam[] = incoming.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const emittedToolResults = new Set<string>();

      try {
        let guard = 0;
        while (guard++ < 8) {
          const runner = client.beta.messages.stream({
            model: MODEL,
            max_tokens: 8192,
            betas: [MCP_BETA],
            system: SYSTEM_PROMPT,
            thinking: { type: "adaptive" },
            messages,
            mcp_servers: [{ type: "url", name: "kapruka", url: MCP_URL }],
          });

          for await (const event of runner) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta" &&
              event.delta.text
            ) {
              send({ type: "text", text: event.delta.text });
            } else if (
              event.type === "content_block_start" &&
              event.content_block.type === "mcp_tool_use"
            ) {
              const name = event.content_block.name || "tool";
              send({ type: "tool", name, label: toolLabel(name) });
            } else if (
              event.type === "content_block_start" &&
              event.content_block.type === "mcp_tool_result"
            ) {
              emitFromToolResult(event.content_block, send, emittedToolResults);
            }
          }

          const final = await runner.finalMessage();

          // Backstop: parse any tool results we didn't catch via streaming.
          for (const block of final.content) {
            if (block.type === "mcp_tool_result") {
              emitFromToolResult(block, send, emittedToolResults);
            }
          }

          if (final.stop_reason === "pause_turn") {
            // Resume: feed the assistant content back and continue the loop.
            messages.push({ role: "assistant", content: final.content });
            continue;
          }
          break;
        }
      } catch (err) {
        const message =
          err instanceof Anthropic.APIError
            ? `Kapruka assistant hiccup (${err.status ?? "?"}): ${err.message}`
            : err instanceof Error
              ? err.message
              : "Something went wrong talking to the assistant.";
        send({ type: "error", message });
      }

      send({ type: "done" });
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

/** Pull display text out of an mcp_tool_result content block and emit cards. */
function emitFromToolResult(
  block: Anthropic.Beta.Messages.BetaMCPToolResultBlock,
  send: (evt: StreamEvent) => void,
  emitted: Set<string>
) {
  const id = block.tool_use_id;
  if (id && emitted.has(id)) return;
  if (id) emitted.add(id);
  if (block.is_error) return;

  const text = textFromContent(block.content);
  if (!text) return;

  const products = extractProducts(text);
  if (products.length) {
    send({ type: "products", products });
    return; // a result is either a product listing OR delivery/checkout
  }

  const checkout = extractCheckout(text);
  if (checkout) {
    send({ type: "checkout", checkout });
    return;
  }

  const delivery = extractDelivery(text);
  if (delivery) {
    send({ type: "delivery", quote: delivery });
  }
}

/** mcp_tool_result content is a string or an array of text blocks. */
function textFromContent(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((c) =>
        c && typeof c === "object" && "text" in c ? String((c as { text: unknown }).text ?? "") : ""
      )
      .join("\n");
  }
  return "";
}
