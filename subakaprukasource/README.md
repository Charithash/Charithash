# 🌸 Suba — Your Kapruka Shopping Companion

A beautiful, full‑screen **AI shopping chat** for Sri Lanka, built on the public **[Kapruka MCP](https://mcp.kapruka.com/)**.

Suba is a warm, witty shopping assistant that helps real customers **discover products, get live delivery quotes, and check out** — all in one conversation, in **English, Sinhala (සිංහල), or Tanglish**. Products from the live Kapruka catalog are shown as rich visual cards, carousels, delivery cards, and a "ready to pay" checkout card.

Built for the [Kapruka Agent Challenge](https://www.kapruka.com/contactUs/agentChallenge.html).

---

## ✨ What makes it special

| Rubric area | How Suba delivers |
| --- | --- |
| **Experience & polish** | Full‑screen, immersive chat. Warm Sri Lankan design (cream canvas, deep teal, saffron/terracotta), serif display type, smooth animations, fully responsive (mobile → desktop). |
| **Visual richness** | Real products rendered as image cards in horizontal carousels — never a wall of text. Dedicated delivery and checkout cards. |
| **Personality** | "Suba" 🌸 — warm, encouraging, opinionated. Greets with *Ayubowan*, curates instead of dumping, asks one sharp question when you're unsure. |
| **Usefulness** | Proactively searches the live catalog, compares options with real trade‑offs, and guides from "I'm not sure" to "add to cart". |
| **End‑to‑end** | Discovery → product details → delivery quote → gift message → **real guest‑checkout pay link**. |
| **Bonus** | 🇱🇰 **Sinhala + Tanglish** support, gift messaging, delivery‑date handling — the hard stuff. |

## 🧠 How it works

```
Browser (full-screen chat UI, React)
        │  NDJSON stream
        ▼
Next.js API route  ──►  Claude (claude-opus-4-8)
                              │  native remote MCP connector
                              ▼
                        Kapruka MCP  (search · categories · delivery · create order · track)
```

- The agent is **Claude**, connected **directly** to `https://mcp.kapruka.com/mcp` using Claude's native [remote MCP connector](https://platform.claude.com/docs) — no glue code, no scraping.
- The server parses the **real tool‑result data** (products, delivery quotes, pay links) and streams clean, structured cards to the UI, so what you see is always grounded in the live catalog.
- Streaming is end‑to‑end (NDJSON), so Suba feels alive — text streams in, a "Suba is searching…" chip shows tool activity, then product cards pop in.

## 🗂️ Project structure

```
app/
  layout.tsx           Fonts, metadata
  page.tsx             Renders the chat
  globals.css          Design tokens + animations (Tailwind v4)
  api/chat/route.ts    Streaming endpoint: Claude + Kapruka MCP connector
components/             Chat UI (cards, carousels, composer, welcome…)
lib/
  prompt.ts            Suba's personality + multilingual rules
  parse.ts             Turns MCP tool results into product/delivery/checkout cards
  types.ts             Shared types + the stream protocol
```

---

## 🚀 Deploy to Vercel (step by step)

You only need **one secret**: an Anthropic API key. The Kapruka MCP is free and public.

### 1. Get an Anthropic API key
1. Go to **[console.anthropic.com](https://console.anthropic.com/)** and sign in.
2. Add a little credit under **Billing** (pay‑as‑you‑go; a demo costs cents).
3. Open **API Keys → Create Key**, and copy it (starts with `sk-ant-…`).

### 2. Put this code on GitHub
This repo is already a git repository. Push it to your own GitHub account:
```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
*(If you're reading this on a branch, just merge it to `main` first, or point Vercel at the branch.)*

### 3. Import into Vercel
1. Go to **[vercel.com](https://vercel.com/)** and sign in with GitHub (free Hobby plan is fine).
2. Click **Add New… → Project**, and **Import** your repo.
3. Vercel auto‑detects **Next.js** — leave all build settings as default.
4. Before deploying, expand **Environment Variables** and add:

   | Name | Value |
   | --- | --- |
   | `ANTHROPIC_API_KEY` | your `sk-ant-…` key |

5. Click **Deploy**. In ~1–2 minutes you'll get a live URL like `https://your-app.vercel.app`. That's your public demo link. 🎉

### 4. (Optional) Add a custom domain / subdomain
In your Vercel project: **Settings → Domains → Add**. Point a domain or subdomain (e.g. `suba.yourdomain.lk`) and Vercel handles HTTPS automatically.

> **Updating later:** every `git push` to your main branch auto‑deploys. No manual steps.

---

## 💻 Run locally

```bash
# 1. Install dependencies
npm install

# 2. Add your key
cp .env.example .env.local
#   then edit .env.local and paste your ANTHROPIC_API_KEY

# 3. Start the dev server
npm run dev
#   open http://localhost:3000
```

Try:
- *"Help me find a birthday gift for my mum under Rs. 5,000."*
- *"මට කොළඹට මල් කළඹක් එවන්න ඕන. delivery එක කීයද?"* (Sinhala)
- *"Mata yaaluwekuta gift ekak ganna ona, Rs. 3000 wage."* (Tanglish)

---

## ⚙️ Configuration

| Env var | Default | Notes |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | — | **Required.** Your Anthropic key. |
| `ANTHROPIC_MODEL` | `claude-opus-4-8` | Swap to `claude-sonnet-4-6` for lower cost/latency. |
| `KAPRUKA_MCP_URL` | `https://mcp.kapruka.com/mcp` | The public Kapruka MCP endpoint. |

## 🛠️ Tech

- **Next.js 16** (App Router) · **React 19** · **TypeScript**
- **Tailwind CSS v4** with a custom Sri Lankan design system
- **Anthropic SDK** with the native remote‑MCP connector
- Hosted on **Vercel**

## 📌 Notes

- Suba only creates an order when you clearly want to buy — no spam/test orders against the live catalog.
- Always double‑check prices and delivery in the final checkout before paying.

---

Made with 🌸 for Sri Lanka.
