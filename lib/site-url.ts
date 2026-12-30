/** Public address of this website (SITE_URL), used for canonical, Open Graph and sitemap URLs. */
/** Address of the main Lumos website (MAIN_SITE_URL); links to its pages start with this. */
export function mainSiteUrl() {
  const url = process.env.MAIN_SITE_URL?.replace(/\/$/, "");
  if (!url) throw new Error("MAIN_SITE_URL is not set: add it to .env.local (see .env.example).");
  return url;
}

export function siteUrl() {
  return (process.env.SITE_URL || "http://localhost:3003").replace(/\/$/, "");
}
