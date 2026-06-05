import type { Metadata, Viewport } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["SOFT", "WONK", "opsz"],
});

export const metadata: Metadata = {
  title: "Suba — Your Kapruka Shopping Companion 🌸",
  description:
    "Chat with Suba, a warm Sri Lankan AI shopping assistant. Discover real products, get delivery quotes, and check out — all in one conversation. Powered by the Kapruka MCP.",
  openGraph: {
    title: "Suba — Your Kapruka Shopping Companion 🌸",
    description:
      "A beautiful, full-screen AI shopping experience for Sri Lanka. Discover, decide, and check out — by chat.",
    type: "website",
  },
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🌸</text></svg>",
  },
};

export const viewport: Viewport = {
  themeColor: "#f6f1e7",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="h-full antialiased">{children}</body>
    </html>
  );
}
