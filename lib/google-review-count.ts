import "server-only";
import { cacheLife } from "next/cache";
import { getSociableKitReviews } from "./sociablekit-reviews";

const TIMEOUT = 8000;

/** Google's official total for the listing (Places API New, `userRatingCount`). */
async function fromGooglePlaces(placeId: string): Promise<number | null> {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return null;
  const response = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(process.env.GOOGLE_PLACE_ID || placeId)}`,
    {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "userRatingCount" },
      signal: AbortSignal.timeout(TIMEOUT),
    },
  );
  if (!response.ok) throw new Error(`Google Places review count failed (${response.status})`);
  const { userRatingCount } = (await response.json()) as { userRatingCount?: number };
  return Number.isSafeInteger(userRatingCount) ? (userRatingCount as number) : null;
}

/** The SociableKit feed's copy of the Google total (may lag Google slightly). */
async function fromFeed(): Promise<number | null> {
  const { count } = await getSociableKitReviews();
  return count > 0 ? count : null;
}

async function attempt(source: () => Promise<number | null>) {
  try {
    return await source();
  } catch (error) {
    console.warn("[google-review-count]", error instanceof Error ? error.message : error);
    return null;
  }
}

/**
 * Live total of Google reviews, refreshed hourly.
 * Google Places API (when GOOGLE_MAPS_API_KEY is set) → SociableKit feed → the
 * saved count from Site settings, so a feed outage never breaks the page.
 * `stale` stays at 5 minutes so the value can be part of the App Shell.
 */
export async function getGoogleReviewCount(placeId: string, savedCount: number): Promise<number> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });

  return (await attempt(() => fromGooglePlaces(placeId))) ?? (await attempt(fromFeed)) ?? savedCount;
}

/** Shown the way the SociableKit widget shows it, e.g. "170+". */
export function formatReviewCount(count: number) {
  return `${count.toLocaleString("en-GB")}+`;
}
