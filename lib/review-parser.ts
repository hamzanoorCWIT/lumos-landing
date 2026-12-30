export type GoogleReview = {
  id: string;
  author: string;
  rating: number;
  publishedAt: string;
  text: string;
  excerpt: boolean;
  href?: string;
};

function plainText(html: string) {
  const entities: Record<string, string> = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", hellip: "…" };
  return html.replace(/<[^>]*>/g, " ").replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (match, entity: string) => {
    if (entity.startsWith("#")) {
      const value = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
      return value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : match;
    }
    return entities[entity] ?? match;
  }).replace(/\s+/g, " ").trim();
}

/** Normalize SociableKIT's public feed without trusting its HTML or URLs. */
export function parseSociableKitReviews(input: unknown, placeId: string) {
  const feed = input as { bio?: { place_id?: string; rating_count?: unknown }; reviews?: unknown[] } | null;
  if (feed?.bio?.place_id !== placeId || !Array.isArray(feed.reviews)) {
    throw new Error("Unexpected reviews feed");
  }
  const count = Number(feed.bio.rating_count);
  if (!Number.isSafeInteger(count) || count < 0) throw new Error("Invalid review count");
  const reviews: GoogleReview[] = [];
  for (const value of feed.reviews) {
    if (!value || typeof value !== "object") continue;
    const row = value as Record<string, unknown>;
    const author = typeof row.reviewer_name === "string" ? plainText(row.reviewer_name) : "";
    const rating = Number(row.rating);
    const date = typeof row.review_date_time === "string" ? Date.parse(row.review_date_time) : NaN;
    if (!author || !Number.isInteger(rating) || rating < 1 || rating > 5 || !Number.isFinite(date)) continue;
    const id = typeof row.review_id === "string" ? row.review_id : `${author}-${date}`;
    if (reviews.some((review) => review.id === id)) continue;
    const text = plainText(typeof row.review_text === "string" ? row.review_text : "");
    const words = text.split(/\s+/).filter(Boolean);
    let href: string | undefined;
    try {
      const url = new URL(String(row.reviewer_link));
      if (url.protocol === "https:" && url.hostname === "www.google.com") href = url.href;
    } catch { /* Fall back to the clinic's Google listing. */ }
    reviews.push({ id, author, rating, publishedAt: new Date(date).toISOString(), text: words.slice(0, 24).join(" "), excerpt: words.length > 24, ...(href ? { href } : {}) });
  }
  if (count > 0 && !reviews.length) throw new Error("Reviews feed contains no valid reviews");
  return { count, reviews: reviews.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 10) };
}

/** Read Google entries from the clinic's existing Trustindex widget, newest first. */
export function parseGoogleReviews(html: string): GoogleReview[] {
  const starts = [...html.matchAll(/<div\b[^>]*class="[^"]*\bti-review-item\b[^"]*"[^>]*>/g)];
  const reviews: GoogleReview[] = [];
  for (let i = 0; i < starts.length; i++) {
    const opening = starts[i][0];
    if (!opening.includes("source-Google")) continue;
    const block = html.slice(starts[i].index, starts[i + 1]?.index);
    const author = plainText(block.match(/class="ti-name"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? "");
    const timestamp = Number(opening.match(/data-time="(\d+)"/)?.[1]);
    const stars = block.match(/<span class="ti-stars">([\s\S]*?)<\/span>/)?.[1] ?? "";
    const rating = (stars.match(/\/Google\/star\/f\.svg/g) ?? []).length;
    const text = plainText(block.match(/<!-- R-CONTENT -->([\s\S]*?)<!-- R-CONTENT -->/)?.[1] ?? "");
    if (!author || !timestamp || rating < 1 || rating > 5) continue;
    const words = text.split(/\s+/);
    const id = `${author}-${timestamp}`;
    if (reviews.some((review) => review.id === id)) continue;
    reviews.push({ id, author, rating, publishedAt: new Date(timestamp * 1000).toISOString(), text: words.slice(0, 24).join(" "), excerpt: words.length > 24 });
  }
  return reviews.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 10);
}
