/**
 * Overlay behaviour shared by Popover, Menu and Tooltip.
 *
 * The platform does most of the work: the native Popover API puts the surface in the top
 * layer, and `popover="auto"` adds light dismiss (outside press, Escape) and closes other
 * auto popovers. What the platform does not yet give every browser is anchoring that also
 * reports *which* side the surface ended up on, so positioning is a small pure function
 * (`computePosition`) plus a hook that re-runs it while the overlay is open. The side it
 * returns drives the arrow and the motion's origin.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useLayoutEffect } from "./layout-effect.ts";
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, RefObject, SyntheticEvent } from "react";
import { LONG_PRESS, LONG_PRESS_CLICK, LONG_PRESS_SLOP } from "./timing.ts";

export type OverlaySide = "top" | "right" | "bottom" | "left";
export type OverlayAlign = "start" | "center" | "end";

/**
 * What opened or closed a surface, the second argument of every `onOpenChange` (GOVERNANCE.md, section 4): React's event
 * for a press or a key, the browser's own for what it reports itself (a popover's `toggle`, a shortcut on the window).
 * Nothing did it when a form reset, a trigger scrolled away or an action finished, so the argument is optional.
 */
export type OpenChangeEvent = SyntheticEvent | Event;
type SetOpen = (open: boolean, event?: OpenChangeEvent) => void;

export interface PositionOptions {
  side: OverlaySide;
  align: OverlayAlign;
  /** Gap between the trigger and the surface. */
  offset: number;
  /** Space kept between the surface and the viewport edge. */
  padding: number;
  /** The box to place against, when it is not the trigger's own box (a menu that clears the
   * toolbar its trigger sits in). Defaults to the trigger's bounding box. `side` is the one being tried. */
  anchorRect?: (trigger: HTMLElement, side: OverlaySide) => Rect;
}

export interface Rect { x: number; y: number; width: number; height: number }

export interface Position {
  x: number;
  y: number;
  side: OverlaySide;
  align: OverlayAlign;
  /** Height left between the trigger and the viewport edge on the chosen side. */
  availableHeight: number;
  /** The anchor point on the surface, for the motion's transform origin. */
  originX: number;
  originY: number;
}

const OPPOSITE: Record<OverlaySide, OverlaySide> = { top: "bottom", bottom: "top", left: "right", right: "left" };
const beside = (side: OverlaySide) => side === "left" || side === "right";
/** The least room above or below worth falling to: about three rows, under which a capped surface shows too little. */
const FALL_ROOM = 96;

/**
 * Places `floating` beside `anchor` inside `viewport`. The preferred side flips to the
 * opposite one when it does not fit and the opposite fits better. Beside its anchor a surface has to fit whole (its
 * width is never capped to the room left there), so where neither side holds it, it falls below or above, whichever
 * holds it or has the more room, and only with no room there either does it cover its anchor (C5B-02). It then shifts
 * along its edge to stay `padding` inside the viewport. Coordinates are viewport-relative,
 * for a `position: fixed` surface. Right-to-left callers mirror `align` before calling.
 */
