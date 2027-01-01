import { cutTitle } from "./cut-title.ts";
import { LinkAnchor } from "./link-component.tsx";
import { createContext, forwardRef, useContext, useId, useRef } from "react";
import { useControllableValue } from "./controllable-value.ts";
import { useLayoutEffect } from "./layout-effect.ts";
import type { AnchorHTMLAttributes, HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode, Ref } from "react";
import { cx, navVariants, tooltipVariants, MANIFESTS, type VariantProps } from "../variants.ts";
import { Glyph } from "./Glyph.tsx";
import { AnchoredTooltip } from "./Overlays.tsx";
import { useMergedRefs } from "./merge-refs.ts";
import { measureSoon, observeLayout } from "./after-layout.ts";

/**
 * Site navigation, vertical or horizontal.
 *
 * Composed rather than configured: a `Nav` holds `NavGroup`s and `NavItem`s, because a
 * sidebar's shape is the caller's, not the component's. Passing a tree of objects would
 * mean inventing a schema for icons, counts, badges and nesting, and every real navigation
 * eventually needs something that schema lacks.
 */
export interface NavProps extends HTMLAttributes<HTMLElement> {
  /** The axis. Vertical is the sidebar case and the default. */
  orientation?: "vertical" | VariantProps<typeof MANIFESTS.nav>["orientation"];
  /**
   * How the current location is marked. A filled plate by default; `marker`, a compact rail; `trough` (horizontal), a
   * strip of open documents: the items share a trough, a hairline between those at rest, and the current one is a
   * plate in the ground's own color that glides to the next current item, as Segmented's plate does.
   */
  selection?: VariantProps<typeof MANIFESTS.nav>["selection"];
}

/** The Nav's axis, for the rules between its runs. */
const NavAxis = /* @__PURE__ */ createContext<NavProps["orientation"]>("vertical");

/** The current item's box in a trough: its row when it has actions, else the item itself. */
const CURRENT = ':scope > .area-nav__item[aria-current]:not([aria-current="false"]), :scope > .area-nav__row > .area-nav__item[aria-current]:not([aria-current="false"])';

export const Nav = /* @__PURE__ */ forwardRef<HTMLElement, NavProps>(function Nav(
  { orientation = "vertical", selection, className, children, onKeyDown, ...rest },
  ref,
) {
  // A trough's plate (docs/specs/nav.md, "Trough"): measured once the current item is known, and again whenever an item
  // becomes current, is added or removed, or changes size, so it glides there (`data-plate`, `--_plate-x`, `--_plate-w`).
  // Until it has measured (and in static markup) the current row paints its own plate.
  const own = useRef<HTMLElement | null>(null);
  const ownRef = useMergedRefs(own, ref);
  const trough = selection === "trough";
  useLayoutEffect(() => {
    const host = own.current;
    if (!trough || !host) return;
    const place = () => {
      const item = host.querySelector<HTMLElement>(CURRENT);
      const box = item?.parentElement?.classList.contains("area-nav__row") ? item.parentElement : item;
      if (!box) { host.removeAttribute("data-plate"); return; }
      const outer = host.getBoundingClientRect(), inner = box.getBoundingClientRect();
      // In the trough's own pixels, whatever scale or zoom it is drawn at, and in its scrolled content's coordinates.
      const laidOut = host.offsetWidth;
      const factor = laidOut ? outer.width / laidOut : 1;
      host.style.setProperty("--_plate-x", `${(inner.left - outer.left) / factor - host.clientLeft + host.scrollLeft}px`);
      host.style.setProperty("--_plate-w", `${inner.width / factor}px`);
      host.setAttribute("data-plate", "");
    };
    // Measured at the next frame, first and on every resize or change inside the trough, with the layout already done
    // (after-layout.ts): measured at once, it forced the whole page's layout inside the click that made the change (114 ms
    // on the Library's card open, final pass 2026-11-25).
    let stop = observeLayout([host, ...host.children], place);
    const changes = typeof MutationObserver === "function" ? new MutationObserver(() => { stop(); stop = observeLayout([host, ...host.children], place); measureSoon(place); }) : null;
    changes?.observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-current"] });
    return () => { stop(); changes?.disconnect(); };
  }, [trough]);
  // In a trough the arrow keys move between the items (Home and End to the ends), as a strip of tabs does; Tab still
  // stops on each.
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (!trough || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>(".area-nav__item:not([data-disabled])")];
    const at = items.findIndex(item => item === document.activeElement);
    if (at < 0) return;
    event.preventDefault();
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const step = (event.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1);
    const next = event.key === "Home" ? items[0] : event.key === "End" ? items[items.length - 1] : items[Math.min(items.length - 1, Math.max(0, at + step))];
    next?.focus();
    next?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  return (
    <nav
      ref={ownRef}
      className={navVariants({ orientation, selection }, className)}
      onKeyDown={trough ? keys : onKeyDown}
      {...rest}
    >
      <NavAxis.Provider value={orientation}>{children}</NavAxis.Provider>
    </nav>
  );
});

