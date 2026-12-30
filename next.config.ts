import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const wordpressUrl = process.env.WORDPRESS_URL ? new URL(process.env.WORDPRESS_URL) : null;
const wordpressOrigin = wordpressUrl?.origin ?? "";
const clarityEnabled = /^[a-z0-9]+$/i.test(process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim() ?? "");
const clarityOrigins = clarityEnabled ? " https://*.clarity.ms https://c.bing.com" : "";

/**
 * Content Security Policy.
 * Static CSP (no nonces) so the homepage stays statically prerendered.
 * 'unsafe-inline' is needed for Next.js's inline bootstrap scripts without nonces.
 * 'unsafe-eval' is only needed in development (React debugging).
 * When adding third-party services (analytics, reviews widget, maps embed,
 * video host), allow their origins in the relevant directive below.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${clarityEnabled ? " https://www.clarity.ms https://scripts.clarity.ms" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Instagram CDNs: photos and video of the optional live feed (lib/instagram-feed.ts).
  `img-src 'self' blob: data: ${wordpressOrigin} https://*.cdninstagram.com https://*.fbcdn.net${clarityOrigins}`,
  "font-src 'self'",
  `media-src 'self' ${wordpressOrigin} https://*.cdninstagram.com https://*.fbcdn.net`,
  `connect-src 'self'${clarityOrigins}`,
  // Instagram: the featured reel in the homepage Instagram section (official embed).
  // Dev-only: YouTube embeds used by the local preview media (lib/media.mock.ts).
  `frame-src 'self' https://www.instagram.com${isDev ? " https://www.youtube-nocookie.com" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Force HTTPS for 2 years (ignored by browsers over plain HTTP).
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Legacy clickjacking protection; CSP frame-ancestors covers modern browsers.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Development only: the dev server blocks its scripts and HMR for any hostname
  // other than localhost, so opening it by LAN IP (e.g. http://192.168.1.88:3000
  // from a phone) left dropdowns and animations dead. Matches the hostname only
  // (no scheme or port); `*` stands in for the last address label. Production
  // builds ignore this option. See node_modules/next/dist/docs/app/api-reference/
  // config/next-config-js/allowedDevOrigins.md.
  allowedDevOrigins: ["127.0.0.1", "192.168.1.*"],
  images: {
    remotePatterns: wordpressUrl ? [{
      protocol: wordpressUrl.protocol.replace(":", "") as "https" | "http",
      hostname: wordpressUrl.hostname,
      port: wordpressUrl.port,
      pathname: `${wordpressUrl.pathname.replace(/\/$/, "")}/wp-content/uploads/**`,
      search: "",
    }] : [],
    // Only optimise our own media from /public/media (no query strings).
    localPatterns: [{ pathname: "/media/**", search: "" }],
    // Development only: a local WordPress (e.g. http://lumos-clinics.local) resolves
    // to 127.0.0.1/::1, which the image optimiser refuses by default. Production
    // keeps the protection.
    dangerouslyAllowLocalIP: isDev,
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  // Treatment group pages replaced by the menu-based sub-category pages.
  async redirects() {
    return [
      { source: "/blog", destination: "/blogs", permanent: true },
      { source: "/doctors/dr-shima", destination: "/our-doctors/dr-shima-elamin", permanent: true },
      { source: "/doctors/:slug", destination: "/our-doctors/:slug", permanent: true },
      { source: "/dentistry/implants-restorative", destination: "/dentistry/dental-implants", permanent: true },
      { source: "/aesthetics/facials-skin", destination: "/skincare", permanent: true },
      { source: "/aesthetics/injectables-fillers", destination: "/aesthetics/injectables", permanent: true },
      { source: "/aesthetics/anti-ageing", destination: "/aesthetics/skin-boosters", permanent: true },
      { source: "/laser-hair/laser-energy", destination: "/laser-hair", permanent: true },
      { source: "/laser-hair/hair-restoration", destination: "/dermatology/hair-and-scalp", permanent: true },
      { source: "/laser-hair/wellness", destination: "/iv-drip-therapy", permanent: true },
      // IV Drip Therapy has a single sub-category: the category page is its page.
      { source: "/iv-drip-therapy/iv-drips", destination: "/iv-drip-therapy", permanent: true },
    ];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