export function computePosition(anchor: Rect, floating: { width: number; height: number }, viewport: { width: number; height: number }, options: PositionOptions): Position {
  const { offset, padding } = options;
  const room = (side: OverlaySide) =>
    side === "top" ? anchor.y - offset - padding
    : side === "bottom" ? viewport.height - (anchor.y + anchor.height) - offset - padding
    : side === "left" ? anchor.x - offset - padding
    : viewport.width - (anchor.x + anchor.width) - offset - padding;
  const need = (side: OverlaySide) => (side === "top" || side === "bottom" ? floating.height : floating.width);

  let side = options.side;
  if (room(side) < need(side) && room(OPPOSITE[side]) > room(side)) side = OPPOSITE[side];
  if (beside(side) && room(side) < need(side)) {
    const across = room("bottom") >= floating.height || room("bottom") >= room("top") ? "bottom" : "top";
    if (room(across) >= Math.min(floating.height, FALL_ROOM)) side = across;
  }
  const vertical = !beside(side);

  // Main axis.
  let x = 0, y = 0;
  if (side === "top") y = anchor.y - offset - floating.height;
  else if (side === "bottom") y = anchor.y + anchor.height + offset;
  else if (side === "left") x = anchor.x - offset - floating.width;
  else x = anchor.x + anchor.width + offset;

  // Cross axis: align, then shift inside the viewport.
  const clamp = (value: number, size: number, limit: number) => Math.min(Math.max(value, padding), Math.max(padding, limit - padding - size));
  // An edge-aligned surface that would leave the viewport flips to the anchor's other edge
  // before it shifts, so it keeps sharing an edge with its anchor (a menu under a button near
  // the start of the page starts at the button instead of floating at the viewport padding).
  const place = (start: number, end: number, center: number, size: number, limit: number) => {
    const fits = (value: number) => value >= padding && value + size <= limit - padding;
    let value = options.align === "start" ? start : options.align === "end" ? end : center;
    if (options.align !== "center" && !fits(value)) {
      const other = options.align === "start" ? end : start;
      if (fits(other)) value = other;
    }
    return clamp(value, size, limit);
  };
  if (vertical) {
    x = place(anchor.x, anchor.x + anchor.width - floating.width, anchor.x + (anchor.width - floating.width) / 2, floating.width, viewport.width);
  } else {
    x = clamp(x, floating.width, viewport.width);
    y = place(anchor.y, anchor.y + anchor.height - floating.height, anchor.y + (anchor.height - floating.height) / 2, floating.height, viewport.height);
  }

  const availableHeight = vertical ? Math.max(0, room(side)) : Math.max(0, viewport.height - 2 * padding);
  const originX = vertical ? Math.min(Math.max(anchor.x + anchor.width / 2 - x, 0), floating.width) : side === "right" ? 0 : floating.width;
  const originY = vertical ? (side === "bottom" ? 0 : floating.height) : Math.min(Math.max(anchor.y + anchor.height / 2 - y, 0), floating.height);
  return { x: Math.round(x), y: Math.round(y), side, align: options.align, availableHeight: Math.floor(availableHeight), originX: Math.round(originX), originY: Math.round(originY) };
}

/**
 * Closes a surface whose control stops being usable (disabled, read-only) while it is open, and tells the page: only
 * hidden, it came back by itself when the control was usable again. One that starts out of use keeps its `defaultOpen`.
 */
export function useCloseWhenOff(off: boolean, open: boolean, setOpen: SetOpen) {
  const was = useRef(off);
  useEffect(() => {
    if (off && !was.current && open) setOpen(false);
    was.current = off;
  }, [off]); // eslint-disable-line react-hooks/exhaustive-deps -- closes as the control goes out of use, never on an opening the page makes since
}

/** Controlled or uncontrolled open state. */
export function useOpenState(open: boolean | undefined, defaultOpen: boolean | undefined, onOpenChange: SetOpen | undefined) {
  const [local, setLocal] = useState(defaultOpen ?? false);
  const value = open ?? local;
  // The latest callback, so a listener or timer made when a surface opened tells the caller's current one.
  const change = useRef(onOpenChange);
  change.current = onOpenChange;
  const set = useCallback<SetOpen>((next, event) => {
    if (open === undefined) setLocal(next);
    change.current?.(next, event);
  }, [open]);
  return [value, set] as const;
}

/**
 * Hover intent shared by Tooltip and Hover card (audit E-18): one set of input rules, so the
 * two hover surfaces answer the same gestures.
 * - A hovering pointer (mouse or pen) opens after `delay` and closes `closeDelay` after it
 *   leaves; touch never opens one, since a tap already activates the trigger.
 * - Keyboard focus (`:focus-visible`) opens at once; blur closes at once.
 * - Escape closes only this surface, in the capture phase on `window`, and is consumed so the
 *   Popover or modal Dialog the trigger sits in stays open (WCAG 1.4.13, audit E-4).
 * - It reports changes only: a blur, a press or a leave while closed is not a close.
 */
