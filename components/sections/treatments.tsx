import { ConsultationButton } from "@/components/consultation";
import { getSiteData } from "@/lib/cms";
import Link from "next/link";
import { type Concern } from "@/lib/content";

import { BackgroundVideo } from "@/components/ui/background-video";
import { TreatmentVideo } from "@/components/ui/treatment-video";
import { PlayIcon } from "@/components/ui/icons";
import { Multiline } from "@/components/ui/multiline";
import { ResponsiveCopy } from "@/components/ui/responsive-copy";
import { SectionHeading } from "@/components/ui/section-heading";
import { TreatmentCarousel } from "@/components/ui/treatment-carousel";

async function ConcernCard({ concern }: { concern: Concern }) {
  const { copy: uiCopy } = await getSiteData();

  const video = concern.media;

  return (
    // An <article> (not one big link) so a video iframe can sit inside validly;
    // a full-card overlay link keeps the whole card clickable.
    <article className="treatment-card">
      {video ? (
        "src" in video ? <TreatmentVideo src={video.src} poster={video.poster} /> : <BackgroundVideo video={video} />
      ) : (
        <>
          <span className="video-label">
            <ResponsiveCopy desktop={`[VIDEO: ${concern.video}]`} mobile={uiCopy["components__sections__treatments"]["text_1"]} />
          </span>
          <span className="play-icon" aria-hidden="true">
            <PlayIcon />
          </span>
        </>
      )}
      <div className="treatment-caption">
        <h3>
          <Multiline lines={concern.titleLines} />
        </h3>
        <p>
          <ResponsiveCopy
            desktop={concern.description}
            mobile={concern.mobileDescription}
          />
        </p>
        <span className="circle-arrow" aria-hidden="true">
          {uiCopy["components__sections__treatments"]["text_2"]}</span>
      </div>
      <Link
        className="card-overlay-link"
        href={concern.href}
        aria-label={concern.titleLines.join(" ")}
      />
    </article>
  );
}

export async function Treatments() {
  const { copy: uiCopy, concerns } = await getSiteData();

  return (
    <section className="section treatment-section" id="treatments">
      <div className="container">
        <SectionHeading
          eyebrow={uiCopy["components__sections__treatments"]["text_3"]}
          consultation={uiCopy["components__sections__treatments"]["text_4"]}
        >
          {uiCopy["components__sections__treatments"]["text_5"]}</SectionHeading>
        <TreatmentCarousel count={concerns.length}>
          {concerns.map((concern) => (
            <ConcernCard key={concern.id} concern={concern} />
          ))}
        </TreatmentCarousel>
        <p className="mobile-specialist">
          {uiCopy["components__sections__treatments"]["text_6"]}<ConsultationButton>{uiCopy["components__sections__treatments"]["text_7"]}</ConsultationButton>
        </p>
      </div>
    </section>
  );
}
