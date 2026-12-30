import { getSiteData } from "@/lib/cms";
import Link from "next/link";

import { ImageComparison } from "@/components/ui/image-comparison";
import { SectionHeading } from "@/components/ui/section-heading";

/** Before/after gallery. `showMoreLink` is off on the Results page itself. */
export async function Results({ showMoreLink = true }: { showMoreLink?: boolean }) {
  const { copy: uiCopy, results, routes } = await getSiteData();

  return (
    <section className="section pale results-section" id="results">
      <div className="container">
        <SectionHeading
          eyebrow={uiCopy["components__sections__results"]["text_1"]}
          link={
            showMoreLink
              ? { label: uiCopy["components__sections__results"]["text_2"], href: routes.results }
              : undefined
          }
        >
          {uiCopy["components__sections__results"]["text_3"]}</SectionHeading>
        <div className="results-grid" id="result-gallery">
          {results.map((result, index) => (
            <article key={index}>
              <ImageComparison asset={result.images} title={result.title} />
              <h3>{result.title}</h3>
            </article>
          ))}
        </div>
        <p className="results-note">
          {uiCopy["components__sections__results"]["text_4"]}{uiCopy["components__sections__results"]["text_5"]}
          <a href={uiCopy["components__sections__results"]["text_6"]} target="_blank" rel="noopener noreferrer">
            {uiCopy["components__sections__results"]["text_7"]}</a>{uiCopy["components__sections__results"]["text_8"]}</p>
        {showMoreLink && (
          <Link className="mobile-results-link card-link" href={routes.results}>
            {uiCopy["components__sections__results"]["text_9"]}</Link>
        )}
      </div>
    </section>
  );
}