export function useHoverIntent(open: boolean, setOpen: SetOpen, { delay, closeDelay, onClose }: { delay: number; closeDelay: number; onClose?: () => void }) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const clear = () => clearTimeout(timer.current);
  const now = useRef(open);
  now.current = open;
  // Told once until the next render, which a page that refuses gets too: it is asked again the next time.
  const [, tell] = useState(0);
  const change: SetOpen = (next, event) => { if (next !== now.current) { now.current = next; setOpen(next, event); tell(count => count + 1); } };
  const show = (event?: OpenChangeEvent, wait = delay) => { clear(); if (wait <= 0) change(true, event); else timer.current = setTimeout(() => change(true, event), wait); };
  const hide = (event?: OpenChangeEvent, wait = closeDelay) => {
    clear();
    const close = () => { onClose?.(); change(false, event); };
    if (wait <= 0) close(); else timer.current = setTimeout(close, wait);
  };
  useEffect(() => clear, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      hide(event, 0);
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps -- one listener per opening; hide reads the latest state when called
  return {
    show, hide, clear,
    /** True for a pointer that can hover; touch is left to the trigger's own activation. */
    hovers: (event: { pointerType: string }) => event.pointerType === "mouse" || event.pointerType === "pen",
    /** Keyboard focus shows the surface at once; a pointer's focus does not. */
    focused: (event: SyntheticEvent) => { if (event.currentTarget.matches(":focus-visible")) show(event, 0); },
  };
}


/**
 * How a surface was opened, for the motion (docs/MOTION.md, "Opened from the keyboard"; plan A5.2, 2026-11-11): every
 * popover and dialog that opens while the last input was a key carries `data-opened-by="keyboard"`, and the overlay
 * rules then show it at its place and size, fading only, so a keyboard open is never slower than the key. One listener
 * for the whole document, so every family that opens a popover or a dialog (Menu, Popover, Custom select, Combobox,
 * Context menu, Command palette…) gets it without code of its own: the last input is recorded on `keydown` and
 * `pointerdown` / `pointermove` in the capture phase, and written on the surface as it opens (`beforetoggle`, which
 * popovers and dialogs both fire). A pointer open removes it.
 */
let lastInput: "keyboard" | "pointer" = "pointer";
let watching = false;
export function watchOpenSource() {
  if (watching || typeof document === "undefined") return;
  watching = true;
  const opts = { capture: true, passive: true } as const;
  document.addEventListener("keydown", () => { lastInput = "keyboard"; }, opts);
  document.addEventListener("pointerdown", () => { lastInput = "pointer"; }, opts);
  document.addEventListener("pointermove", () => { lastInput = "pointer"; }, opts);
  document.addEventListener("beforetoggle", event => {
    const node = event.target;
    if (!(node instanceof HTMLElement) || (event as ToggleEvent).newState !== "open") return;
    if (lastInput === "keyboard") node.dataset.openedBy = "keyboard";
    else delete node.dataset.openedBy;
  }, { capture: true });
}
watchOpenSource();

/**
 * Listens for a popover's `toggle` event. React 19 delivers `onToggle` from any element; React 18 only from
 * `<details>`, so a popover's open and close would never reach it there (quality 2026-12-11, R2). The listener is
 * native, and calls the latest handler.
 */
export function useToggleEvent(node: RefObject<HTMLElement | null>, handler: (event: ToggleEvent) => void) {
  const latest = useRef(handler);
  latest.current = handler;
  useEffect(() => {
    const element = node.current;
    if (!element) return;
    const listener = (event: Event) => latest.current(event as ToggleEvent);
    element.addEventListener("toggle", listener);
    return () => element.removeEventListener("toggle", listener);
  }, [node]);
}

/**
 * A surface that took focus gives it back to what opened it when it closes with focus still inside or on nothing: Escape,
 * a choice, or a press on an empty part of the page. A press on another control keeps that control's focus. The one rule of
 * every trigger (C5A-27); a field whose focus never left it (Combobox, Tag picker) is simply left by such a press. In a
 * modal such a press focuses the `<dialog>` itself, which is nothing too.
 */
