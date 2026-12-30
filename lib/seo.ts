/**
 * On-page SEO and page URLs from WordPress (Yoast SEO), `seo` in /wp-json/lumos/v1/content.
 *
 * Every site page is a WordPress page. Its Yoast meta title, meta description and
 * focus keyword feed the page's metadata, and its WordPress slug sets its public URL.
 * The app keeps serving each page from its original route (`defaultPath`); the proxy
 * rewrites the public URL to it and redirects old URLs (301) to the current one.
 */
export type PageSeo = {
  /** Current public URL from the WordPress page hierarchy and slugs, e.g. "/treatments/dental-implants". */
  path: string;
  /** The app route that renders the page (never changes). */
  defaultPath: string;
  /** Earlier public URLs of the page; each redirects to `path`. */
  previousPaths: string[];
  /** Yoast SEO title, variables replaced; empty when not set (the site default is used). */
  title: string;
  /** Yoast meta description; empty when not set. */
  description: string;
  /** Yoast focus keyphrase; empty when not set. */
  focusKeyword: string;
  /** Yoast canonical URL override; empty when not set. */
  canonical: string;
  noindex: boolean;
  nofollow: boolean;
  /** Yoast social (Open Graph) overrides; empty when not set. */
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  /** Last change, ISO 8601 (sitemap). */
  modified: string;
};

export type PathMaps = {
  /** App route → public URL. */
  toPublic: Map<string, string>;
  /** Public URL → app route, where they differ. */
  toInternal: Map<string, string>;
  /** Old URL → current public URL. */
  redirects: Map<string, string>;
};

/** "/about/" → "/about"; "" → "/". */
export function normalizePath(path: string) {
  const trimmed = path.trim().replace(/\/+$/, "");
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export function buildPathMaps(seo: Record<string, PageSeo> | undefined): PathMaps {
  const toPublic = new Map<string, string>();
  const toInternal = new Map<string, string>();
  const redirects = new Map<string, string>();
  const pages = Object.values(seo ?? {});
  for (const page of pages) {
    const route = normalizePath(page.defaultPath);
    const path = normalizePath(page.path);
    toPublic.set(route, path);
    if (path !== route) toInternal.set(path, route);
  }
  const live = new Set(toPublic.values());
  for (const page of pages) {
    const path = normalizePath(page.path);
    for (const old of [page.defaultPath, ...page.previousPaths].map(normalizePath)) {
      // A URL another page uses now is never redirected away.
      if (old !== path && !live.has(old)) redirects.set(old, path);
    }
  }
  return { toPublic, toInternal, redirects };
}

/** Maps an internal link ("/treatments/x#faq") to its public URL; other links are unchanged. */
export function publicHref(href: string, toPublic: Map<string, string>) {
  if (!href.startsWith("/") || href.startsWith("//") || !toPublic.size) return href;
  const [, path, rest] = href.match(/^([^?#]*)(.*)$/)!;
  const mapped = toPublic.get(normalizePath(path));
  return mapped ? mapped + rest : href;
}

/**
 * Points every internal link ("/treatments/x") in CMS content at the main website.
 * The landing page has one page of its own, so the rest live on `origin`.
 */
export function externalizeHrefs<T>(value: T, origin: string, key = ""): T {
  if (typeof value === "string") {
    const internal = (key === "href" || key.startsWith("routes.")) && value.startsWith("/") && !value.startsWith("//");
    return (internal ? origin + value : value) as T;
  }
  if (Array.isArray(value)) return value.map(item => externalizeHrefs(item, origin)) as T;
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([name, item]) => [
    name,
    externalizeHrefs(item, origin, key === "routes" ? `routes.${name}` : name),
  ])) as T;
}

/** Rewrites every `href` string (and the `routes` table) inside CMS content to public URLs. */
export function localizeHrefs<T>(value: T, toPublic: Map<string, string>, key = ""): T {
  if (!toPublic.size) return value;
  if (typeof value === "string") return (key === "href" || key.startsWith("routes.") ? publicHref(value, toPublic) : value) as T;
  if (Array.isArray(value)) return value.map(item => localizeHrefs(item, toPublic)) as T;
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([name, item]) => [
    name,
    localizeHrefs(item, toPublic, key === "routes" ? `routes.${name}` : name),
  ])) as T;
}
