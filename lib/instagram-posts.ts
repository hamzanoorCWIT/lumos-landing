/**
 * Homepage Instagram section types. The profile, counts and post links come from
 * WordPress ("Instagram section" record, `instagram` in /wp-json/lumos/v1/content).
 * Posts and reels are shown with Instagram's official embed (photos and videos
 * load from instagram.com in the visitor's browser; nothing is copied to this site).
 */
export type InstagramSettings = {
  handle: string;
  href: string;
  /** Profile picture from the WordPress Media Library; null shows no picture. */
  avatar: { src: string } | null;
  posts: number;
  followers: number;
  /** Post links in display order, e.g. https://www.instagram.com/<account>/reel/<id>/ or /p/<id>/. */
  links: string[];
};

export type InstagramEmbed = {
  /** Instagram shortcode, from the post URL. */
  id: string;
  kind: "reel" | "p";
  /** Account that posted it (collab posts also show the clinic's account). */
  author: string;
};

/** Builds an embed from a post link; returns null for a link that is not an Instagram post. */
export function embedFromLink(link: string, defaultAuthor: string): InstagramEmbed | null {
  const match = link.match(/instagram\.com\/(?:([^/]+)\/)?(reel|p)\/([^/?#]+)/);
  if (!match) return null;
  return { author: match[1] ?? defaultAuthor, kind: match[2] as InstagramEmbed["kind"], id: match[3] };
}
