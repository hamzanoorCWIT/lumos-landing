import { BookingActions } from "@/components/booking-actions";
import { getSiteData } from "@/lib/cms";

/** Closing call to action, shown again after the visitor has read the page. */
export async function LandingCta() {
  const { copy: uiCopy, site } = await getSiteData();
  const footer = uiCopy["components__layout__site-footer"];

  return (
    <section className="section category-cta" aria-labelledby="cta-title">
      <div className="container">
        <div className="category-cta-card">
          <h2 id="cta-title">{footer["text_3"]}<em>{footer["text_4"]}</em></h2>
          <p>{site.summary}</p>
          <BookingActions />
        </div>
      </div>
    </section>
  );
}
