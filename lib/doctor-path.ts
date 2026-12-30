export function doctorPath(slug: string) {
  return "/our-doctors/" + (slug === "dr-shima" ? "dr-shima-elamin" : slug);
}
