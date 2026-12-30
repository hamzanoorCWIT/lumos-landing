import { FaqAccordion } from "@/components/ui/faq-accordion";
import { getSiteData } from "@/lib/cms";

import { SectionHeading } from "@/components/ui/section-heading";

type FaqProps = {
  questions?: { question: string; answer: string }[];
  dental?: boolean;
  /** Replaces the default section title. */
  heading?: string;
};

export async function Faq({ questions, dental = true, heading }: FaqProps) {
  const { copy: uiCopy, faqs } = await getSiteData();

  const items = questions?.length
    ? questions
    : faqs.filter(({ question }) => dental || !/\bdental exams?\b/i.test(question));
  if (!items.length) return null;

  return (
    <section className="section faq-section pale" id="questions">
      <div className="container">
        <SectionHeading eyebrow={uiCopy["components__sections__faq"]["text_1"]}>
          {heading ?? uiCopy["components__sections__faq"]["text_2"]}</SectionHeading>
        <FaqAccordion items={items} />
      </div>
    </section>
  );
}
