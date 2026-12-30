import { Fragment } from "react";

/** Joins lines with `<br />`, matching the design's fixed line breaks. */
export function Multiline({ lines }: { lines: string[] }) {
  // Keyed by position: CMS editors may enter the same text on two lines.
  return lines.map((line, index) => (
    <Fragment key={index}>
      {index > 0 && <br />}
      {line}
    </Fragment>
  ));
}
