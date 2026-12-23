// Empty state: says a region has nothing to show yet, and how to fill it. An icon on a soft tile,
// a title, a muted line and actions, centred in the region. Spec: docs/specs/empty-state.md.
import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { emptyStateVariants, type VariantProps, MANIFESTS } from "../variants.ts";

type EmptyStateVariants = VariantProps<typeof MANIFESTS.emptyState>;

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  /** What is missing, in a few words: "No results", "No pages yet". */
  title?: ReactNode;
  /** One or two sentences on why it is empty or what fills it. */
  description?: ReactNode;
  /** A glyph for the tile: an Area `Glyph` (drawn at the tile's size) or any 16-grid SVG icon. Decorative. */
  icon?: ReactNode;
  /** The ways to fill the region: one or two Buttons, or a Link. */
  actions?: ReactNode;
  /** `md` (default) for a page or main region; `sm` inside a panel, list or popover. */
  size?: EmptyStateVariants["size"];
  /**
   * The title's heading level: the page's next one.
   * @default 2
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /**
   * The title's element, for `p`: where a heading would break the outline. Use `headingLevel` for a heading.
   * @default "h2"
   */
  titleAs?: "h2" | "h3" | "h4" | "h5" | "h6" | "p";
}

export const EmptyState = /* @__PURE__ */ forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { title, description, icon, actions, size, titleAs, headingLevel, className, ...rest },
  ref,
) {
  const Title = headingLevel ? `h${headingLevel}` as "h2" : titleAs ?? "h2";
  return (
    <div ref={ref} className={emptyStateVariants({ size }, className)} {...rest}>
      {icon ? <span className={emptyStateVariants.element("icon")} aria-hidden="true">{icon}</span> : null}
      {title || description ? (
        <div className={emptyStateVariants.element("content")}>
          {title ? <Title className={emptyStateVariants.element("title")}>{title}</Title> : null}
          {description ? <p className={emptyStateVariants.element("description")}>{description}</p> : null}
        </div>
      ) : null}
      {actions ? <div className={emptyStateVariants.element("actions")}>{actions}</div> : null}
    </div>
  );
});

export { emptyStateVariants };
