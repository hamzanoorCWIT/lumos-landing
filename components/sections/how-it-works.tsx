import { getSiteData } from "@/lib/cms";
import type { CategoryPageCopy } from "@/lib/treatments";
import { MediaFrame } from "@/components/ui/media-frame";
import { ResponsiveCopy } from "@/components/ui/responsive-copy";
import { SectionHeading } from "@/components/ui/section-heading";

/** The booking steps; `copy` replaces the default heading and step text, keeping the photos. */
export async function HowItWorks({ copy }: { copy?: CategoryPageCopy["steps"] }) {
  const { copy: uiCopy, steps: defaults } = await getSiteData();
  const steps = copy?.items.length
    ? copy.items.map((item, index) => ({
        ...item,
        mobileDescription: undefined,
        image: defaults[index % defaults.length]?.image,
      }))
    : defaults;

  return (
    <section className="section" id="how-it-works">
      <div className="container">
        <SectionHeading eyebrow={copy?.eyebrow || uiCopy["components__sections__how-it-works"]["text_1"]}>
          {copy?.heading || uiCopy["components__sections__how-it-works"]["text_2"]}</SectionHeading>
        <div className="three-grid">
          {steps.map((step, index) => (
            <article className="step-card" key={index}>
              <MediaFrame
                asset={step.image}
                label={uiCopy["components__sections__how-it-works"]["text_3"]}
              />
              <div className="step-content">
                <span className="step-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{step.title}</h3>
                <p>
                  <ResponsiveCopy
                    desktop={step.description}
                    mobile={step.mobileDescription}
                  />
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
