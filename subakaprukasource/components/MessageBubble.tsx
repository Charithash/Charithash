import type { ChatMessage } from "@/lib/types";
import MarkdownText from "@/components/MarkdownText";
import ProductRail from "@/components/ProductRail";
import DeliveryCard from "@/components/DeliveryCard";
import CheckoutCard from "@/components/CheckoutCard";
import { SubaMark } from "@/components/icons";

export default function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <div className="flex animate-rise justify-end">
        <div className="max-w-[85%] rounded-3xl rounded-br-lg bg-teal px-4 py-2.5 text-[15px] leading-relaxed text-white shadow-sm sm:max-w-[75%]">
          {message.text}
        </div>
      </div>
    );
  }

  const showTyping = message.pending && !message.text && message.blocks.length === 0;

  return (
    <div className="flex animate-rise gap-3">
      <SubaMark className="mt-0.5 h-8 w-8 shrink-0" />
      <div className="min-w-0 flex-1 space-y-3">
        {message.text && (
          <div className="prose-suba max-w-none text-[15px] leading-relaxed text-ink">
            <MarkdownText text={message.text} />
          </div>
        )}

        {message.activeTool && <ToolChip label={message.activeTool} />}

        {message.blocks.map((block, i) => {
          if (block.kind === "products")
            return <ProductRail key={i} products={block.products} />;
          if (block.kind === "delivery") return <DeliveryCard key={i} quote={block.quote} />;
          if (block.kind === "checkout") return <CheckoutCard key={i} checkout={block.checkout} />;
          return null;
        })}

        {showTyping && <TypingDots />}
      </div>
    </div>
  );
}

function ToolChip({ label }: { label: string }) {
  return (
    <div className="inline-flex items-center gap-2.5 rounded-full border border-teal/15 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-teal-deep shadow-sm">
      <span className="h-3.5 w-3.5 rounded-full border-2 border-teal/30 border-t-teal spin" />
      Suba is {label}…
    </div>
  );
}

function TypingDots() {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-4 py-3 shadow-sm">
      <span className="dot h-2 w-2 rounded-full bg-teal" style={{ animationDelay: "0ms" }} />
      <span className="dot h-2 w-2 rounded-full bg-teal" style={{ animationDelay: "160ms" }} />
      <span className="dot h-2 w-2 rounded-full bg-teal" style={{ animationDelay: "320ms" }} />
    </div>
  );
}
