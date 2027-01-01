// Section heading: a titled group on a page. Spec: docs/specs/section-heading.md.
import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../variants.ts";

export interface SectionHeadingProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** The heading, at the strong weight; a count can follow it in the muted ink. */
  title: ReactNode;
  /** A muted line under the heading. */
  lede?: ReactNode;
  /**
   * The heading's level in the page's outline.
   * @default 2
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** @deprecated Use `headingLevel`. */
  level?: 2 | 3 | 4 | 5 | 6;
  /** The heading element's id, for aria-labelledby on its section. */
  titleId?: string;
}

/** A titled group on a page: the title trimmed to its cap and baseline, a muted lede a line under it. */
export const SectionHeading = /* @__PURE__ */ forwardRef<HTMLDivElement, SectionHeadingProps>(function SectionHeading(
  { title, lede, level, headingLevel = level ?? 2, titleId, className, ...rest }, ref,
) {
  const Heading = `h${headingLevel}` as "h2";
  return (
    <div ref={ref} className={cx("area-section-heading", className)} {...rest}>
      <Heading className="area-section-heading__title" id={titleId}>{title}</Heading>
      {lede ? <p className="area-section-heading__lede">{lede}</p> : null}
    </div>
  );
});
