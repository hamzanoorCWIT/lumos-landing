import { cacheLife } from "next/cache";
import { parseSociableKitReviews } from "./review-parser";
import { site } from "./site";

export async function getSociableKitReviews() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  const response = await fetch("https://data.accentapi.com/feed/25734558.json", {
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Reviews feed unavailable (${response.status})`);
  return parseSociableKitReviews(await response.json(), site.googlePlaceId);
}
