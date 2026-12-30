import { getSiteData } from "@/lib/cms";

import { ExternalLink } from "@/components/ui/external-link";

/** Sticky call / WhatsApp bar shown on small screens. */
export async function MobileBookingBar() {
  const { copy: uiCopy, site } = await getSiteData();

  return (
    <div className="mobile-booking" aria-label={uiCopy["components__layout__mobile-booking-bar"]["text_1"]}>
      <a className="button" href={site.phone.href}>
        {uiCopy["components__layout__mobile-booking-bar"]["text_2"]}</a>
      <ExternalLink className="button" href={site.whatsappHref}>
        {uiCopy["components__layout__mobile-booking-bar"]["text_3"]}</ExternalLink>
    </div>
  );
}
