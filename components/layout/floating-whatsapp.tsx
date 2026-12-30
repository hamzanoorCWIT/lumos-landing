import { getSiteData } from "@/lib/cms";

import { ExternalLink } from "@/components/ui/external-link";
import { WhatsAppIcon } from "@/components/ui/icons";

export async function FloatingWhatsApp() {
  const { copy: uiCopy, site } = await getSiteData();

  return (
    <ExternalLink
      className="floating-whatsapp"
      href={site.whatsappHref}
      aria-label={uiCopy["components__layout__floating-whatsapp"]["text_1"]}
    >
      <WhatsAppIcon />
    </ExternalLink>
  );
}
