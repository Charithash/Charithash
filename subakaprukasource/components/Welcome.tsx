"use client";

import { SubaMark, SparkIcon } from "@/components/icons";

const SUGGESTIONS: { emoji: string; title: string; prompt: string; sub?: string }[] = [
  {
    emoji: "🎁",
    title: "Find a birthday gift",
    sub: "for my mum, under Rs. 5,000",
    prompt: "Help me find a thoughtful birthday gift for my mum, budget around Rs. 5,000.",
  },
  {
    emoji: "💐",
    title: "Send flowers to Colombo",
    sub: "with delivery this week",
    prompt: "I want to send a nice bouquet of flowers to Colombo this week. What are my options and what's the delivery cost?",
  },
  {
    emoji: "🍰",
    title: "Order a cake",
    sub: "chocolate, for a celebration",
    prompt: "I'd like to order a chocolate cake for a celebration. Show me a few good ones.",
  },
  {
    emoji: "🇱🇰",
    title: "Tanglish welikande",
    sub: "mata gift ekak hoyanna",
    prompt: "Mata yaaluwekuta unusual gift ekak ganna ona. Rs. 3000 wage. Mokakda thiyenne?",
  },
];

export default function Welcome({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="flex min-h-[78dvh] flex-col items-center justify-center py-10 text-center">
      <div className="animate-rise">
        <SubaMark className="mx-auto h-16 w-16 text-2xl" />
      </div>

      <h1 className="animate-rise mt-6 font-display text-4xl font-semibold leading-tight text-teal-deep sm:text-5xl">
        Ayubowan! I&apos;m Suba 🌸
      </h1>
      <p className="animate-rise mx-auto mt-3 max-w-md text-balance text-[15px] leading-relaxed text-ink-soft sm:text-base">
        Your friendly shopping companion for{" "}
        <span className="font-medium text-terracotta">Kapruka</span>. Tell me what you&apos;re
        looking for — a gift, flowers, a cake, anything — and I&apos;ll find it, quote delivery, and
        take you to checkout. In English, සිංහලෙන්, or Tanglish.
      </p>

      <div className="animate-rise mt-9 grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s.title}
            onClick={() => onPick(s.prompt)}
            className="group flex items-center gap-3 rounded-2xl border border-black/5 bg-white/70 p-4 text-left shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-teal/30 hover:bg-white hover:shadow-md"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cream-deep text-xl transition group-hover:scale-110">
              {s.emoji}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-ink">{s.title}</span>
              {s.sub && <span className="block truncate text-xs text-ink-soft">{s.sub}</span>}
            </span>
          </button>
        ))}
      </div>

      <div className="animate-rise mt-8 inline-flex items-center gap-2 text-xs font-medium text-ink-soft">
        <SparkIcon className="h-4 w-4 text-saffron" />
        Real products · live delivery quotes · working checkout
      </div>
    </div>
  );
}
