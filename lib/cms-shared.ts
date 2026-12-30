import type { Benefit, BlogPost, Concern, Doctor, Faq, InsurancePartner, Offer, Result, Specialty, Stat, Step } from "./content";
import type { ImageAsset, MediaLibrary } from "./media";
import type { NavEntry, NavGroup, routes } from "./navigation";
import type { site } from "./site";
import type { Category, CategorySlug, GroupId, Treatment, TreatmentGroup } from "./treatments";
import type { LegacyPage } from "./legacy-content";
import type { GoogleReview } from "./review-parser";
import type { InstagramSettings } from "./instagram-posts";
import { buildPathMaps, normalizePath, publicHref, type PageSeo } from "./seo";

type Widen<T> = T extends string ? string : T extends number ? number : T extends boolean ? boolean : T extends object ? { -readonly [K in keyof T]: Widen<T[K]> } : T;
export type CmsContent = {
  site: { site: Widen<typeof site> };
  // List items carry their own photos/videos, so editors can add new ones in the CMS.
  content: { stats: Stat[]; specialties: Specialty[]; concerns: Concern[]; benefits: Benefit[]; steps: Step[]; doctors: Doctor[]; offers: Offer[]; faqs: Faq[]; results: Result[]; insurancePartners?: InsurancePartner[] };
  media: MediaLibrary;
  navigation: { routes: typeof routes; mainNav: NavEntry[]; mobileNav: NavEntry[]; desktopFooterNav: NavGroup[]; mobileFooterNav: NavGroup[] };
  treatments: { categories: Category[]; treatmentGroups: TreatmentGroup[] };
  legacy: Record<string, LegacyPage>;
  copy: Record<string, Record<string, string>>;
  reviews: GoogleReview[];
  /** Address of the main website; internal links are sent there. Set by the loader. */
  mainSite?: string;
  /** Blog articles, newest first. */
  blogs?: BlogPost[];
  /** Homepage Instagram section; absent until the WordPress record exists. */
  instagram?: InstagramSettings;
  /** Yoast SEO and public URL of every page, by content record key; absent until WordPress provides it. */
  seo?: Record<string, PageSeo>;
};

/** Interface text from WordPress, or `fallback` while the label does not exist there yet. */
export function copyLabel(copy: CmsContent["copy"], group: string, key: string, fallback: string) {
  return copy[group]?.[key] || fallback;
}

/** Puts `value` into a label template: "About %s" → "About Dr. Shima". */
export function fillLabel(template: string, value: string) {
  return template.replace("%s", value);
}

/** Pure adapter shared by server loaders and interactive client components. */
export function buildSiteData(data: CmsContent) {
  const { categories, treatmentGroups } = data.treatments;
  const allTreatments = treatmentGroups.flatMap(group => group.treatments);
  const getGroup = (id: GroupId) => {
    const group = treatmentGroups.find(item => item.id === id);
    if (!group) throw new Error(`Unknown treatment group: ${id}`);
    return group;
  };
  const getCategory = (slug: CategorySlug) => {
    const category = categories.find(item => item.slug === slug);
    if (!category) throw new Error(`Unknown category: ${slug}`);
    return category;
  };
  const paths = buildPathMaps(data.seo);
  const href = (path: string) => (data.mainSite ?? "") + publicHref(path, paths.toPublic);
  const seoByRoute = new Map(Object.values(data.seo ?? {}).map(page => [normalizePath(page.defaultPath), page]));
  return {
    ...data.content, ...data.media, ...data.navigation,
    mobileNav: data.navigation.mainNav,
    site: data.site.site,
    featuredDoctors: data.content.doctors,
    legacyContent: data.legacy,
    reviews: data.reviews,
    instagram: data.instagram ?? null,
    categories, treatmentGroups, allTreatments, getGroup, getCategory,
    getTreatment: (slug: string) => allTreatments.find(item => item.slug === slug),
    getGroupBySlug: (category: CategorySlug, slug: string) => treatmentGroups.find(item => item.category === category && item.slug === slug),
    groupsOwnedBy: (category: CategorySlug) => treatmentGroups.filter(item => item.category === category),
    groupHref: (id: GroupId) => { const group = getGroup(id); return href(id === "iv-drips" ? "/iv-drip-therapy" : `/${group.category}/${group.slug}`); },
    serviceFor: (treatment: Treatment) => getGroup(treatment.groupId).services.find(
      service => service.href === href(`/treatments/${treatment.slug}`),
    ),
    treatmentHref: (slug: string) => href(`/treatments/${slug}`),
    categoryHref: (slug: CategorySlug) => href(`/${slug}`),
    /** URL of a main-website page ("/about" → its current address on the main site). */
    href,
    paths,
    /** Yoast SEO of the page an app route renders. */
    seoFor: (route: string) => seoByRoute.get(normalizePath(route)),
    whatsappMessageHref: (message: string) => `${data.site.site.whatsappHref}?text=${encodeURIComponent(message)}`,
    copy: data.copy,
    /** Interface text by copy group and key, with the built-in text as fallback. */
    label: (group: string, key: string, fallback: string) => copyLabel(data.copy, group, key, fallback),
    /** Extra image/video slots set in WordPress, e.g. "home-clinic"; undefined while unset. */
    imageSlot: (key: string) => data.media.images[key] || undefined,
    videoSlot: (key: string) => data.media.videos[key] || undefined,
    /** Banner photo of a treatment (by slug), else of its group; null when WordPress has neither. */
    insideBanner: (group: GroupId, alt: string, slug?: string): ImageAsset | null => {
      const banners = data.media.insideBanners;
      const src = (slug && banners?.treatments?.[slug]?.src) || banners?.groups?.[group]?.src;
      return src ? { src, alt } : null;
    },
    insurancePartners: Array.isArray(data.content.insurancePartners) ? data.content.insurancePartners : [],
    blogs: Array.isArray(data.blogs) ? data.blogs : [],
  };
}

/** Restore optional values after ACF turns missing fields into empty strings/groups. */
export function normalizeCmsValues(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalizeCmsValues);
  if (!value || typeof value !== "object") return value;
  const result: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    if (["mobileDescription", "mobileRole", "desktopSuffix", "youtubeId", "poster"].includes(key) && !item) continue;
    const normalized = normalizeCmsValues(item);
    if (key === "menu" && (!normalized || !(normalized as { id?: string }).id)) continue;
    if (key === "link" && (!normalized || !(normalized as { href?: string }).href)) continue;
    result[key] = normalized;
  }
  return result;
}
