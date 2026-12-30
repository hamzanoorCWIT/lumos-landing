import type { NavLink } from "./navigation";
import type { CategoryIconName } from "./treatments";

export type { CategoryIconName } from "./treatments";

export type MegaMenuItem = {
  label: string;
  href: string;
  icon: CategoryIconName;
};

export type MenuDoctor = {
  name: string;
  role: string;
  href: string;
};

type ColumnBase = {
  title: string;
  /** Page the column heading links to (the treatment group page). */
  href?: string;
  icon: CategoryIconName;
  /** "All …" link at the bottom of the column. */
  link?: NavLink;
  /** Visually separated, tinted column (last column in the designs). */
  featured?: boolean;
};

export type MegaMenuColumn =
  | (ColumnBase & { type: "links"; items: MegaMenuItem[] })
  | (ColumnBase & { type: "doctors"; doctors: MenuDoctor[] });

export type MegaMenu = {
  id: string;
  label: string;
  /** Overview page for the whole menu. */
  href: string;
  columns: MegaMenuColumn[];
};
