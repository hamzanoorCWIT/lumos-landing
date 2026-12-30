import type { CmsContent } from "./cms-shared";

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** Reject broken imports rather than silently presenting old content as backend content. */
export function validateContent(value: unknown): asserts value is CmsContent {
  if (!object(value)) throw new Error("Invalid WordPress content document");
  for (const key of ["site", "content", "media", "navigation", "treatments", "legacy", "copy"]) {
    if (!object(value[key])) throw new Error(`Missing WordPress content section: ${key}`);
  }
  const content = value.content as Record<string, unknown>;
  for (const key of ["stats", "specialties", "concerns", "benefits", "steps", "results", "doctors", "offers", "faqs"]) {
    if (!Array.isArray(content[key])) throw new Error(`Invalid WordPress collection: ${key}`);
  }
  const catalog = value.treatments as Record<string, unknown>;
  if (!Array.isArray(catalog.categories) || !Array.isArray(catalog.treatmentGroups)) throw new Error("Invalid treatment catalog");
  const site = (value.site as Record<string, unknown>).site;
  if (!object(site) || typeof site.name !== "string" || !object(site.phone) || !object(site.email)) throw new Error("Invalid clinic settings");
  if (!Array.isArray(value.reviews)) throw new Error("Invalid reviews collection");
  for (const page of Object.values(value.legacy as Record<string, unknown>)) {
    if (!object(page) || typeof page.title !== "string" || typeof page.intro !== "string" || !Array.isArray(page.blocks)) throw new Error("Invalid page content");
  }
  for (const copy of Object.values(value.copy as Record<string, unknown>)) {
    if (!object(copy) || Object.values(copy).some(text => typeof text !== "string")) throw new Error("Invalid interface copy");
  }
  if (value.instagram !== undefined) {
    const ig = value.instagram;
    if (!object(ig) || typeof ig.handle !== "string" || typeof ig.href !== "string" || typeof ig.posts !== "number"
      || typeof ig.followers !== "number" || !Array.isArray(ig.links) || !(ig.avatar === null || object(ig.avatar))) throw new Error("Invalid Instagram settings");
  }
  if (value.seo !== undefined) {
    if (!object(value.seo)) throw new Error("Invalid SEO settings");
    for (const page of Object.values(value.seo)) {
      if (!object(page) || typeof page.path !== "string" || !page.path.startsWith("/") || typeof page.defaultPath !== "string"
        || !Array.isArray(page.previousPaths) || ["title", "description", "focusKeyword", "canonical"].some(key => typeof page[key] !== "string")) throw new Error("Invalid page SEO");
    }
  }
  const data = value as unknown as CmsContent;
  const groupIds = new Set(data.treatments.treatmentGroups.map(group => group.id));
  for (const category of data.treatments.categories) {
    if (category.groupIds.some(id => !groupIds.has(id))) throw new Error("Category references an unknown treatment group");
  }
  for (const group of data.treatments.treatmentGroups) {
    if (!data.legacy[group.id] || group.treatments.some(treatment => !data.legacy[treatment.slug])) throw new Error("Treatment catalog references a missing content page");
  }
  for (const review of data.reviews) {
    if (!Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5 || Number.isNaN(Date.parse(review.publishedAt))) throw new Error("Invalid review rating or date");
  }
}