export interface NavGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** The heading above the run. Omit for an unlabelled group. */
  label?: ReactNode;
  /** An expandable item's children: the rows step in one Tree view level. */
  nested?: boolean;
  /**
   * A labelled group that folds: with `onOpenChange` or `defaultOpen`, the heading is a button that shows and hides the
   * run, its chevron after the name (sidebar sections). `open` controls it; `defaultOpen` folds it on its own, starting
   * open (`true`) or folded (`false`), as Panel section's and Accordion item's. Leave all three out for a fixed group.
   */
  open?: boolean;
  /**
   * Whether the group starts open, uncontrolled.
   * @default true
   */
  defaultOpen?: boolean;
  /** Called when the group folds or opens, with the press that did it. */
  onOpenChange?: (open: boolean, event?: MouseEvent<HTMLButtonElement>) => void;
  /** Controls at the heading's end (a section's New), apart from the fold. */
  actions?: ReactNode;
  /**
   * The heading stays pinned at the top of the scroll while the group's rows scroll under it (the desktop app's project
   * or system name). It pins at `--area-nav-sticky-top` (0) on `--area-nav-pin-fill` (the chrome's fill, else the page's).
   */
  sticky?: boolean;
}

export const NavGroup = /* @__PURE__ */ forwardRef<HTMLDivElement, NavGroupProps>(function NavGroup(
  { label, nested, open: openProp, defaultOpen, onOpenChange, actions, sticky, className, children, ...rest },
  ref,
) {
  const labelId = useId();
  const itemsId = useId();
  const folds = Boolean(label && (onOpenChange || defaultOpen !== undefined));
  const [open, setOpen] = useControllableValue(openProp, defaultOpen ?? true, onOpenChange);
  const shown = !folds || open;
  const toggle = (event: MouseEvent<HTMLButtonElement>) => setOpen(!shown, event);
  return (
    <div ref={ref} className={cx("area-nav__group", nested && "area-nav__group--nested", className)} role={label ? "group" : undefined} aria-labelledby={label ? labelId : undefined} {...rest}>
      {label ? (
        <div className={cx("area-nav__label", sticky && "area-nav__label--sticky")} id={folds ? undefined : labelId}>
          {folds ? (
            <button type="button" className="area-nav__toggle" id={labelId} aria-expanded={shown} aria-controls={itemsId} onClick={toggle} {...cutTitle}>
              <span>{label}</span>
              <span className="area-nav__chevron" aria-hidden="true"><Glyph name="chevron-down" size={12} /></span>
            </button>
          ) : <span {...cutTitle}>{label}</span>}
          {actions ? <div className="area-nav__actions">{actions}</div> : null}
        </div>
      ) : null}
      {folds ? <div className="area-nav__items" id={itemsId} hidden={!shown}>{children}</div> : children}
    </div>
  );
});

