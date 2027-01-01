import { forwardRef, useEffect, useRef, useState } from "react";
import { useMergedRefs } from "./merge-refs.ts";
import { useLayoutEffect } from "./layout-effect.ts";
import type { HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode } from "react";
import { contextMenuVariants } from "../variants.ts";
import { Menu } from "./Menu.tsx";
import { giveFocusBack, useCloseWhenOff, useLongPress, useToggleEvent, type OpenChangeEvent } from "./overlay.ts";

export interface ContextMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "content"> {
  /**
   * The menu's rows: MenuItem, MenuLabel, MenuSeparator. With `itemSelector`, a function of the item that was
   * right-clicked (or focused, for Shift+F10), so one ContextMenu serves a whole list of rows.
   */
  menu: ReactNode | ((item: HTMLElement) => ReactNode);
  /**
   * Opens only on an element matching this selector inside the area (a row, a tile, `[data-key]`), and hands it to
   * `menu`. Elsewhere the browser's own menu shows. The item carries `data-context-target` while the menu is open.
   */
  itemSelector?: string;
  /** Names the menu for assistive tech ("Page actions"), as Split button's `menuLabel`. */
  menuLabel?: string;
  /** @deprecated Use `menuLabel`. */
  label?: string;
  /** The area that opens the menu when right-clicked. */
  children: ReactNode;
  /**
   * Opens or closes it from outside (controlled), as Menu's `open`; `defaultOpen` opens it on mount. Opened this way, with
   * no pointer to open at, it opens at the area's start as the keyboard opens it (with an `itemSelector`, at the first
   * item). A right-click or Shift+F10 then asks through `onOpenChange` and opens it at the pointer or the focused element
   * once `open` is true; a page that keeps `open` as it was keeps the menu as it was.
   */
  open?: boolean;
  /** Opens the menu on mount, uncontrolled, at the area's start. */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes: a right-click, Shift+F10, a choice, Escape or a click outside. `event` is what did it, absent where nothing was pressed. */
  onOpenChange?: (open: boolean, event?: OpenChangeEvent) => void;
  /** The area keeps the browser's own menu instead. */
  disabled?: boolean;
}

/** Below the focused element, from its start edge (left, or right in right-to-left text). */
const anchorAt = (target: HTMLElement) => {
  const rect = target.getBoundingClientRect();
  const rtl = getComputedStyle(target).direction === "rtl";
  return { x: rtl ? rect.right : rect.left, y: rect.bottom, keyboard: true, rtl };
};

const itemsOf = (menu: HTMLElement) => [...menu.querySelectorAll<HTMLElement>('[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]')]
  .filter(item => !item.hasAttribute("disabled") && item.closest('[role="menu"]') === menu);

/**
 * Opens a Menu where the pointer right-clicks or a touch long-presses (or at the focused element for Shift+F10 and
 * the Menu key). Choosing a row, Escape or a click elsewhere closes it and focus returns; Tab closes it and moves on.
 */
