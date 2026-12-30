import type { MegaMenu } from "./mega-menu";

/** Menu types and page paths. The menus themselves come from WordPress; see lib/cms.ts. */

export type NavLink = {
  label: string;
  href: string;
};

/** Top-level nav entry; entries with a `menu` open a dropdown panel. */
export type NavEntry = NavLink & { menu?: MegaMenu };

/** Footer links may be unlinked placeholders (e.g. pages not built yet). */
export type FooterLink = {
  label: string;
  href?: string;
};

export type NavGroup = {
  title: string;
  links: FooterLink[];
};

export const routes = {
  home: "/",
  treatments: "/treatments",
  dentistry: "/dentistry",
  aesthetics: "/aesthetics",
  dermatology: "/dermatology",
  laserHair: "/laser-hair",
  skincare: "/skincare",
  ivDripTherapy: "/iv-drip-therapy",
  doctors: "/doctors",
  results: "/results",
  offers: "/offers",
  about: "/about",
} as const;
