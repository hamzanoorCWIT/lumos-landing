"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { CmsContent } from "@/lib/cms-shared";

type ClientContent = Pick<CmsContent, "site" | "navigation" | "copy" | "mainSite">;
const CmsContext = createContext<ClientContent | null>(null);

export function CmsProvider({ content, children }: { content: ClientContent; children: ReactNode }) {
  return <CmsContext.Provider value={content}>{children}</CmsContext.Provider>;
}

export function useSiteData() {
  const content = useContext(CmsContext);
  if (!content) throw new Error("CMS provider is missing");
  return { site: content.site.site, copy: content.copy, mainSite: content.mainSite ?? "" };
}