export interface NavItemProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> {
  /** Marks the page this item points at as the one being viewed. */
  current?: boolean;
  /** Leading icon. Sized by the slot, never by itself. With no children the item is the icon alone, a square plate,
   * named by its `aria-label` (the desktop app's Home tab). */
  icon?: ReactNode;
  /**
   * A small picture in the icon's place, 20 × 14 at type 14 (a screen's or an image's thumbnail, so items that share a
   * name or a kind read apart: a design's layers). It sits on the icon column, the text after it. Takes the place of
   * `icon`.
   */
  picture?: ReactNode;
  /** Pushed to the end of the row: a count, a shortcut, a status dot. */
  trailing?: ReactNode;
  /** Independent controls beside the link, within its shared row backplate; never nested inside the anchor. */
  actions?: ReactNode;
  /** The actions show only while the row is hovered or holds focus (or a menu they opened is open), as Board's card
   * actions; a touch screen always shows them. */
  revealActions?: boolean;
  /** The item cannot be opened; it leaves the Tab order. */
  disabled?: boolean;
  /**
   * Can't be opened now, for a reason that will pass or that the person can change: drawn as disabled, but it keeps
   * its Tab stop and the pointer, so it can say why in `inactiveText`. Following it does nothing (`aria-disabled`, no
   * href). `disabled` is for a place that truly isn't there.
   */
  inactive?: boolean;
  /** Why an inactive item can't be opened ("Upgrade to see insights"): a Tooltip on hover and focus, and its accessible description. */
  inactiveText?: ReactNode;
  /** The item's name. */
  children?: ReactNode;
}

export const NavItem = /* @__PURE__ */ forwardRef<HTMLAnchorElement, NavItemProps>(function NavItem(
  { current, icon, picture, trailing, actions, revealActions, disabled, inactive: inactiveProp, inactiveText, className, children, href, onClick, tabIndex, ...rest },
  ref,
) {
  // Disabled wins; an inactive item is unavailable as disabled is, but stays a Tab stop.
  const inactive = Boolean(inactiveProp) && !disabled;
  const unavailable = disabled || inactive;
  // The reason shows on hover and focus and describes the item, as an Area Tooltip does; a cut name leaves the hover to it.
  const reason = inactive && inactiveText != null && inactiveText !== false;
  const anchor = (
    <LinkAnchor
      ref={ref}
      className={cx("area-nav__item", className)}
      // `aria-current="page"` is what the CSS selects on, so an item cannot be styled
      // current without also announcing it.
      aria-current={current ? "page" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-inactive={inactive ? "" : undefined}
      aria-disabled={unavailable || undefined}
      // Without its href a disabled item keeps the link role, so aria-disabled means something (audit D-29).
      role={unavailable ? "link" : undefined}
      href={unavailable ? undefined : href}
      // An anchor without an href is no Tab stop, so an inactive one is given one back.
      tabIndex={disabled ? -1 : inactive ? (tabIndex ?? 0) : tabIndex}
      onClick={unavailable ? (event) => { event.preventDefault(); } : onClick}
      {...rest}
    >
      {picture ? (
        <span className="area-nav__picture" aria-hidden="true">
          {picture}
        </span>
      ) : icon ? (
        <span className="area-nav__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {icon && (children === undefined || children === null || children === false) ? null : <span className="area-nav__text" {...(reason ? {} : cutTitle)}>{children}</span>}
      {trailing ? <span className="area-nav__trailing">{trailing}</span> : null}
    </LinkAnchor>
  );
  const link = reason
    ? <AnchoredTooltip trigger={anchor} side="right" surface={props => <div role="tooltip" className={tooltipVariants({})} {...(props as HTMLAttributes<HTMLDivElement> & { ref: Ref<HTMLDivElement> })}>{inactiveText}</div>} />
    : anchor;
  return actions ? <div className={cx("area-nav__row", revealActions && "area-nav__row--reveal")}>{link}<div className="area-nav__actions">{actions}</div></div> : link;
});

/** NavSeparator's props: its element's own attributes. */
export type NavSeparatorProps = HTMLAttributes<HTMLDivElement>;
/** A rule between runs of items; a vertical hairline, and said as one, in a horizontal nav. Takes a ref and native props, as MenuSeparator does (audit S17). */
export const NavSeparator = /* @__PURE__ */ forwardRef<HTMLDivElement, NavSeparatorProps>(function NavSeparator({ className, ...rest }, ref) {
  const horizontal = useContext(NavAxis) === "horizontal";
  return <div ref={ref} role="separator" aria-orientation={horizontal ? "vertical" : undefined} className={cx("area-nav__separator", className)} {...rest} />;
});
