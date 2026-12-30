import type { CmsContent } from "./cms-shared";
import type { NavEntry, NavGroup } from "./navigation";

const key = (label: string) => label.trim().toLowerCase().replace(/\s+/g, " ");

/** Use the service cards as the source of truth, before WordPress slug mapping.
 * The same label can refer to different procedures in two menu columns. */
export function resolveMenuLinks({ navigation, treatments }: CmsContent) {
  const groups = new Map(treatments.treatmentGroups.map(group => [
    group.id === "iv-drips" ? "/iv-drip-therapy" : `/${group.category}/${group.slug}`, group,
  ]));

  function resolveEntry(entry: NavEntry): NavEntry {
    const { menu } = entry;
    if (!menu) return entry;
    const columns = menu.columns.map(column => {
      if (column.type !== "links") return column;
      const group = groups.get(column.href?.replace(/\/+$/, "") ?? "") ??
        treatments.treatmentGroups.find(g => g.category === entry.href.slice(1) && key(g.title) === key(column.title));
      if (!group) return column;
      const services = new Map(group.services.map(s => [key(s.name), s.href]));
      const items = column.items.map(item => {
        const href = services.get(key(item.label));
        if (href) return { ...item, href };
        const treatment = group.treatments.find(t => key(t.name) === key(item.label));
        return treatment ? { ...item, href: `/treatments/${treatment.slug}` } : item;
      });
      return { ...column, items, href: group.id === "iv-drips" ? entry.href : `/${group.category}/${group.slug}` };
    });
    return { ...entry, menu: { ...menu, href: entry.href, columns } };
  }

  function footer(group: NavGroup) {
    const links = group.links.map(link => {
      if (["journal", "blogs"].includes(key(link.label))) return { label: "Blogs", href: "/blogs" };
      if (key(link.label) === "laser & fotona" && link.href === "/treatments/fotona-laser") {
        return { ...link, href: "/laser-hair/fotona" };
      }
      return link;
    });
    if (key(group.title) === "clinic") {
      if (!links.some(link => link.href === "/about")) links.unshift({ label: "About Lumos", href: "/about" });
      return { ...group, title: "Other Pages", links };
    }
    return { ...group, links };
  }

  return {
    ...navigation,
    mainNav: navigation.mainNav.map(resolveEntry),
    desktopFooterNav: navigation.desktopFooterNav.map(footer),
    mobileFooterNav: navigation.mobileFooterNav.map(footer),
  };
}
