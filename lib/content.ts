import type { ImageAsset, VideoAsset } from "./media";
import type { CategorySlug, DoctorCategory } from "./treatments";

/** Content types. The content itself comes from WordPress; see lib/cms.ts. */

export type Specialty = {
  id: CategorySlug;
  name: string;
  photo: string;
  description: string;
  treatments: string;
  mobileTreatments: string;
  /** Card photo (set in the CMS; empty shows a placeholder). */
  image?: ImageAsset | null;
};

/** A homepage "What brings you to Lumos?" card. */
export type Concern = {
  id: string;
  /** Each entry renders on its own line. */
  titleLines: string[];
  video: string;
  description: string;
  mobileDescription?: string;
  href: string;
  /** Card video (set in the CMS; empty shows a placeholder). */
  media?: VideoAsset | null;
};

export type Step = {
  title: string;
  description: string;
  mobileDescription: string;
  image?: ImageAsset | null;
};

export type Doctor = {
  slug: string;
  name: string;
  role: string;
  mobileRole?: string;
  /** Description used in the Dentistry menu; doctors without it are not listed there. */
  menuRole?: string;
  categories: DoctorCategory[];
  biography: string;
  /** Portrait (4:5). */
  image?: ImageAsset | null;
  /** Profile page details; absent until WordPress provides them (lib/doctor-profiles.json is used). */
  profile?: DoctorProfile | null;
};

export type DoctorProfile = {
  about: string[];
  credentials: string[];
  /** `href` is an app route, e.g. "/treatments/veneers". */
  treatments: { label: string; href: string }[];
};

/** A homepage "Our Insurance Partners" logo. Width/height are the file's pixel size. */
export type InsurancePartner = {
  name: string;
  image: ImageAsset & { width: number; height: number };
};

export type BlogBlock =
  | { type: "p" | "h2" | "h3"; text: string }
  | { type: "ul"; items: string[] }
  /** First row is the header row. */
  | { type: "table"; rows: string[][] };

export type BlogPost = {
  slug: string;
  title: string;
  /** Publication date, YYYY-MM-DD. */
  date: string;
  summary: string;
  /** Card and banner photo (3:2); null shows no photo. */
  image?: ImageAsset | null;
  blocks: BlogBlock[];
};

export type Faq = {
  question: string;
  answer: string;
};

export type Offer = {
  category: string;
  title: string;
  description: string;
  photo: string;
  cta: string;
  href: string;
  external?: boolean;
  featured?: boolean;
  image?: ImageAsset | null;
};

export type Benefit = {
  title: string;
  description: string;
  /** Extra copy shown on desktop only. */
  desktopSuffix?: string;
};

export type Stat = {
  value: string;
  label: string;
};

/** A before/after result; each side may be empty until its photo is uploaded. */
export type Result = {
  title: string;
  images: { before: ImageAsset | null; after: ImageAsset | null } | null;
};
