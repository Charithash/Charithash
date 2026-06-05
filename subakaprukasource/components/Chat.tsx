"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatMessage, StreamEvent, WireMessage } from "@/lib/types";
import { toolLabel } from "@/lib/prompt";
import Welcome from "@/components/Welcome";
import MessageBubble from "@/components/MessageBubble";
import Composer from "@/components/Composer";
import { SubaMark } from "@/components/icons";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const hasConversation = messages.length > 0;

  const scrollToBottom = useCallback((smooth = true) => {
    bottomRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "end" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || busy) return;

      const history: WireMessage[] = [
        ...messages.map((m) => ({ role: m.role, content: m.text })),
        { role: "user" as const, content: trimmed },
      ];

      const userMsg: ChatMessage = { id: uid(), role: "user", text: trimmed, blocks: [] };
      const assistantMsg: ChatMessage = {
        id: uid(),
        role: "assistant",
        text: "",
        blocks: [],
        pending: true,
        activeTool: null,
      };
      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setBusy(true);

      const assistantId = assistantMsg.id;
      const patch = (fn: (m: ChatMessage) => ChatMessage) =>
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? fn(m) : m)));

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const detail = await res.text().catch(() => "");
          patch((m) => ({
            ...m,
            pending: false,
            activeTool: null,
            text: m.text || `Sorry, I couldn't reach the shop right now. ${detail}`.trim(),
          }));
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        const handle = (evt: StreamEvent) => {
          switch (evt.type) {
            case "text":
              patch((m) => ({ ...m, text: m.text + evt.text, activeTool: null }));
              break;
            case "tool":
              patch((m) => ({ ...m, activeTool: evt.label || toolLabel(evt.name) }));
              break;
            case "products":
              if (evt.products.length)
                patch((m) => ({
                  ...m,
                  activeTool: null,
                  blocks: [...m.blocks, { kind: "products", products: evt.products }],
                }));
              break;
            case "delivery":
              patch((m) => ({
                ...m,
                activeTool: null,
                blocks: [...m.blocks, { kind: "delivery", quote: evt.quote }],
              }));
              break;
            case "checkout":
              patch((m) => ({
                ...m,
                activeTool: null,
                blocks: [...m.blocks, { kind: "checkout", checkout: evt.checkout }],
              }));
              break;
            case "error":
              patch((m) => ({
                ...m,
                activeTool: null,
                text: (m.text ? m.text + "\n\n" : "") + `⚠️ ${evt.message}`,
              }));
              break;
            case "done":
              patch((m) => ({ ...m, pending: false, activeTool: null }));
              break;
          }
        };

        // eslint-disable-next-line no-constant-condition
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let nl: number;
          while ((nl = buffer.indexOf("\n")) >= 0) {
            const raw = buffer.slice(0, nl).trim();
            buffer = buffer.slice(nl + 1);
            if (!raw) continue;
            try {
              handle(JSON.parse(raw) as StreamEvent);
            } catch {
              /* ignore malformed line */
            }
          }
        }
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          patch((m) => ({
            ...m,
            pending: false,
            activeTool: null,
            text:
              m.text ||
              "Aiyo — the connection dropped. Mind trying that again? 🙏",
          }));
        }
      } finally {
        patch((m) => ({ ...m, pending: false, activeTool: null }));
        setBusy(false);
        abortRef.current = null;
      }
    },
    [busy, messages]
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    setBusy(false);
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setBusy(false);
  }, []);

  return (
    <div className="suba-bg flex h-[100dvh] flex-col">
      <Header onReset={reset} hasConversation={hasConversation} />

      <div ref={scrollerRef} className="scroll-area relative flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 pb-40 sm:px-6">
          {!hasConversation ? (
            <Welcome onPick={send} />
          ) : (
            <div className="space-y-6 pt-6">
              {messages.map((m) => (
                <MessageBubble key={m.id} message={m} />
              ))}
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <Composer onSend={send} busy={busy} onStop={stop} compact={hasConversation} />
    </div>
  );
}

function Header({
  onReset,
  hasConversation,
}: {
  onReset: () => void;
  hasConversation: boolean;
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-black/5 bg-cream/70 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <SubaMark className="h-9 w-9" />
          <div className="leading-tight">
            <div className="font-display text-lg font-semibold text-teal-deep">Suba</div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-ink-soft">
              Kapruka shopping companion
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-teal/15 bg-teal-soft/60 px-3 py-1 text-[11px] font-medium text-teal-deep sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-teal" />
            Live catalog
          </span>
          {hasConversation && (
            <button
              onClick={onReset}
              className="rounded-full border border-black/10 bg-white/70 px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:border-terracotta/40 hover:text-terracotta"
            >
              New chat
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
