import { EnquiryForm } from "@/components/consultation";
import { BackgroundVideo } from "@/components/ui/background-video";
import { ExternalLink } from "@/components/ui/external-link";
import { WhatsAppIcon } from "@/components/ui/icons";
import { getSiteData } from "@/lib/cms";
import { formatReviewCount, getGoogleReviewCount } from "@/lib/google-review-count";

/** Opening screen: what the clinic is, proof points, and the booking form beside it. */
export async function LandingHero() {
  const { copy: uiCopy, site, stats, videoSlot, label } = await getSiteData();
  const video = videoSlot("home-banner");
  // The Google reviews stat shows the live total rather than the saved value.
  const reviewCount = await getGoogleReviewCount(site.googlePlaceId, site.googleReviewCount);

  return (
    <section className="hero lp-hero" aria-labelledby="hero-title">
      {video && <BackgroundVideo video={video} />}
      <div className="container lp-hero-grid">
        <div className="hero-content">
          <p className="eyebrow">{site.tagline}</p>
          <h1 id="hero-title">
            {uiCopy["components__sections__hero"]["text_1"]}<em>{uiCopy["components__sections__hero"]["text_2"]}</em>
          </h1>
          <p className="lp-hero-intro">{site.summary}</p>
          <dl className="lp-stats">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>{/google review/i.test(stat.label) ? formatReviewCount(reviewCount) : stat.value}</dd>
              </div>
            ))}
          </dl>
          <div className="actions">
            <a className="button button-light" href={site.phone.href}>
              {label("landing", "text_9", "Call %s").replace("%s", site.phone.display)}
            </a>
            <ExternalLink className="button button-outline" href={site.whatsappHref}>
              <WhatsAppIcon />
              {uiCopy["components__booking-actions"]["text_2"]}
            </ExternalLink>
          </div>
        </div>
        <EnquiryForm card />
      </div>
    </section>
  );
}
