import { ConsultationButton } from "@/components/consultation";
import { getSiteData } from "@/lib/cms";
import { type Offer } from "@/lib/content";

import { ExternalLink } from "@/components/ui/external-link";
import { MediaFrame } from "@/components/ui/media-frame";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartLink } from "@/components/ui/smart-link";

async function OfferCard({ offer }: { offer: Offer }) {
  const { copy: uiCopy } = await getSiteData();

  const CtaLink = offer.external ? ExternalLink : SmartLink;

  return (
    <article className={offer.featured ? "offer-card featured" : "offer-card"}>
      <MediaFrame
        asset={offer.image}
        label={offer.photo}
      />
      <div className="offer-content">
        <p className="eyebrow">{offer.category}</p>
        <h3>{offer.title}</h3>
        <p>{offer.description}</p>
        <CtaLink className="card-link" href={offer.href}>
          {offer.cta} {uiCopy["components__sections__offers"]["text_1"]}</CtaLink>
      </div>
    </article>
  );
}

async function OfferGrid() {
  const { offers } = await getSiteData();

  return (
    <div className="three-grid">
      {offers.map((offer, index) => (
        <OfferCard key={index} offer={offer} />
      ))}
    </div>
  );
}

/**
 * Homepage: a condensed banner on mobile, cards on desktop.
 * Page (`/offers`): the full card grid at every screen size.
 */
export async function Offers({ variant = "home" }: { variant?: "home" | "page" }) {
  const { copy: uiCopy } = await getSiteData();

  if (variant === "page") {
    return (
      <section className="section offers-section offers-page" id="offers">
        <div className="container">
          <OfferGrid />
        </div>
      </section>
    );
  }

  return (
    <section className="section offers-section" id="offers">
      <div className="container mobile-offer">
        <p className="eyebrow">{uiCopy["components__sections__offers"]["text_2"]}</p>
        <h2>
          {uiCopy["components__sections__offers"]["text_3"]}<em>{uiCopy["components__sections__offers"]["text_4"]}</em>
        </h2>
        <ConsultationButton className="button button-light">
          {uiCopy["components__sections__offers"]["text_5"]}</ConsultationButton>
      </div>
      <div className="container desktop-offers">
        <SectionHeading eyebrow={uiCopy["components__sections__offers"]["text_6"]}>
          {uiCopy["components__sections__offers"]["text_7"]}</SectionHeading>
        <OfferGrid />
      </div>
    </section>
  );
}
