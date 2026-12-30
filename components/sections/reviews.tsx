import { getSiteData } from "@/lib/cms";

import { ExternalLink } from "@/components/ui/external-link";
import { GoogleIcon } from "@/components/ui/icons";
import { Suspense } from "react";
import { ReviewCarousel } from "@/components/ui/review-carousel";
import { formatReviewCount, getGoogleReviewCount } from "@/lib/google-review-count";
import { getSociableKitReviews } from "@/lib/sociablekit-reviews";
import type { GoogleReview } from "@/lib/review-parser";

async function ReviewsContent({ count, reviews }: { count?: number; reviews?: GoogleReview[] }) {
  const { copy: uiCopy, site } = await getSiteData();
  const labels = uiCopy["components__sections__reviews"];
  // Opens Google's "write a review" form for the clinic's Google Business listing.
  const writeReviewHref = `https://search.google.com/local/writereview?placeid=${encodeURIComponent(site.googlePlaceId)}`;

  return (
    <section className="section reviews-section" id="reviews">
      <div className="container reviews-grid">
        <div>
          <p className="eyebrow">{uiCopy["components__sections__reviews"]["text_1"]}</p>
          <p className="reviews-rating">
            <span role="img" aria-label={labels["text_8"] ?? "Rated 5 out of 5 stars on Google"}>★★★★★</span>
          </p>
          <h2>
            {uiCopy["components__sections__reviews"]["text_2"]}<br /> {uiCopy["components__sections__reviews"]["text_3"]}</h2>
          <p className="reviews-intro">
            {uiCopy["components__sections__reviews"]["text_4"]}{count === undefined ? "our" : formatReviewCount(count)} {uiCopy["components__sections__reviews"]["text_5"]}</p>
          <div className="reviews-actions">
            <ExternalLink className="button button-review" href={writeReviewHref}>
              <GoogleIcon />
              {/* Fallback keeps the button labelled on a CMS imported before this label existed. */}
              {labels["text_7"] ?? "Write a review"}
            </ExternalLink>
            <ExternalLink className="text-link" href={site.googleReviewsHref}>
              {uiCopy["components__sections__reviews"]["text_6"]}</ExternalLink>
          </div>
        </div>
        {reviews?.length ? <ReviewCarousel reviews={reviews} /> : null}
      </div>
    </section>
  );
}

async function LatestReviews() {
  const cms = await getSiteData();
  let data: Awaited<ReturnType<typeof getSociableKitReviews>> | undefined;
  try {
    data = await getSociableKitReviews();
  } catch {
    // Keep the Google link available without inventing a total on feed failure.
  }
  // Same live total as the rest of the site (Google Places when configured, else the feed).
  const count = await getGoogleReviewCount(cms.site.googlePlaceId, data?.count ?? cms.site.googleReviewCount);
  // The SociableKit feed is the live source in every mode; saved CMS reviews are only a fallback.
  const reviews = data?.reviews?.length ? data.reviews : process.env.WORDPRESS_URL ? cms.reviews : undefined;
  return <ReviewsContent count={count} reviews={reviews} />;
}

export function Reviews() {
  return <Suspense fallback={<ReviewsContent />}><LatestReviews /></Suspense>;
}
