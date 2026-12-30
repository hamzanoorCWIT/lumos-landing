import { Brand } from "@/components/brand";
import { AnalyticsSettings } from "@/components/clarity-consent";
import { ExternalLink } from "@/components/ui/external-link";
import { getSiteData } from "@/lib/cms";

const footerGroup = "components__layout__site-footer";

/** Clinic details and the legal links; the full site footer lives on the main website. */
export async function LandingFooter() {
  const { copy: uiCopy, site, href, label } = await getSiteData();
  const contact = "app__contact__page";

  return (
    <footer className="lp-footer">
      <div className="container lp-footer-grid">
        <div>
          <Brand />
          <p>{label(footerGroup, "text_8", site.summary)}</p>
        </div>
        <div>
          <h3>{label(contact, "text_8", "Visit us")}</h3>
          <p>{site.address}</p>
          <ExternalLink href={site.googleReviewsHref}>{label(contact, "text_9", "Get Directions")}</ExternalLink>
        </div>
        <div>
          <h3>{label(contact, "text_7", "Opening hours")}</h3>
          <p>{site.openingHours}</p>
        </div>
        <div>
          <h3>{label(footerGroup, "text_9", "Contact Us")}</h3>
          <a href={site.phone.href}>{site.phone.display}</a>
          <a href={site.email.href}>{site.email.display}</a>
          <ExternalLink href={site.whatsappHref}>{label(contact, "text_10", "Chat on WhatsApp")}</ExternalLink>
        </div>
      </div>
      <p className="container lp-footer-bottom">
        {uiCopy.global_labels.copyright} · <a href={href("/")}>{label("landing", "text_10", "Visit the main website")}</a> · <a href={href("/privacy-policy")}>{label(footerGroup, "text_10", "Privacy Policy")}</a> · <a href={href("/terms")}>{label(footerGroup, "text_11", "Terms")}</a>
        <AnalyticsSettings />
      </p>
    </footer>
  );
}
