import { getSiteData } from "@/lib/cms";
import Link from "next/link";

import { ArrowRightIcon } from "@/components/ui/icons";

import { MediaFrame } from "@/components/ui/media-frame";

export async function Clinic() {
  const { copy: uiCopy, legacyContent, benefits, routes, imageSlot } = await getSiteData();

  return (
    <section className="section clinic-section pale" id="clinic">
      <div className="container clinic-grid">
        <MediaFrame
          asset={imageSlot("home-clinic")}
          label={uiCopy["components__sections__clinic"]["text_1"]}
          mobileLabel={uiCopy["components__sections__clinic"]["text_2"]}
          className="clinic-photo"
          sizes="(max-width: 900px) 100vw, 50vw"
        />
        <div>
          <p className="eyebrow">{uiCopy["components__sections__clinic"]["text_3"]}</p>
          <h2>
            {uiCopy["components__sections__clinic"]["text_4"]}<em>{uiCopy["components__sections__clinic"]["text_5"]}</em>
          </h2>
          <p className="clinic-intro">
            {legacyContent.home.intro}
          </p>
          <div className="benefits">
            {benefits.map((benefit) => (
              <div key={benefit.title}>
                <h3>{benefit.title}</h3>
                <p>
                  {benefit.description}
                  {benefit.desktopSuffix && (
                    <span className="desktop-copy"> {benefit.desktopSuffix}</span>
                  )}
                </p>
              </div>
            ))}
            {/* "Read more" sits opposite the benefit text, at the bottom right. */}
            <p className="clinic-actions">
              <Link className="text-link clinic-read-more" href={routes.about}>
                {/* Fallback keeps the link labelled on a CMS imported before this label existed. */}
                {uiCopy["components__sections__clinic"]["text_6"] ?? "Read more about us"}
                <ArrowRightIcon />
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
