import { Brand } from "@/components/brand";
import { ConsultationButton } from "@/components/consultation";
import { HeaderShell } from "@/components/layout/header-shell";
import { ExternalLink } from "@/components/ui/external-link";
import { WhatsAppIcon } from "@/components/ui/icons";
import { getSiteData } from "@/lib/cms";

/** Page sections the header links to; each id is set by its section component. */
const sections = [
  { id: "specialties", key: "text_1", fallback: "Specialties" },
  { id: "treatments", key: "text_2", fallback: "Treatments" },
  { id: "doctors", key: "text_3", fallback: "Doctors" },
  { id: "offers", key: "text_4", fallback: "Offers" },
  { id: "reviews", key: "text_5", fallback: "Reviews" },
  { id: "questions", key: "text_6", fallback: "FAQ" },
];

/** Landing header: no site menu, only in-page links and the ways to reach the clinic. */
export async function LandingHeader() {
  const { copy: uiCopy, site, label } = await getSiteData();
  const whatsappLabel = uiCopy["components__layout__site-header"]["text_2"] ?? "WhatsApp";

  return (
    <HeaderShell>
      <div className="topbar">
        <div className="container topbar-inner">
          <p>
            {site.openingHours}
            <span> {uiCopy["components__layout__site-header"]["text_1"]}</span>
          </p>
          <div>
            <a href={site.phone.href}>{site.phone.display}</a>
          </div>
        </div>
      </div>
      <div className="container navigation lp-navigation">
        <Brand />
        <nav aria-label={label("landing", "text_7", "Page sections")}>
          {sections.map(({ id, key, fallback }) => (
            <a key={id} href={`#${id}`}>{label("landing", key, fallback)}</a>
          ))}
        </nav>
        <ExternalLink className="button nav-whatsapp" href={site.whatsappHref} aria-label={whatsappLabel}>
          <WhatsAppIcon />
          <span>{whatsappLabel}</span>
        </ExternalLink>
        <ConsultationButton className="button lp-book">
          {label("landing", "text_8", "Book a Consultation")}
        </ConsultationButton>
      </div>
    </HeaderShell>
  );
}
