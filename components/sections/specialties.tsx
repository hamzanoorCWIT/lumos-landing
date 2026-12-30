import { getSiteData } from "@/lib/cms";
import Link from "next/link";
import { type Specialty } from "@/lib/content";

import { MediaFrame } from "@/components/ui/media-frame";
import { ResponsiveCopy } from "@/components/ui/responsive-copy";
import { SectionHeading } from "@/components/ui/section-heading";

async function treatmentCount(specialty: Specialty) {
  const { getCategory, getGroup } = await getSiteData();

  return getCategory(specialty.id).groupIds.reduce(
    (total, id) => total + getGroup(id).services.length,
    0,
  );
}

async function SpecialtyCard({ specialty }: { specialty: Specialty }) {
  const { copy: uiCopy, categoryHref } = await getSiteData();

  return (
    <article className="specialty-card" id={specialty.id}>
      <MediaFrame
        asset={specialty.image}
        label={specialty.photo}
      />
      <div className="specialty-content">
        <div className="specialty-title">
          <h3>{specialty.name}</h3>
          <span>{treatmentCount(specialty)} {uiCopy["components__sections__specialties"]["text_1"]}</span>
        </div>
        <p className="specialty-description">{specialty.description}</p>
        <p className="treatment-list">
          <ResponsiveCopy
            desktop={specialty.treatments}
            mobile={specialty.mobileTreatments}
          />
        </p>
        <Link className="card-link" href={categoryHref(specialty.id)}>
          {uiCopy["components__sections__specialties"]["text_2"]}<span className="desktop-copy"> {specialty.name}</span>
          <span aria-hidden="true"> {uiCopy["components__sections__specialties"]["text_3"]}</span>
        </Link>
      </div>
    </article>
  );
}

export async function Specialties() {
  const { copy: uiCopy, specialties, routes } = await getSiteData();

  return (
    <section className="section specialties pale" id="specialties">
      <div className="container">
        <SectionHeading
          eyebrow={uiCopy["components__sections__specialties"]["text_4"]}
          link={{ label: uiCopy["components__sections__specialties"]["text_5"], href: routes.treatments }}
        >
          {uiCopy["components__sections__specialties"]["text_6"]}<br /> {uiCopy["components__sections__specialties"]["text_7"]}<em>{uiCopy["components__sections__specialties"]["text_8"]}</em>
        </SectionHeading>
        <div className="three-grid">
          {specialties.map((specialty) => (
            <SpecialtyCard key={specialty.id} specialty={specialty} />
          ))}
        </div>
      </div>
    </section>
  );
}
