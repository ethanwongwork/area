// The app's link component (quality 2026-12-11, A1). Every part of Area that navigates (Link, Nav item, Breadcrumb
// link, Pagination, Card and Table links, Board card, Chip link, Citation, Mention, Badge as a link) draws its anchor
// through LinkAnchor, so one LinkProvider hands every in-app address to the app's router:
//
//   <LinkProvider component={NextLink}>…</LinkProvider>
//
// Without a provider LinkAnchor is a plain <a>, the same markup as before. This module is a client module (it creates
// a context); the parts render LinkAnchor as a JSX tag, so a part that was a server module stays one.
import { createContext, forwardRef, useContext } from "react";
import type { AnchorHTMLAttributes, JSXElementConstructor, ReactNode, RefAttributes } from "react";

/** What the link component receives: the anchor's own props, an address, and the ref. */
export type LinkComponentProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string } & RefAttributes<HTMLAnchorElement>;
/** A router's link (one that takes `href`, anchor props and a ref), or `"a"`. */
export type LinkComponent = "a" | JSXElementConstructor<LinkComponentProps>;

const LinkComponentContext = /* @__PURE__ */ createContext<LinkComponent>("a");

export interface LinkProviderProps {
  /** Rendered in place of `<a>` for every in-app address an Area part links to. */
  component: LinkComponent;
  children?: ReactNode;
}

/** Makes every navigating part render `component` instead of `<a>` for addresses inside the app. */
export function LinkProvider({ component, children }: LinkProviderProps) {
  return <LinkComponentContext.Provider value={component}>{children}</LinkComponentContext.Provider>;
}

/** The link component the nearest LinkProvider set, or `"a"`. */
export function useLinkComponent(): LinkComponent {
  return useContext(LinkComponentContext);
}

/**
 * The one rule for which links stay a plain `<a>` whatever the provider: no address (a disabled or inactive link),
 * a download, a target other than the same tab, an address with a scheme or a host (another site, `mailto:`, `tel:`;
 * a full URL counts as leaving even on the same origin, since a server render can't know the origin), and a place on
 * the same page (`#…`). Everything else is an address inside the app and goes through the router.
 */
export function opensOutsideApp({ href, target, download }: Pick<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "target" | "download">): boolean {
  if (href === undefined || href === null) return true;
  if (download !== undefined && download !== null && download !== false) return true;
  if (target && target !== "_self") return true;
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return true;
  return href.startsWith("#");
}

/** An anchor that navigating parts draw: the provider's component for an in-app address, else `<a>`. */
export const LinkAnchor = /* @__PURE__ */ forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement>>(function LinkAnchor(props, ref) {
  const Component = useContext(LinkComponentContext);
  if (Component === "a" || opensOutsideApp(props)) return <a {...props} ref={ref} />;
  return <Component {...props as AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }} ref={ref} />;
});
