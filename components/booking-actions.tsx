import { ConsultationButton } from "@/components/consultation";
import { getSiteData } from "@/lib/cms";

import { ExternalLink } from "./ui/external-link";

/** Primary calls to action: book a consultation or chat on WhatsApp. */
export async function BookingActions({ label }: { label?: string }) {
  const { copy: uiCopy, site } = await getSiteData();

  return (
    <div className="actions">
      <ConsultationButton className="button button-light">
        {label || uiCopy["components__booking-actions"]["text_1"]}</ConsultationButton>
      <ExternalLink className="button button-outline" href={site.whatsappHref}>
        {uiCopy["components__booking-actions"]["text_2"]}</ExternalLink>
    </div>
  );
}