export function giveFocusBack(surface: HTMLElement | null, trigger: HTMLElement | null | undefined) {
  const active = document.activeElement;
  if (!active || active === document.body || surface?.contains(active) || (active.localName === "dialog" && active === trigger?.closest("dialog"))) trigger?.focus({ preventScroll: true });
}

/**
 * Keeps a native popover in step with `open`, and reports light dismiss (outside press,
 * Escape) back through `onOpenChange`. Returns focus to the trigger when the surface closes
 * with focus inside it, or with nothing focused. The browser shows or hides the surface before the page is asked, so a
 * page that holds `open` and refuses the change has it put back, with the focus it held.
 */
export function useNativePopover(surface: RefObject<HTMLElement | null>, trigger: RefObject<HTMLElement | null>, open: boolean, setOpen: SetOpen) {
  // Counts the changes told to the page: each renders with the page's answer, so `open` is applied also when it stayed.
  const [told, tell] = useState(0);
  const held = useRef<HTMLElement | null>(null); // what had focus in the surface as the browser hid it
  useLayoutEffect(() => {
    const node = surface.current;
    if (!node || typeof node.showPopover !== "function") return;
    const sync = () => {
      if (open !== node.matches(":popover-open")) {
        if (open) { node.showPopover(); held.current?.focus({ preventScroll: true }); } else node.hidePopover();
      }
      held.current = null;
    };
    // Showing or hiding while another popover is mid-show throws InvalidStateError (2026-10-23: a Menu's keepOpen
    // item regrouped the Icons Canvas, a hover card under the pointer opened as the Menu lit up, and the throw from a
    // layout effect unmounted the app). The other show finishes within the frame, so the change waits for the next.
    try { sync(); } catch (error) {
      if (!(error instanceof DOMException && error.name === "InvalidStateError")) throw error;
      const frame = requestAnimationFrame(() => { if (node.isConnected) try { sync(); } catch { /* superseded by a later change */ } });
      return () => cancelAnimationFrame(frame);
    }
  }, [open, told]); // eslint-disable-line react-hooks/exhaustive-deps -- the refs are read when it runs; only open shows or hides it
  // Read as they are now: `toggle` can arrive before the effects of the render that showed the surface, and a listener
  // from the render before told the caller about the same opening twice (a Tooltip on React 19).
  const now = useRef({ open, setOpen });
  now.current = { open, setOpen };
  useEffect(() => {
    const node = surface.current;
    if (!node) return;
    const onToggle = (event: Event) => {
      const next = (event as ToggleEvent).newState === "open";
      if (!next) giveFocusBack(node, trigger.current);
      if (next !== now.current.open) { now.current.setOpen(next, event); tell(count => count + 1); }
    };
    const onBefore = (event: Event) => {
      const active = document.activeElement as HTMLElement | null;
      if ((event as ToggleEvent).newState === "closed") held.current = node.contains(active) ? active : null;
    };
    node.addEventListener("beforetoggle", onBefore);
    node.addEventListener("toggle", onToggle);
    return () => { node.removeEventListener("beforetoggle", onBefore); node.removeEventListener("toggle", onToggle); };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps -- the refs are read when it runs, and a caller may pass a new trigger object each render
}

/**
 * Positions `surface` against `trigger` while open, and again on scroll, resize and when
 * either element changes size. Writes `left`/`top`, `data-side`, the available height and
 * the transform origin; the stylesheet does the rest.
 *
 * It also writes the trigger's centre in the surface's own padding box (`--area-overlay-anchor-x`, `-y`), which an arrow
 * points from: at a screen edge the surface shifts and its own centre no longer faces the trigger (SF-43).
 *
 * `onAnchorLeave` closes the surface once its trigger has been in view and then has none of itself left on screen
 * (scrolled out of the window or of its own scroller, hidden or removed), so a surface never floats beside nothing,
 * holding focus (SF-43). Every caller says how it closes. An IntersectionObserver tells, so nothing is measured on scroll.
 */
export function useAnchoredPosition(trigger: RefObject<HTMLElement | null>, surface: RefObject<HTMLElement | null>, open: boolean, options: PositionOptions & { onAnchorLeave: () => void }) {
  const frame = useRef(0);
  const leave = useRef(options.onAnchorLeave);
  leave.current = options.onAnchorLeave;
  useEffect(() => {
    const anchor = trigger.current;
    if (!open || !anchor || typeof IntersectionObserver === "undefined") return;
    // Opened while its trigger is out of view (`defaultOpen` below the fold), it stays until the trigger has been seen.
    let seen = false;
    const observer = new IntersectionObserver(entries => {
      const inView = entries.at(-1)!.isIntersecting;
      if (seen && !inView) leave.current();
      seen = inView;
    });
    observer.observe(anchor);
    return () => observer.disconnect();
  }, [open, trigger]);
  const { side, align, offset, padding, anchorRect } = options;
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const anchor = trigger.current, node = surface.current;
      if (!anchor || !node) return;
      const rtl = getComputedStyle(anchor).direction === "rtl";
      const boxAt = (side: OverlaySide) => anchorRect ? anchorRect(anchor, side) : anchor.getBoundingClientRect();
      const box = boxAt(side);
      // Under CSS `zoom` (a scaled-down preview, a zoomed page region) the surface's own lengths are
      // multiplied by its zoom: measure in viewport pixels, write in the surface's own.
      const zoom = (node as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom || 1;
      // A capped popover's own height is what it would take whole, so it stops scrolling as soon as there is room.
      const part = node.querySelector<HTMLElement>(":scope > .area-popover__body"), scroller = part && node.dataset.capped !== "surface" ? part : node;
      const height = node.offsetHeight + (node.hasAttribute("data-capped") ? Math.max(0, scroller.scrollHeight - scroller.clientHeight) : 0);
      const from = (side: OverlaySide, tall: number) => {
        // Start and end are along the line only above and below the trigger; beside it they are its top and bottom.
        const mirrored = rtl && !beside(side) && align !== "center" ? (align === "start" ? "end" : "start") : align;
        return computePosition(boxAt(side), { width: node.offsetWidth * zoom, height: tall }, { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight }, { side, align: mirrored, offset, padding });
      };
      // Fallen from beside the trigger to above or below it, it lines up there as one that asked for that side.
      const at = (tall: number) => { const first = from(side, tall); return beside(side) && !beside(first.side) ? from(first.side, tall) : first; };
      let position = at(height * zoom);
      // Taller than its room, it is placed at the height its cap leaves it, on the side with the most.
      const capped = height * zoom > position.availableHeight + 0.5;
      if (capped) { const side = position.side, room = position.availableHeight; position = { ...at(room), availableHeight: room }; if (position.side !== side) position = at(height * zoom); }
      node.style.setProperty("left", `${position.x / zoom}px`);
      node.style.setProperty("top", `${position.y / zoom}px`);
      node.style.setProperty("--area-overlay-available-height", `${position.availableHeight / zoom}px`);
      node.style.setProperty("--area-overlay-anchor-width", `${Math.round(box.width / zoom)}px`);
      node.style.setProperty("transform-origin", `${position.originX / zoom}px ${position.originY / zoom}px`);
      // From the anchor's own box: `anchorRect` may stand for a whole toolbar.
      const own = anchor.getBoundingClientRect();
      node.style.setProperty("--area-overlay-anchor-x", `${(own.x + own.width / 2 - position.x) / zoom - node.clientLeft}px`);
      node.style.setProperty("--area-overlay-anchor-y", `${(own.y + own.height / 2 - position.y) / zoom - node.clientTop}px`);
      node.dataset.side = position.side;
      // Only the body scrolls while three of its lines (or all of a shorter one) show; with less room than that the whole
      // surface does, so a long header never leaves an empty body or a footer outside the frame (C5B-06).
      const bodyRoom = part ? position.availableHeight / zoom - (height - part.scrollHeight) : 0;
      const bodyScrolls = part !== null && bodyRoom >= Math.min(part.scrollHeight, 3 * (parseFloat(getComputedStyle(part).lineHeight) || 0));
      if (capped && bodyScrolls) node.style.setProperty("--area-overlay-body-height", `${bodyRoom}px`);
      if (capped) node.dataset.capped = bodyScrolls ? "body" : "surface"; else delete node.dataset.capped;
    };
    const schedule = () => { cancelAnimationFrame(frame.current); frame.current = requestAnimationFrame(place); };
    place();
    addEventListener("scroll", schedule, true);
    addEventListener("resize", schedule);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    if (trigger.current) observer?.observe(trigger.current);
    if (surface.current) observer?.observe(surface.current);
    return () => {
      cancelAnimationFrame(frame.current);
      removeEventListener("scroll", schedule, true);
      removeEventListener("resize", schedule);
      observer?.disconnect();
    };
  }, [open, side, align, offset, padding]); // eslint-disable-line react-hooks/exhaustive-deps -- the refs are read when it places; anchorRect is often a new function each render
}

