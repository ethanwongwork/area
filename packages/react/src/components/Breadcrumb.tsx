import { LinkAnchor } from "./link-component.tsx";
import { Children, forwardRef } from "react";
import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../variants.ts";
import { Glyph } from "./Glyph.tsx";
import { Menu } from "./Menu.tsx";

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /** Keeps the trail on one line, as in a bar of one fixed height: the ancestors shorten with an ellipsis first and the current page keeps its words. */
  nowrap?: boolean;
}
export const Breadcrumb = /* @__PURE__ */ forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { className, nowrap, "aria-label": ariaLabel = "Breadcrumb", ...rest }, ref,
) {
  return <nav ref={ref} aria-label={ariaLabel} className={cx("area-breadcrumb", nowrap && "area-breadcrumb--nowrap", className)} {...rest} />;
});

/** BreadcrumbList's props: its element's own attributes. */
export type BreadcrumbListProps = HTMLAttributes<HTMLOListElement>;
export const BreadcrumbList = /* @__PURE__ */ forwardRef<HTMLOListElement, BreadcrumbListProps>(function BreadcrumbList(
  { className, ...rest }, ref,
) {
  return <ol ref={ref} className={cx("area-breadcrumb__list", className)} {...rest} />;
});

/** BreadcrumbItem's props: its element's own attributes. */
export type BreadcrumbItemProps = HTMLAttributes<HTMLLIElement>;
export const BreadcrumbItem = /* @__PURE__ */ forwardRef<HTMLLIElement, BreadcrumbItemProps>(function BreadcrumbItem(
  { className, ...rest }, ref,
) {
  return <li ref={ref} className={cx("area-breadcrumb__item", className)} {...rest} />;
});

const isWords = (part: ReactNode) => typeof part === "string" || typeof part === "number";
/** A page's words beside its icon are their own part, trimmed to their capitals (inset.css, "Line slots"): a flex row
 *  cannot trim the text it holds. Words alone need none. A link's words always are: in a one-line trail they shorten, and
 *  a link that cut itself would cut its own focus ring (system pass 2026-12-23, S4-01). */
const words = (children: ReactNode, always = false) => {
  const parts = Children.toArray(children);
  if (always && parts.length && parts.every(isWords)) return <span className="area-breadcrumb__text">{children}</span>;
  return parts.length > 1 && parts.some(isWords)
    ? Children.map(children, part => isWords(part) ? <span className="area-breadcrumb__text">{part}</span> : part)
    : children;
};

/** BreadcrumbLink's props: its element's own attributes. */
export type BreadcrumbLinkProps = AnchorHTMLAttributes<HTMLAnchorElement>;
export const BreadcrumbLink = /* @__PURE__ */ forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(function BreadcrumbLink(
  { className, children, ...rest }, ref,
) {
  return <LinkAnchor ref={ref} className={cx("area-breadcrumb__link", className)} {...rest}>{words(children, true)}</LinkAnchor>;
});

/** BreadcrumbPage's props: its element's own attributes. */
export type BreadcrumbPageProps = HTMLAttributes<HTMLSpanElement>;
export const BreadcrumbPage = /* @__PURE__ */ forwardRef<HTMLSpanElement, BreadcrumbPageProps>(function BreadcrumbPage(
  { className, children, ...rest }, ref,
) {
  return <span ref={ref} className={cx("area-breadcrumb__page", className)} {...rest} aria-current="page">{words(children)}</span>;
});

export interface BreadcrumbSeparatorProps extends HTMLAttributes<HTMLLIElement> {
  /** The mark between two pages; a chevron by default. */
  children?: ReactNode;
}
export const BreadcrumbSeparator = /* @__PURE__ */ forwardRef<HTMLLIElement, BreadcrumbSeparatorProps>(function BreadcrumbSeparator(
  { className, children, ...rest }, ref,
) {
  return <li ref={ref} className={cx("area-breadcrumb__separator", className)} {...rest} role="presentation" aria-hidden="true">{children ?? <Glyph name="chevron-down" rotate={270} />}</li>;
});

export interface BreadcrumbEllipsisProps extends HTMLAttributes<HTMLElement> {
  /**
   * The ancestors the trail hides. With them, the marker is a button that opens a Menu of those
   * pages; without them it stays a decorative mark.
   */
  items?: { label: ReactNode; href: string }[];
}
export const BreadcrumbEllipsis = /* @__PURE__ */ forwardRef<HTMLElement, BreadcrumbEllipsisProps>(function BreadcrumbEllipsis(
  { className, items, "aria-label": ariaLabel = "More pages", ...rest }, ref,
) {
  // The marker is Area's More glyph, as Pagination's gap is (visual pass, 2026-10-27: a typed "…" sat on the text's
  // baseline, below the chevrons' centre).
  if (!items?.length) return <span ref={ref as Ref<HTMLSpanElement>} role="img" aria-label={ariaLabel} className={cx("area-breadcrumb__ellipsis", className)} {...rest}><Glyph name="more" /></span>;
  const trigger = <button ref={ref as Ref<HTMLButtonElement>} type="button" aria-label={ariaLabel} className={cx("area-breadcrumb__ellipsis", className)} {...rest}><Glyph name="more" /></button>;
  // Rows are links, so a page opens like any other crumb (middle-click, a new tab, the router's own anchor).
  return <Menu trigger={trigger}>{items.map((item, index) => <LinkAnchor key={`${index}:${item.href}`} role="menuitem" href={item.href} className="area-menu__item"><span className="area-menu__text">{item.label}</span></LinkAnchor>)}</Menu>;
});
