// Turns raw Kapruka MCP tool-result content into the structured cards the UI
// renders. The MCP may return JSON or markdown, so we try hard to recover
// products either way — but we always fail soft (return []), because the
// assistant's narrated text is shown regardless.

import type { Product, DeliveryQuote, Checkout } from "./types";

/* ----------------------------- helpers ----------------------------- */

function asString(v: unknown): string | undefined {
  if (typeof v === "string" && v.trim()) return v.trim();
  if (typeof v === "number") return String(v);
  return undefined;
}

function firstString(obj: Record<string, unknown>, keys: string[]): string | undefined {
  for (const k of keys) {
    const hit = asString(obj[k]);
    if (hit) return hit;
  }
  return undefined;
}

function parsePriceValue(raw: unknown): number | undefined {
  if (typeof raw === "number" && isFinite(raw)) return raw;
  if (typeof raw === "string") {
    const m = raw.replace(/,/g, "").match(/-?\d+(\.\d+)?/);
    if (m) return parseFloat(m[0]);
  }
  return undefined;
}

function formatPrice(value: number | undefined, currency = "LKR"): string | undefined {
  if (value === undefined) return undefined;
  const symbol = currency.toUpperCase() === "LKR" ? "Rs." : currency.toUpperCase();
  return `${symbol} ${value.toLocaleString("en-LK", { maximumFractionDigits: 2 })}`;
}

function pickImage(obj: Record<string, unknown>): string | undefined {
  const direct = firstString(obj, [
    "image",
    "image_url",
    "imageUrl",
    "thumbnail",
    "thumbnail_url",
    "img",
    "photo",
  ]);
  if (direct) return direct;
  const images = obj["images"] ?? obj["image_urls"] ?? obj["gallery"];
  if (Array.isArray(images) && images.length) {
    const first = images[0];
    if (typeof first === "string") return first;
    if (first && typeof first === "object") {
      return firstString(first as Record<string, unknown>, ["url", "src", "image", "image_url"]);
    }
  }
  return undefined;
}

function normalizeProduct(raw: unknown): Product | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;

  const name = firstString(obj, ["name", "title", "product_name", "productName", "label"]);
  if (!name) return null;

  const currency = firstString(obj, ["currency", "currency_code"]) ?? "LKR";
  const priceValue = parsePriceValue(
    obj["price"] ?? obj["price_lkr"] ?? obj["priceLkr"] ?? obj["amount"] ?? obj["selling_price"] ?? obj["sale_price"]
  );
  const preformatted = firstString(obj, ["price_display", "display_price", "formatted_price"]);

  const inStockRaw = obj["in_stock"] ?? obj["inStock"] ?? obj["available"] ?? obj["availability"];
  let inStock: boolean | undefined;
  if (typeof inStockRaw === "boolean") inStock = inStockRaw;
  else if (typeof inStockRaw === "string") inStock = !/out|unavailable|no|0/i.test(inStockRaw);

  return {
    id: firstString(obj, ["id", "product_id", "productId", "sku", "code"]),
    name,
    currency,
    priceValue,
    price: preformatted ?? formatPrice(priceValue, currency),
    image: pickImage(obj),
    url: firstString(obj, ["url", "link", "product_url", "productUrl", "permalink", "href"]),
    description: firstString(obj, ["description", "summary", "short_description", "subtitle", "blurb"]),
    inStock,
    category: firstString(obj, ["category", "category_name", "categoryName"]),
  };
}

/** Walk an arbitrary JSON value, collecting anything that looks like a product list. */
function collectProductsFromJson(value: unknown, depth = 0): Product[] {
  if (depth > 6 || value === null || typeof value !== "object") return [];

  if (Array.isArray(value)) {
    const out: Product[] = [];
    for (const item of value) {
      const p = normalizeProduct(item);
      if (p) out.push(p);
      else out.push(...collectProductsFromJson(item, depth + 1));
    }
    return out;
  }

  const obj = value as Record<string, unknown>;
  const candidateKeys = ["products", "items", "results", "data", "hits", "records", "catalog"];
  for (const key of candidateKeys) {
    if (Array.isArray(obj[key])) {
      const found = collectProductsFromJson(obj[key], depth + 1);
      if (found.length) return found;
    }
  }
  // Fall back to scanning nested objects.
  const out: Product[] = [];
  for (const v of Object.values(obj)) {
    if (v && typeof v === "object") out.push(...collectProductsFromJson(v, depth + 1));
  }
  return out;
}

/* --------------------------- markdown fallback --------------------------- */

const IMG_RE = /!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/i;
const LINK_RE = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/i;
const PRICE_RE = /(?:Rs\.?|LKR|₨)\s*([\d.,]+)/i;