/**
 * The box a menu opened from a toolbar command places against: the command along the bar, the
 * whole bar across it, so the menu clears a floating bar's padding by its offset (Figma's
 * toolbelt: 4 from the bar). Outside a toolbar it is the trigger's own box.
 */
export function clearToolbar(trigger: HTMLElement): Rect {
  const own = trigger.getBoundingClientRect();
  const toolbar = trigger.closest(".area-toolbar");
  if (!toolbar) return own;
  const bar = toolbar.getBoundingClientRect();
  return toolbar.getAttribute("aria-orientation") === "vertical"
    ? { x: bar.x, y: own.y, width: bar.width, height: own.height }
    : { x: own.x, y: bar.y, width: own.width, height: bar.height };
}

/**
 * The submenu's safe area (plan C1.1; Radix's pointer grace polygon, Ariakit's hover intent, macOS menus): the triangle
 * from the point where the pointer left the submenu's row to the near edge of the open submenu (beside the row, or below
 * or above it in a narrow window). A pointer moving inside
 * it is on its way to the submenu, so the rows it crosses don't take it. The apex is pulled 4 px back from the submenu and
 * the edge widened by 4 px at both ends, so the row's own edge and the gap count as on the way.
 */
export function insideSafeArea(apex: { x: number; y: number }, submenu: Rect, side: OverlaySide, point: { x: number; y: number }) {
  const slack = 4;
  const back = side === "right" || side === "bottom" ? -slack : slack;
  const right = submenu.x + submenu.width, bottom = submenu.y + submenu.height;
  const x = side === "right" ? submenu.x : right, y = side === "bottom" ? submenu.y : bottom;
  const [a, b, c] = beside(side)
    ? [{ x: apex.x + back, y: apex.y }, { x, y: submenu.y - slack }, { x, y: bottom + slack }]
    : [{ x: apex.x, y: apex.y + back }, { x: submenu.x - slack, y }, { x: right + slack, y }];
  const cross = (p: { x: number; y: number }, q: { x: number; y: number }, r: { x: number; y: number }) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const d1 = cross(a, b, point), d2 = cross(b, c, point), d3 = cross(c, a, point);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}

