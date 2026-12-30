/** Shapes of the photos and videos WordPress sends; the files live in its Media Library. */

export type ImageAsset = { src: string; alt: string };
/** A self-hosted file, or a YouTube video (embedded via youtube-nocookie.com). */
export type VideoAsset = { src: string; poster?: string } | { youtubeId: string };

export type MediaLibrary = {
  /** Fixed page slots by key, e.g. "clinic-lounge"; null shows the grey placeholder. */
  images: Record<string, ImageAsset | null>;
  videos: Record<string, VideoAsset | null>;
  /** Photos by treatment group id and by treatment slug. */
  groupImages: Partial<Record<string, ImageAsset>>;
  treatmentImages: Partial<Record<string, ImageAsset>>;
  /** Page banner photos by group id and by treatment slug. */
  insideBanners?: { groups?: Record<string, ImageAsset | null>; treatments?: Record<string, ImageAsset | null> };
};