function parseProductsFromMarkdown(md: string): Product[] {
  const products: Product[] = [];
  // Split into blocks on blank lines / list markers / horizontal rules.
  const blocks = md.split(/\n\s*\n|\n(?=[-*]\s|\d+\.\s)|\n---+\n/);
  for (const block of blocks) {
    const img = block.match(IMG_RE)?.[1];
    const link = block.match(LINK_RE);
    const priceMatch = block.match(PRICE_RE);
    if (!link && !img) continue;

    let name = link?.[1]?.trim();
    if (!name) {
      // Take the first non-empty, non-url line as the name.
      const line = block
        .split("\n")
        .map((l) => l.replace(/^[-*\d.\s]+/, "").trim())
        .find((l) => l && !/^https?:\/\//.test(l) && !IMG_RE.test(l));
      name = line?.replace(/[*_`#]/g, "").slice(0, 120);
    }
    if (!name) continue;

    const priceValue = priceMatch ? parsePriceValue(priceMatch[1]) : undefined;
    products.push({
      name: name.replace(/[*_`#]/g, "").trim(),
      url: link?.[2],
      image: img,
      price: priceValue !== undefined ? formatPrice(priceValue) : undefined,
      priceValue,
    });
  }
  // De-dupe by name+url.
  const seen = new Set<string>();
  return products.filter((p) => {
    const key = `${p.name}|${p.url ?? ""}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/* ------------------------------- public API ------------------------------- */

function tryJson(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    // Sometimes results are fenced as ```json ... ```
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
    if (fenced) {
      try {
        return JSON.parse(fenced.trim());
      } catch {
        /* ignore */
      }
    }
  }
  return undefined;
}

/** Extract products from a tool-result text payload (JSON first, then markdown). */
export function extractProducts(text: string): Product[] {
  if (!text || !text.trim()) return [];
  const json = tryJson(text);
  if (json !== undefined) {
    const fromJson = collectProductsFromJson(json);
    if (fromJson.length) return dedupeProducts(fromJson).slice(0, 12);
  }
  return dedupeProducts(parseProductsFromMarkdown(text)).slice(0, 12);
}

function dedupeProducts(products: Product[]): Product[] {
  const seen = new Set<string>();
  return products.filter((p) => {
    const key = (p.id ?? "") + "|" + p.name + "|" + (p.url ?? "");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Extract a delivery quote from a check-delivery tool result. */
export function extractDelivery(text: string): DeliveryQuote | null {
  const json = tryJson(text);
  if (json && typeof json === "object") {
    const obj = json as Record<string, unknown>;
    const rateVal = parsePriceValue(
      obj["rate"] ?? obj["delivery_fee"] ?? obj["fee"] ?? obj["cost"] ?? obj["amount"] ?? obj["price"]
    );
    const city = firstString(obj, ["city", "destination", "location"]);
    const date = firstString(obj, ["delivery_date", "date", "eta"]);
    const note = firstString(obj, ["note", "message", "warning", "notice"]);
    if (rateVal !== undefined || city || note) {
      return {
        city,
        rate: rateVal !== undefined ? formatPrice(rateVal) : firstString(obj, ["rate_display"]),
        date,
        note,
      };
    }
  }
  // Markdown / plain-text fallback.
  const price = text.match(PRICE_RE);
  if (price) {
    return { rate: formatPrice(parsePriceValue(price[1])) };
  }
  return null;
}

const URL_RE = /(https?:\/\/[^\s)"']+)/i;

/** Extract a pay link / order confirmation from a create-order tool result. */
export function extractCheckout(text: string): Checkout | null {
  const json = tryJson(text);
  if (json && typeof json === "object") {
    const obj = json as Record<string, unknown>;
    const url =
      firstString(obj, [
        "pay_url",
        "payment_url",
        "payUrl",
        "paymentUrl",
        "checkout_url",
        "url",
        "pay_link",
        "link",
      ]) ?? findUrlDeep(obj);
    if (url && /^https?:\/\//.test(url)) {
      const totalVal = parsePriceValue(obj["total"] ?? obj["amount"] ?? obj["grand_total"]);
      return {
        url,
        orderNumber: firstString(obj, ["order_number", "order_id", "orderNumber", "reference", "ref"]),
        total: totalVal !== undefined ? formatPrice(totalVal) : firstString(obj, ["total_display"]),
        note: firstString(obj, ["note", "message"]),
      };
    }
  }
  // Plain-text: a pay link mentioned alongside "pay".
  if (/pay|checkout|order/i.test(text)) {
    const url = text.match(URL_RE)?.[1];
    if (url) return { url };
  }
  return null;
}

function findUrlDeep(value: unknown, depth = 0): string | undefined {
  if (depth > 5 || value === null) return undefined;
  if (typeof value === "string") return /^https?:\/\//.test(value) ? value : undefined;
  if (typeof value === "object") {
    for (const v of Object.values(value as Record<string, unknown>)) {
      const hit = findUrlDeep(v, depth + 1);
      if (hit) return hit;
    }
  }
  return undefined;
}
