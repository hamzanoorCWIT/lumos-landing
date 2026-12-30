import { getSiteData } from "@/lib/cms";
import { ConsultationButton } from "@/components/consultation";
import type { ReactNode } from "react";
import { SmartLink } from "./smart-link";

type SectionHeadingProps = {
  eyebrow: string;
  consultation?: string;
  children: ReactNode;
  /** Optional "see more" link shown beside the heading. */
  link?: { label: string; href: string };
};

export async function SectionHeading({ eyebrow, children, link, consultation }: SectionHeadingProps) {
  const { copy: uiCopy } = await getSiteData();

  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{children}</h2>
      </div>
      {consultation && <ConsultationButton className="text-link">{consultation} →</ConsultationButton>}
      {link && (
        <SmartLink className="text-link" href={link.href}>
          {link.label}
          <span aria-hidden="true"> {uiCopy["components__ui__section-heading"]["text_1"]}</span>
        </SmartLink>
      )}
    </div>
  );
}
