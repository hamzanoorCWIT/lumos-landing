import { getSiteData } from "@/lib/cms";
import type { ReactNode } from "react";
import { InstagramIcon } from "./ui/icons";

/**
 * Social icons row. Instagram and Facebook are placeholders until the
 * clinic's profile URLs are confirmed; pass extra links as children.
 */
export async function SocialLinks({ children }: { children?: ReactNode }) {
  const { copy: uiCopy } = await getSiteData();

  return (
    <div className="socials">
      <span aria-label={uiCopy["components__social-links"]["text_1"]}>
        <InstagramIcon />
      </span>
      <span aria-label={uiCopy["components__social-links"]["text_2"]}>{uiCopy["components__social-links"]["text_3"]}</span>
      {children}
    </div>
  );
}
