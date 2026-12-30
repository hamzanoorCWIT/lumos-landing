/** `lang: "ar"` marks an Arabic paragraph (policy pages), shown right-to-left. */
export type LegacyBlock = { type: string; text: string; lang?: string };
export type LegacyPage = {
  source: string;
  title: string;
  intro: string;
  blocks: LegacyBlock[];
  /** Page H1 when it differs from the menu name (treatment pages). */
  heading?: string;
  /** Closing appointment banner (treatment pages). */
  banner?: { heading: string; button: string };
  /** Banner paragraph under the H1 (treatment pages); lib/treatment-banner.ts when empty. */
  heroIntro?: string;
  /** Date the page takes effect, YYYY-MM-DD (policy pages). */
  effectiveDate?: string;
};
