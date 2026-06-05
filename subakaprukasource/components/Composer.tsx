"use client";

import { useEffect, useRef, useState } from "react";
import { SendIcon, StopIcon } from "@/components/icons";

export default function Composer({
  onSend,
  busy,
  onStop,
  compact,
}: {
  onSend: (text: string) => void;
  busy: boolean;
  onStop: () => void;
  compact: boolean;
}) {
  const [value, setValue] = useState("");
  const taRef = useRef<HTMLTextAreaElement>(null);

  // Auto-grow the textarea.
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "0px";
    ta.style.height = Math.min(ta.scrollHeight, 160) + "px";
  }, [value]);

  const submit = () => {
    const text = value.trim();
    if (!text || busy) return;
    onSend(text);
    setValue("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
      <div className="bg-gradient-to-t from-cream via-cream/90 to-transparent pb-4 pt-8">
        <div className="pointer-events-auto mx-auto w-full max-w-3xl px-4 sm:px-6">
          <div className="flex items-end gap-2 rounded-[1.75rem] border border-black/10 bg-white/90 p-2 pl-4 shadow-lg backdrop-blur-xl transition focus-within:border-teal/40 focus-within:shadow-xl">
            <textarea
              ref={taRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              placeholder={compact ? "Reply to Suba…" : "Ask Suba anything — a gift, flowers, a cake…"}
              className="max-h-40 flex-1 resize-none self-center bg-transparent py-2 text-[15px] leading-relaxed text-ink outline-none placeholder:text-ink-soft/60"
            />
            {busy ? (
              <button
                onClick={onStop}
                aria-label="Stop"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-ink/90 active:scale-95"
              >
                <StopIcon className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={submit}
                disabled={!value.trim()}
                aria-label="Send"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-saffron to-terracotta text-white shadow-sm transition enabled:hover:brightness-105 enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <SendIcon className="h-5 w-5" />
              </button>
            )}
          </div>
          <p className="mt-2 text-center text-[11px] text-ink-soft/70">
            Suba can make mistakes — double-check prices &amp; delivery before you pay. Powered by the
            Kapruka MCP.
          </p>
        </div>
      </div>
    </div>
  );
}