/**
 * A touch long press (quality 2026-12-11, Q3): iOS fires no `contextmenu` on one, so a surface that opens on a
 * right-click opens on a held touch too. Held for `LONG_PRESS` without moving past `LONG_PRESS_SLOP` it fires
 * `onLongPress` when the finger lifts (a popover shown under a finger would be light-dismissed by its own release), at
 * the press's point, and swallows the click that release makes. A move, a second finger or a `pointercancel` (the page
 * began to scroll) cancels, and nothing is prevented on the way, so scrolling and text selection stay the browser's.
 * Spread the returned handlers on the element; `cancel` drops a press in flight (a native `contextmenu` took it).
 *
 * It fires after the mouse events the browser makes from the touch (mousedown, mouseup, click), not on the release
 * itself: those can arrive after the release's own task, and their mousedown, landing just outside a menu opened at the
 * press, light-dismissed it at once (Linux, Edge 159: CI run 50589730377 saw open, mousedown, closed). So it waits for
 * that click, or `LONG_PRESS_CLICK` where the browser makes none.
 */
export function useLongPress(onLongPress: (press: { x: number; y: number; target: HTMLElement; event: ReactPointerEvent<HTMLElement> }) => void) {
  const press = useRef<{ id: number; x: number; y: number; target: HTMLElement; timer: ReturnType<typeof setTimeout>; held: boolean } | null>(null);
  const swallow = useRef(false);
  const latest = useRef(onLongPress);
  latest.current = onLongPress;
  // A lifted long press waiting for its click: fires once, from the click or the wait.
  const lifted = useRef<{ fire: () => void; wait: ReturnType<typeof setTimeout> } | null>(null);
  const drop = () => { if (lifted.current) clearTimeout(lifted.current.wait); lifted.current = null; };
  const cancel = () => { if (press.current) clearTimeout(press.current.timer); press.current = null; drop(); };
  useEffect(() => cancel, []); // eslint-disable-line react-hooks/exhaustive-deps -- clears the timer once, on unmount
  return {
    cancel,
    handlers: {
      onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
        swallow.current = false;
        cancel();
        if (event.pointerType !== "touch" || !event.isPrimary) return;
        const held = { id: event.pointerId, x: event.clientX, y: event.clientY, target: event.target as HTMLElement, held: false, timer: undefined as unknown as ReturnType<typeof setTimeout> };
        held.timer = setTimeout(() => { held.held = true; }, LONG_PRESS);
        press.current = held;
      },
      onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
        const held = press.current;
        if (held && event.pointerId === held.id && Math.hypot(event.clientX - held.x, event.clientY - held.y) > LONG_PRESS_SLOP) cancel();
      },
      onPointerUp: (event: ReactPointerEvent<HTMLElement>) => {
        const held = press.current;
        if (!held || event.pointerId !== held.id) return;
        cancel();
        if (!held.held) return;
        swallow.current = true;
        const fire = () => { drop(); latest.current({ x: held.x, y: held.y, target: held.target, event }); };
        lifted.current = { fire, wait: setTimeout(fire, LONG_PRESS_CLICK) };
      },
      onPointerCancel: () => cancel(),
      onClickCapture: (event: ReactMouseEvent<HTMLElement>) => {
        if (!swallow.current) return;
        swallow.current = false;
        event.preventDefault();
        event.stopPropagation();
        // After the click's own task (and any light dismiss it ran).
        const fire = lifted.current?.fire;
        if (fire) { drop(); lifted.current = { fire, wait: setTimeout(fire) }; }
      },
    },
  };
}

/**
 * Brings an option into view inside its own scrolling list. Unlike `scrollIntoView`, it never
 * scrolls the page or any other ancestor, so a list that mounts with an active option (an
 * inline palette, an open combobox) does not jump the document to it.
 */
export function scrollOptionIntoList(list: HTMLElement | null | undefined, option: HTMLElement | null | undefined) {
  if (!list || !option) return;
  // A list drawn as a Scroll area scrolls its viewport, not its root (docs/specs/scroll-area.md, "Adoption").
  const viewport = option.closest<HTMLElement>(".area-scroll-area__viewport");
  const scroller = viewport && list.contains(viewport) ? viewport : list;
  const box = scroller.getBoundingClientRect(), item = option.getBoundingClientRect();
  // Rects are in viewport pixels and scrollTop in the scroller's own, which differ under CSS zoom.
  const zoom = (scroller as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom || 1;
  if (item.top < box.top) scroller.scrollTop -= (box.top - item.top) / zoom;
  else if (item.bottom > box.bottom) scroller.scrollTop += (item.bottom - box.bottom) / zoom;
}
