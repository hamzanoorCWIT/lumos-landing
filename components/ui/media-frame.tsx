import Image from "next/image";
import type { ImageAsset } from "@/lib/media";
import { ResponsiveCopy } from "./responsive-copy";

type MediaFrameProps = {
  /** Image from the media registry; `null`/`undefined` shows the placeholder. */
  asset?: ImageAsset | null;
  /** Placeholder label describing the shot needed, e.g. "PHOTO: dentist with patient". */
  label: string;
  /** Shorter placeholder label for mobile. Defaults to "PHOTO" for photo placeholders. */
  mobileLabel?: string;
  className?: string;
  /** Rendered width hint for responsive images (see next/image `sizes`). */
  sizes?: string;
  /** Load immediately (above-the-fold images). */
  eager?: boolean;
};

/**
 * Sized media box. Sizing comes from the parent's CSS (`.placeholder` rules),
 * so swapping a placeholder for a real image never changes the layout.
 */
export function MediaFrame({
  asset,
  label,
  mobileLabel,
  className,
  sizes = "(max-width: 600px) 100vw, 33vw",
  eager = false,
}: MediaFrameProps) {
  const classes = ["placeholder", asset && "has-media", className]
    .filter(Boolean)
    .join(" ");

  if (asset) {
    return (
      <div className={classes}>
        <Image
          src={asset.src}
          alt={asset.alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          className="media-fill"
        />
      </div>
    );
  }

  const mobile = mobileLabel ?? (label.startsWith("PHOTO") ? "PHOTO" : label);
  return (
    <div className={classes}>
      <span>
        <ResponsiveCopy desktop={`[${label}]`} mobile={`[${mobile}]`} />
      </span>
    </div>
  );
}
