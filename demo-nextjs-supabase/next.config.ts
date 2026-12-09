import type { NextConfig } from "next";

// ⚠️ INTENTIONALLY VULNERABLE DEMO — DO NOT DEPLOY.
const nextConfig: NextConfig = {
  productionBrowserSourceMaps: true, // full source code shipped to every visitor
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] }, // image proxy for any host
  // no security headers anywhere
};

export default nextConfig;
