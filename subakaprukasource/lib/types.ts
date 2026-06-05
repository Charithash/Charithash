// Shared types used across the API route and the UI.

export type Role = "user" | "assistant";

/** A normalized product the UI knows how to render beautifully. */
export interface Product {
  id?: string;
  name: string;
  price?: string; // pre-formatted display string, e.g. "Rs. 4,500"
  priceValue?: number;
  currency?: string;
  image?: string;
  url?: string;
  description?: string;
  inStock?: boolean;
  category?: string;
}

/** A delivery quote surfaced as a rich card. */
export interface DeliveryQuote {
  city?: string;
  rate?: string;
  date?: string;
  note?: string;
}

/** A checkout / pay link surfaced as a call-to-action card. */
export interface Checkout {
  url: string;
  orderNumber?: string;
  total?: string;
  note?: string;
}

/**
 * The streaming protocol between the API route and the client.
 * Each chunk is one NDJSON line.
 */
export type StreamEvent =
  | { type: "text"; text: string }
  | { type: "tool"; name: string; label: string }
  | { type: "products"; products: Product[] }
  | { type: "delivery"; quote: DeliveryQuote }
  | { type: "checkout"; checkout: Checkout }
  | { type: "error"; message: string }
  | { type: "done" };

/** A rich block attached to an assistant message in the UI. */
export type RichBlock =
  | { kind: "products"; products: Product[] }
  | { kind: "delivery"; quote: DeliveryQuote }
  | { kind: "checkout"; checkout: Checkout };

export interface ChatMessage {
  id: string;
  role: Role;
  text: string;
  blocks: RichBlock[];
  /** transient: the tool currently running while this message streams */
  activeTool?: string | null;
  pending?: boolean;
}

/** Wire format the client POSTs to /api/chat. */
export interface WireMessage {
  role: Role;
  content: string;
}
