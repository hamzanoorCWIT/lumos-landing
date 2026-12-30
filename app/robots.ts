import type { MetadataRoute } from "next";

/**
 * Crawling stays allowed so ad platforms can check the page; the page itself carries
 * `noindex` (see app/layout.tsx) so it never competes with the main website in search.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" } };
}
