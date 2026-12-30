import type { ReactNode } from "react";

type ResponsiveCopyProps = {
  desktop: ReactNode;
  /** Falls back to the desktop copy when omitted. */
  mobile?: ReactNode;
};

/** Renders different copy at desktop and mobile widths (toggled in CSS). */
export function ResponsiveCopy({ desktop, mobile }: ResponsiveCopyProps) {
  return (
    <>
      <span className="desktop-copy">{desktop}</span>
      <span className="mobile-copy">{mobile ?? desktop}</span>
    </>
  );
}
