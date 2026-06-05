/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Kapruka serves product imagery from its own CDN/domains. We render these
    // through plain <img> tags (not next/image) so any host works without config,
    // but we keep remotePatterns permissive in case next/image is used later.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
