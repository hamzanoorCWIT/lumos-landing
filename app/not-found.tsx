import Link from "next/link";
import { getSiteData } from "@/lib/cms";

export default async function NotFound() {
  const { copy: uiCopy } = await getSiteData();
  const text = uiCopy["app__not-found"];

  return (
    <section className="hero lp-hero lp-not-found">
      <div className="container hero-content">
        <p className="eyebrow">{text["text_1"]}</p>
        <h1>{text["text_2"]}<em>{text["text_3"]}</em></h1>
        <p className="lp-hero-intro">{text["text_4"]}</p>
        <div className="actions">
          <Link className="button button-light" href="/">{text["text_7"]}</Link>
        </div>
      </div>
    </section>
  );
}
