import type { ReactNode } from "react";
import type { CategoryIconName } from "@/lib/treatments";
import { StrokeIcon } from "./icons";

/** 24×24 stroke paths. Typed against the union so every name has an icon. */
const paths: Record<CategoryIconName, ReactNode> = {
  activity: <path d="M3 12h4l3-7 4 14 3-7h4" />,
  apple: (
    <>
      <path d="M12 7.5c-1.6-1-5.2-1.4-6.6 1.6-1.4 3-.4 7.4 2 10.2 1.3 1.5 2.8 1.9 4.6 1.1 1.8.8 3.3.4 4.6-1.1 2.4-2.8 3.4-7.2 2-10.2-1.4-3-5-2.6-6.6-1.6Z" />
      <path d="M12 7.5c0-2 1-3.6 3-4.5" />
    </>
  ),
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />,
  braces: <path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16" />,
  bulb: (
    <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z" />
  ),
  clinic: (
    <>
      <path d="M4 21V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v16M3 21h18" />
      <path d="M12 7v6M9 10h6M10 21v-4h4v4" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V3h6v1M9 13l2 2 4-4" />
    </>
  ),
  crown: <path d="m3 8 4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8Z" />,
  droplet: <path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11Z" />,
  flask: <path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7 15h10" />,
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  heart: (
    <path d="M12 20s-8-4.6-8-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.8C20 15.4 12 20 12 20Z" />
  ),
  hourglass: (
    <path d="M6 3h12M6 21h12M7 3v3c0 3 5 4 5 6s-5 3-5 6v3M17 3v3c0 3-5 4-5 6s5 3 5 6v3" />
  ),
  implant: <path d="M8 3h8l-1 4H9L8 3ZM10 7h4l-.5 12L12 21l-1.5-2L10 7ZM9.6 10.5h4.8M9.8 13.5h4.4M10 16.5h4" />,
  layers: <path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5" />,
  leaf: <path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15ZM5 19l8-8" />,
  "minus-circle": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12h8" />
    </>
  ),
  refresh: <path d="M20 11a8 8 0 0 0-14.6-4.3M4 4v4h4M4 13a8 8 0 0 0 14.6 4.3M20 20v-4h-4" />,
  shield: <path d="M12 3 4.5 6v6c0 4.6 3.2 7.8 7.5 9 4.3-1.2 7.5-4.4 7.5-9V6L12 3Z" />,
  smile: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
    </>
  ),
  sparkles: (
    <path d="m11 3 1.7 4.8L17.5 9.5l-4.8 1.7L11 16l-1.7-4.8L4.5 9.5l4.8-1.7L11 3ZM18 14l.8 2.2 2.2.8-2.2.8L18 20l-.8-2.2-2.2-.8 2.2-.8L18 14Z" />
  ),
  star: (
    <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9L12 3Z" />
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  syringe: <path d="m15 5 4 4L9 19H5v-4L15 5ZM18 2l4 4M20 4l-3 3M11 9l2 2M8 12l2 2M5 19l-3 3" />,
  tooth: (
    <path d="M7 3C4.8 3 3 4.8 3 7.2c0 2 .8 3.4 1.5 5 .7 1.7.9 4 1.3 6 .3 1.6 1 2.8 2 2.8 1.6 0 1.6-5.5 4.2-5.5s2.6 5.5 4.2 5.5c1 0 1.7-1.2 2-2.8.4-2 .6-4.3 1.3-6 .7-1.6 1.5-3 1.5-5C21 4.8 19.2 3 17 3c-1.8 0-2.7 1-5 1S8.8 3 7 3Z" />
  ),
  phone: (
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
};

type CategoryIconProps = {
  name: CategoryIconName;
  /** "lg" for column headings, "sm" for list items. */
  size?: "sm" | "lg";
};

/** Icon in a round outlined badge, as used in the mega menu. */
export function CategoryIcon({ name, size = "sm" }: CategoryIconProps) {
  return (
    <span className={`category-icon category-icon-${size}`}>
      <StrokeIcon size={size === "lg" ? 18 : 15}>{paths[name]}</StrokeIcon>
    </span>
  );
}
