import Link from "next/link";
import { doctorPath } from "@/lib/doctor-path";
import { getSiteData } from "@/lib/cms";
import { type Doctor } from "@/lib/content";

import { MediaFrame } from "@/components/ui/media-frame";
import { ResponsiveCopy } from "@/components/ui/responsive-copy";
import { SectionHeading } from "@/components/ui/section-heading";

/** Doctor portrait card. `anchor` adds an id so menus can link to it. */
export async function DoctorCard({ doctor, anchor = false, biography }: {
  doctor: Doctor;
  anchor?: boolean;
  /** Replaces the doctor's standard biography, for a page-specific introduction. */
  biography?: string;
}) {
  const { label, href } = await getSiteData();
  const initials = doctor.name.replace(/^Dr\.?\s+/i, "").split(/\s+/).map(part => part[0]).join("");

  return (
    <article id={anchor ? doctor.slug : undefined}>
      {doctor.image ? (
        <MediaFrame asset={doctor.image} label={doctor.name} sizes="(max-width: 760px) 90vw, (max-width: 1100px) 45vw, 33vw" />
      ) : (
        <div className="placeholder doctor-initials" aria-hidden="true">{initials}</div>
      )}
      <div className="doctor-details">
        <h3><Link href={href(doctorPath(doctor.slug))}>{doctor.name}</Link></h3>
        <p className="doctor-specialty">
          <ResponsiveCopy desktop={doctor.role} mobile={doctor.mobileRole} />
        </p>
        <p className="qualifications">{biography || doctor.biography}</p>
        <span className="profile-link" aria-hidden="true">{label("components__sections__doctors", "text_6", "View profile \u2192")}</span>
      </div>
    </article>
  );
}

export async function Doctors() {
  const { copy: uiCopy, featuredDoctors, routes } = await getSiteData();

  return (
    <section className="section doctors-section" id="doctors">
      <div className="container">
        <SectionHeading
          eyebrow={uiCopy["components__sections__doctors"]["text_2"]}
          link={{ label: uiCopy["components__sections__doctors"]["text_3"], href: routes.doctors }}
        >
          {uiCopy["components__sections__doctors"]["text_4"]}</SectionHeading>
        <div
          className="doctors-grid"
          id="doctor-team"
          role="region"
          aria-label={uiCopy["components__sections__doctors"]["text_5"]}
          tabIndex={0}
        >
          {featuredDoctors.map((doctor) => (
            <DoctorCard key={doctor.slug} doctor={doctor} />
          ))}
        </div>
      </div>
    </section>
  );
}
