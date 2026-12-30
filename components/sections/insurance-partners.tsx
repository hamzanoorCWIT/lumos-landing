import Image from "next/image";

import { getSiteData } from "@/lib/cms";

/** Homepage "Our Insurance Partners" logo row, below Current Offers. */
export async function InsurancePartners() {
  const { copy: uiCopy, insurancePartners } = await getSiteData();
  // next/image needs the logo's pixel size, so partners without one are left out.
  const partners = insurancePartners
    .filter((partner) => partner.image?.src && partner.image.width > 0 && partner.image.height > 0)
    .map(({ name, image }) => ({ name, src: image.src, width: image.width, height: image.height }));
  if (!partners.length) return null;
  // Fallback keeps the heading on a CMS that has no label for this section yet.
  const title = uiCopy["components__sections__insurance_partners"]?.["text_1"] ?? "Our Insurance Partners";

  return (
    <section className="section insurance-section" id="insurance-partners" aria-labelledby="insurance-title">
      <div className="container">
        <h2 id="insurance-title">{title}</h2>
        <ul className="insurance-grid">
          {partners.map((partner) => (
            <li key={partner.name} className="insurance-card">
              <Image src={partner.src} alt={partner.name} width={partner.width} height={partner.height} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
