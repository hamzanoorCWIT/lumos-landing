/**
 * Treatment catalog: the single source of truth for treatment pages,
 * category pages and the navigation menus.
 */

/** Icons available to treatment groups and items (rendered by `CategoryIcon`). */
export type CategoryIconName =
  | "activity"
  | "apple"
  | "bolt"
  | "braces"
  | "bulb"
  | "clinic"
  | "clipboard"
  | "crown"
  | "droplet"
  | "flask"
  | "grid"
  | "heart"
  | "hourglass"
  | "implant"
  | "layers"
  | "leaf"
  | "minus-circle"
  | "phone"
  | "refresh"
  | "shield"
  | "smile"
  | "sparkles"
  | "star"
  | "sun"
  | "syringe"
  | "tooth"
  | "user";

export type Treatment = {
  slug: string;
  name: string;
  icon: CategoryIconName;
  groupId: GroupId;
};

export type GroupId =
  // Dermatology
  | "skin-conditions"
  | "skin-rejuvenation"
  | "hair-scalp"
  | "dermatological-laser"
  // Laser treatments
  | "laser-hair-removal-areas"
  | "q-switch-treatments"
  | "fotona-treatments"
  // Medical aesthetics
  | "injectable-treatments"
  | "skin-boosters-rejuvenation"
  | "prp-treatments"
  | "body-treatments"
  | "advanced-facial-treatments"
  // Skincare
  | "signature-facial-treatments"
  | "medical-facials"
  | "skin-peels"
  | "other-skincare"
  // IV drip therapy
  | "iv-drips"
  // Dental
  | "general-dentistry"
  | "preventive-dentistry"
  | "restorative-dentistry"
  | "cosmetic-dentistry"
  | "crowns-bridges"
  | "root-canal-treatment"
  | "gum-periodontics"
  | "implant-dentistry"
  | "oral-surgery"
  | "dentures-prosthodontics"
  | "pediatric-dentistry"
  | "dental-laser"
  | "dental-sedation";

/** A service from the clinic's menu. `href` is set only where a page covers it. */
export type Service = {
  name: string;
  href?: string;
  /** Short line shown under the name on the service card. */
  description?: string;
};

export type TreatmentGroup = {
  id: GroupId;
  title: string;
  icon: CategoryIconName;
  summary: string;
  /** Longer introduction on the category page; defaults to `summary`. */
  description?: string;
  /** Label for the category page's link to this group; defaults to "View <title>". */
  linkLabel?: string;
  /** Copy for the group page's sections. */
  page?: PageCopy;
  /** Services in the clinic's menu order; shown on the group and category pages. */
  services: Service[];
  /** Treatment pages that belong to this group (breadcrumbs, related treatments). */
  treatments: Treatment[];
  /** Category whose URL the group page lives under: /<category>/<slug>. */
  category: CategorySlug;
  /** URL segment for the group page. */
  slug: string;
};

export type CategorySlug =
  | "dermatology"
  | "laser-hair"
  | "aesthetics"
  | "skincare"
  | "iv-drip-therapy"
  | "dentistry";

export type Category = {
  slug: CategorySlug;
  name: string;
  eyebrow: string;
  /** Page headline; the `emphasis` part renders in italics. */
  headline: { text: string; emphasis: string };
  intro: string;
  groupIds: GroupId[];
  /** Doctor category whose doctors are listed on the page. */
  doctorCategory?: DoctorCategory;
  /** Copy for this category page's shared sections, in place of the site-wide defaults. */
  page?: PageCopy;
};

/**
 * Copy for a category or group page's sections, in place of the site-wide defaults.
 * Every part is optional; empty values (as WordPress returns them) also fall back.
 */
export type PageCopy = {
  /** Hero eyebrow on a group page (a category uses its own `eyebrow`). */
  eyebrow?: string;
  sidebar?: { heading: string; text: string; button: string };
  /** The group page's treatment cards section; `items` give each card's description by service name. */
  services?: { eyebrow: string; heading: string; intro: string; items: { name: string; description: string }[] };
  /** The group page's "also in this category" section; `items` give each card's description. */
  related?: { eyebrow: string; heading: string; items: { groupId: string; description: string }[] };
  /** The specialists section: `paragraphs` introduce the team, `biography` replaces a sole doctor's. */
  doctors?: { eyebrow?: string; heading: string; paragraphs?: string[]; link: string; biography?: string };
  steps?: { eyebrow: string; heading: string; items: { title: string; description: string }[] };
  /** FAQ section title, when the page content does not carry one. */
  faqHeading?: string;
  cta?: { heading: string; text: string };
};

/** @deprecated Use `PageCopy`. */
export type CategoryPageCopy = PageCopy;

export type DoctorCategory = "dentistry" | "aesthetics" | "dermatology";

export const treatmentHref = (slug: string) => `/treatments/${slug}`;
export const categoryHref = (slug: CategorySlug) => `/${slug}`;
