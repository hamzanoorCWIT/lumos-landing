import "server-only";
import { resolveMenuLinks } from "./menu-links";
import { cacheLife, cacheTag } from "next/cache";
import { buildSiteData, normalizeCmsValues, type CmsContent } from "./cms-shared";
import { validateContent } from "./cms-validation";
import { buildPathMaps, externalizeHrefs, localizeHrefs } from "./seo";
import { mainSiteUrl } from "./site-url";

/** All site content comes from WordPress; there is no local copy to fall back to. */
export async function getCmsContent(): Promise<CmsContent> {
  "use cache";
  // `stale` must be at least 5 minutes or the content is left out of the App Shell,
  // which blocks instant navigation on every route. WordPress edits still reach the
  // server within `revalidate` (60s).
  cacheLife({ stale: 300, revalidate: 60, expire: 3600 });
  cacheTag("wordpress-content");
  const origin = process.env.WORDPRESS_URL?.replace(/\/$/, "");
  if (!origin) throw new Error("WORDPRESS_URL is not set: add it to .env.local (see .env.wordpress.example).");
  const response = await fetch(`${origin}/wp-json/lumos/v1/content`, {
    // Local WordPress needs 6-25s to build the full document, more while a build
    // fetches it from several workers at once.
    signal: AbortSignal.timeout(60000),
  });
  if (!response.ok) throw new Error(`WordPress content unavailable (${response.status})`);
  const data: unknown = await response.json();
  validateContent(data);
  const content = normalizeCmsValues(data) as CmsContent;
  content.navigation = resolveMenuLinks(content);
  // Links in the content point at the main website's routes: map them to the pages'
  // current WordPress URLs, then to the main website's address.
  const { toPublic } = buildPathMaps(content.seo);
  const mainSite = mainSiteUrl();
  return { ...externalizeHrefs(localizeHrefs(content, toPublic), mainSite), seo: content.seo, mainSite };
}

export async function getSiteData() {
  return buildSiteData(await getCmsContent());
}