export const ContextMenu = /* @__PURE__ */ forwardRef<HTMLDivElement, ContextMenuProps>(function ContextMenu(
  { menu, menuLabel, label: labelProp, itemSelector, children, open: openProp, defaultOpen, onOpenChange, disabled, className, onContextMenu, onKeyDown, ...rest }, ref,
) {
  const area = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRefs(area, ref);
  const [item, setItem] = useState<HTMLElement | null>(null);
  // The item the menu acts on, from where it opened: none without a selector, and no menu outside an item.
  const itemAt = (target: EventTarget | null) => {
    if (!itemSelector) return undefined;
    const found = (target as HTMLElement | null)?.closest?.<HTMLElement>(itemSelector) ?? null;
    return found && area.current?.contains(found) ? found : null;
  };
  const menuRef = useRef<HTMLDivElement | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [point, setPoint] = useState<{ x: number; y: number; keyboard: boolean; rtl?: boolean } | null>(null);
  // The rows stay mounted while the menu fades out, so the exit shows the menu, not an empty box.
  const [leaving, setLeaving] = useState(false);
  const opened = useRef(false);
  opened.current = point !== null;
  // Controlled, a press only asks: where it was pressed waits here for the page to open the menu. An answer that takes
  // a moment still opens it there; much later, `open` is the page's own and opens at the area's start.
  const controlled = openProp !== undefined;
  const pageOpen = useRef(openProp);
  pageOpen.current = openProp;
  const asked = useRef<{ at: NonNullable<typeof point>; found?: HTMLElement; time: number } | null>(null);
  const [told, tell] = useState(0); // counts the light dismisses told to the page, so a refused one is shown again

  // Open at the point, then pull the menu back inside the viewport (flip across the pointer).
  useLayoutEffect(() => {
    const element = menuRef.current;
    if (!element || !point || openProp === false || typeof element.showPopover !== "function") return;
    if (!element.matches(":popover-open")) element.showPopover();
    // Layout size, not the bounding rect: the enter starts at scale 0.97, which the rect includes.
    // Under CSS zoom (a scaled preview) the pointer is in viewport pixels, the menu's lengths in its own.
    const zoom = (element as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom || 1;
    const width = element.offsetWidth * zoom, height = element.offsetHeight * zoom;
    const margin = 8;
    // Whole pixels (motion 2026-10-07, crispness B10): a trackpad or page zoom gives fractional
    // pointer coordinates, which would put the menu's text and edges between pixels.
    const px = Math.round(point.x), py = Math.round(point.y);
    let x = px, y = py;
    // In right-to-left text the menu grows toward the start, leftward, from the pointer or from the focused element's
    // start edge (its right), and flips across the point to the right when the left lacks room (Q15).
    if (point.rtl) { x -= Math.round(width); if (x < margin) x = px; }
    if (x + width > innerWidth - margin) x = Math.max(margin, Math.round(x - width));
    if (y + height > innerHeight - margin) y = Math.max(margin, Math.round(y - height));
    element.style.setProperty("--_context-x", `${x / zoom}px`);
    element.style.setProperty("--_context-y", `${y / zoom}px`);
    // The menu grows from the pointer: its place inside the menu after any flip (docs/MOTION.md).
    element.style.setProperty("--_context-origin-x", `${Math.min(Math.max(px - x, 0), width) / zoom}px`);
    element.style.setProperty("--_context-origin-y", `${Math.min(Math.max(py - y, 0), height) / zoom}px`);
    // The pointer opens with nothing highlighted; the keyboard lands on the first row (WAI menu).
    (point.keyboard ? itemsOf(element)[0] : element)?.focus({ preventScroll: true });
  }, [point, told]); // eslint-disable-line react-hooks/exhaustive-deps -- a point shows it, and a refused dismiss again; `open` is read as it is now

  // After the exit (its transitions finished, or none under reduced motion) the rows unmount.
  useLayoutEffect(() => {
    const element = menuRef.current;
    if (!leaving || point) return;
    const done = () => { if (!opened.current) setLeaving(false); };
    if (!element || typeof element.getAnimations !== "function") { done(); return; }
    Promise.all(element.getAnimations().map(animation => animation.finished)).then(done, done);
  }, [leaving, point]);

  // The acted-on item says so while the menu is open (Finder and Notion keep the right-clicked row marked).
  useEffect(() => {
    if (!item || !point) return;
    item.setAttribute("data-context-target", "");
    return () => item.removeAttribute("data-context-target");
  }, [item, point]);

  // `open` / `defaultOpen` from outside: open at the area's start (or its first item) as the keyboard does, or close.
  const wanted = controlled ? openProp && !disabled : defaultOpen ? true : undefined;
  useEffect(() => {
    if (wanted === undefined || (disabled && wanted)) return;
    if (wanted && !opened.current && area.current) {
      const press = asked.current;
      asked.current = null;
      if (press && performance.now() - press.time < 1000) {
        if (press.found) setItem(press.found);
        setPoint(press.at);
        return;
      }
      const first = itemSelector ? area.current.querySelector<HTMLElement>(itemSelector) : null;
      if (itemSelector && !first) return;
      if (first) setItem(first);
      returnFocus.current = document.activeElement as HTMLElement | null;
      const target = first ?? area.current;
      const rect = target.getBoundingClientRect();
      const rtl = getComputedStyle(target).direction === "rtl";
      setPoint({ x: rtl ? rect.right : rect.left, y: first ? rect.bottom : rect.top, keyboard: true, rtl });
    } else if (!wanted && opened.current) {
      opened.current = false; // the page closed it: the popover's `toggle`, which can come before the next render, tells nothing back
      const inside = menuRef.current?.contains(document.activeElement);
      menuRef.current?.hidePopover?.();
      if (inside) returnFocus.current?.focus({ preventScroll: true });
      setLeaving(true);
      setPoint(null);
    }
  }, [wanted]); // eslint-disable-line react-hooks/exhaustive-deps -- opens or closes on a change of wanted alone; the rest is read as it is now

  // A controlled menu stays until the page closes it (above); closing hands focus back where it was, as the platform does.
  const close = (restore: boolean, event?: OpenChangeEvent) => {
    if (controlled) { onOpenChange?.(false, event); return; }
    menuRef.current?.hidePopover?.();
    opened.current = false;
    setLeaving(true);
    setPoint(null);
    onOpenChange?.(false, event);
    if (restore) returnFocus.current?.focus({ preventScroll: true });
  };
  useCloseWhenOff(Boolean(disabled), point !== null && openProp !== false, () => close(false));
  const show = (at: NonNullable<typeof point>, found: HTMLElement | undefined, event: OpenChangeEvent) => {
    if (pageOpen.current === false) asked.current = { at, found, time: performance.now() };
    else { if (found) setItem(found); setPoint(at); }
    onOpenChange?.(true, event);
  };
  const open = (event: MouseEvent<HTMLDivElement>) => {
    onContextMenu?.(event);
    if (disabled || event.defaultPrevented) return;
    const found = itemAt(event.target);
    if (found === null) return;
    event.preventDefault();
    returnFocus.current = document.activeElement as HTMLElement | null;
    // A keyboard-opened context menu reports no pointer: anchor it to the focused element.
    const keyboard = event.clientX === 0 && event.clientY === 0 || event.nativeEvent.button === -1;
    const target = event.target as HTMLElement;
    longPress.cancel();
    const at = keyboard ? anchorAt(target) : { x: event.clientX, y: event.clientY, keyboard, rtl: getComputedStyle(target).direction === "rtl" };
    // Where the menu opens on the press (macOS), it waits for the release: the menu opens with its rounded corner at
    // the pointer, so the release lands just outside it and the popover's light dismiss closed it at once (2026-11-25,
    // the Library's tree). Where it opens on the release (Windows) or from the keyboard, it opens now.
    if (!keyboard && event.nativeEvent.buttons) {
      window.addEventListener("pointerup", () => setTimeout(() => { if (area.current) show(at, found, event); }), { once: true, capture: true });
    } else show(at, found, event);
  };

  // A touch long press opens it too (Q3): iOS fires no contextmenu, so without this the menu, and every action only in
  // it, is out of reach on an iPad. It opens at the press as the finger lifts; a move or a scroll cancels.
  const { handlers: pressHandlers, cancel: cancelPress } = useLongPress(({ x, y, target, event }) => {
    if (disabled || opened.current) return;
    const found = itemAt(target);
    if (found === null) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    show({ x, y, keyboard: false, rtl: getComputedStyle(target).direction === "rtl" }, found, event);
  });
  const longPress = { cancel: cancelPress };
  // The consumer's pointer handlers run first, then the long press's.
  const withPress = Object.fromEntries(Object.entries(pressHandlers).map(([name, ours]) => {
    const theirs = (rest as Record<string, unknown>)[name];
    return [name, typeof theirs === "function" ? (event: never) => { theirs(event); (ours as (event: never) => void)(event); } : ours];
  }));

  // Shift+F10 and the Menu key open it from the keyboard on every platform (some browsers only
  // turn them into a contextmenu event on Windows).
  const openFromKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (disabled || event.defaultPrevented || point) return;
    if (!((event.key === "F10" && event.shiftKey) || event.key === "ContextMenu")) return;
    if ((event.target as HTMLElement).closest(".area-context-menu__menu")) return;
    const found = itemAt(event.target);
    if (found === null) return;
    event.preventDefault();
    returnFocus.current = document.activeElement as HTMLElement | null;
    show(anchorAt(event.target as HTMLElement), found, event);
  };

  // A light dismiss (an outside press) closes the popover itself; the menu then lets go of its point.
  // Pressed on nothing that takes focus, it gives focus back where it was (giveFocusBack; C5A-27).
  useToggleEvent(menuRef, event => {
    if (event.newState !== "closed" || !opened.current) return;
    giveFocusBack(menuRef.current, returnFocus.current);
    close(false, event); tell(count => count + 1);
  });

  return <div ref={mergedRef} className={contextMenuVariants({}, className)} onContextMenu={open} onKeyDown={openFromKeyboard} {...rest} {...withPress}>
    {children}
    <Menu ref={menuRef} popover="auto" aria-label={menuLabel ?? labelProp ?? "Context menu"} tabIndex={-1} className="area-context-menu__menu"
      // Its rows exist only while it is open, so a closed menu holds no empty row.
      emptyText={point || leaving ? undefined : null}
      onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); close(true, event); } else if (event.key === "Tab") close(false, event); }}
      onClick={event => {
        const item = (event.target as HTMLElement).closest('[role^="menuitem"]');
        // As an anchored Menu: a checkbox row stays open, an action or a radio choice closes (audit D-11).
        // An inactive row (aria-disabled, components audit V2) does nothing and keeps the menu open.
        if (!item || item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true" || item.getAttribute("role") === "menuitemcheckbox" || (item as HTMLElement).dataset.keepOpen !== undefined) return;
        close(true, event);
      }}>
      {point || leaving ? (typeof menu === "function" ? (item ? menu(item) : null) : menu) : null}
    </Menu>
  </div>;
});
