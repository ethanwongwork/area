/**
 * Anchored Popover, Menu and Tooltip: the behaviour behind the surfaces in Popover.tsx, Menu.tsx and Tooltip.tsx.
 * Each takes a `trigger` element and renders it followed by its surface, so the surface
 * follows the trigger in the tab order while the Popover API lifts it into the top layer.
 */
import { cloneElement, isValidElement, useEffect, useId, useRef, useState } from "react";
import type { FocusEvent as ReactFocusEvent, HTMLAttributes, KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactElement, ReactNode, Ref, RefObject } from "react";
import { clearToolbar, useAnchoredPosition, useHoverIntent, useNativePopover, useOpenState } from "./overlay.ts";
import type { OpenChangeEvent, OverlayAlign, OverlaySide } from "./overlay.ts";
import { TOOLTIP } from "./timing.ts";
import { menuMove, useTypeahead } from "./list-keys.ts";
import { focusInitial } from "./modal.ts";
import { childRef, popoverTargetProp } from "./react-versions.ts";
import { compose } from "./compose.ts";
import { useMergedRefs } from "./merge-refs.ts";

/*
 * spec: docs/specs/overlay.md, "Decisions". Menus and tooltips sit 4px from their trigger
 * (Radix Themes, Fluent, Primer, shadcn); popovers 8px (Radix Themes, React Aria, Spectrum 2);
 * an arrow adds its protrusion so its tip keeps the same gap (Spectrum 2, Fluent). Surfaces
 * keep 8px from the viewport edge (Ariakit 8, Radix Themes 10, React Aria 12).
 */
export const MENU_OFFSET = 4;
export const POPOVER_OFFSET = 8;
export const TOOLTIP_OFFSET = 4;
/** Popover arrow tip: 17px past the surface edge (the arrow path in Popover.tsx). */
export const POPOVER_ARROW_REACH = 17;
/** Tooltip arrow: an 8px square, half outside the surface. */
export const TOOLTIP_ARROW_REACH = 4;
export const OVERLAY_PADDING = 8;
/* Timings live in timing.ts (plan C6); these names stay exported for consumers. Tooltip 300 to show (owner, plan C5.6;
 * Claude 300, Cursor 300), instant for 300 after another closes (Radix skip 300). Typeahead forgets after 1 s. */
export const TOOLTIP_DELAY = TOOLTIP.delay;
export const TOOLTIP_SKIP_DELAY = TOOLTIP.skip;
export const TOOLTIP_CLOSE_DELAY = TOOLTIP.close;

type Div = HTMLAttributes<HTMLDivElement>;
type Trigger = ReactElement<Record<string, unknown> & { ref?: Ref<HTMLElement> }>;

export interface AnchoredProps {
  /** The element that opens the overlay: usually a Button. */
  trigger: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  /** Called when the surface opens or closes, with the event that did it where there is one. */
  onOpenChange?: (open: boolean, event?: OpenChangeEvent) => void;
  /** The side of the trigger the surface prefers; it flips when that side lacks room. */
  side?: OverlaySide;
  align?: OverlayAlign;
  /** Gap between the trigger and the surface, in pixels. */
  offset?: number;
  /** Position against this element instead of the trigger: a field whose input opens it. */
  anchor?: RefObject<HTMLElement | null>;
}

function useTriggerRef(trigger: ReactNode) {
  const node = useRef<HTMLElement | null>(null);
  const theirs = isValidElement(trigger) ? childRef<HTMLElement>(trigger) : undefined;
  const ref = useMergedRefs<HTMLElement>(node, theirs);
  return [node, ref] as const;
}

/**
 * A button trigger points at its surface with `popovertarget`, so the browser toggles it,
 * treats the trigger as the invoker (a press on it is not an outside press) and anchors to
 * it. Any other element falls back to toggling on click.
 */
const toggleOnClick = (setOpen: (open: boolean, event?: OpenChangeEvent) => void, open: boolean) => (event: ReactMouseEvent<HTMLElement>) => {
  const invoker = event.currentTarget as HTMLButtonElement;
  if (invoker.popoverTargetElement) return;
  setOpen(!open, event);
};

/* --- Popover -------------------------------------------------------------- */

export function AnchoredPopover({ trigger, open: openProp, defaultOpen, onOpenChange, side = "bottom", align = "center", offset, anchor, arrow, id: idProp, surfaceRef, surface }: AnchoredProps & { arrow?: boolean; /** The surface's id when the consumer sets one. */ id?: string; /** The consumer's ref to the surface. */ surfaceRef?: Ref<HTMLDivElement>; surface: (props: Div & { ref: Ref<HTMLDivElement> }) => ReactNode }) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const [triggerNode, triggerRef] = useTriggerRef(trigger);
  const surfaceNode = useRef<HTMLDivElement | null>(null);
  const surfaceRefs = useMergedRefs(surfaceNode, surfaceRef);
  useNativePopover(surfaceNode, triggerNode, open, setOpen);
  useAnchoredPosition(anchor ?? triggerNode, surfaceNode, open, { side, align, offset: offset ?? POPOVER_OFFSET + (arrow ? POPOVER_ARROW_REACH : 0), padding: OVERLAY_PADDING, onAnchorLeave: () => setOpen(false) });
  // A non-modal popover takes focus on open as a modal does (focusInitial): the body's first control, else the footer's,
  // else any other but the close, else the surface itself. Never the close first, which stands before a field (SF-44).
  useEffect(() => {
    if (!open) return;
    const node = surfaceNode.current;
    if (!node || node.contains(document.activeElement)) return;
    focusInitial(node, { body: ".area-popover__body", footer: ".area-popover__footer", dismiss: ".area-popover__dismiss", preventScroll: true });
  }, [open]);
  const t = trigger as Trigger;
  return <>
    {isValidElement(trigger) ? cloneElement(t, {
      ref: triggerRef,
      "aria-expanded": open,
      "aria-controls": id,
      "aria-haspopup": "dialog",
      ...popoverTargetProp(id),
      onClick: compose(t.props.onClick, toggleOnClick(setOpen, open)),
    }) : trigger}
    {/* A non-modal dialog, as the trigger's aria-haspopup announces. */}
    {surface({ id, ref: surfaceRefs, role: "dialog", popover: "auto", tabIndex: -1 } as Div & { ref: Ref<HTMLDivElement> })}
  </>;
}

/* --- Menu ----------------------------------------------------------------- */

const ITEM = "[role^='menuitem']";
// A menu's own rows: a nested MenuSub's rows belong to the submenu. An inactive row (`data-inactive`, V2) is
// aria-disabled but stays reachable, so it can say why it can't act.
export const enabledItems = (menu: HTMLElement) => [...menu.querySelectorAll<HTMLElement>(ITEM)].filter(item => item.closest("[role='menu']") === menu && !item.matches(":disabled, [aria-disabled='true']:not([data-inactive]), [data-disabled]"));

export function AnchoredMenu({ trigger, open: openProp, defaultOpen, onOpenChange, side = "bottom", align = "start", offset = MENU_OFFSET, id: idProp, surfaceRef, surface, wrapTrigger }: AnchoredProps & { /** The menu's id when the consumer sets one. */ id?: string; /** The consumer's ref to the surface. */ surfaceRef?: Ref<HTMLDivElement>; surface: (props: Div & { ref: Ref<HTMLDivElement> }) => ReactNode; /** Wraps the prepared trigger (Menu's `tooltip`). */ wrapTrigger?: (trigger: ReactNode) => ReactNode }) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const triggerId = `${id}-trigger`;
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const [triggerNode, triggerRef] = useTriggerRef(trigger);
  const surfaceNode = useRef<HTMLDivElement | null>(null);
  const surfaceRefs = useMergedRefs(surfaceNode, surfaceRef);
  // Where focus lands when the menu opens: the surface (pointer), the first or the last item (keys). A menu that holds
  // a choice (a checked radio row: Model picker, zoom presets, sort) opens from the keyboard on that row instead, as a
  // picker shows its current value (owner, 2026-10-19; ChatGPT's model menu, macOS pop-up buttons, Radix Select).
  const entry = useRef<"surface" | "first" | "last">("surface");
  const typeahead = useTypeahead(open);
  useNativePopover(surfaceNode, triggerNode, open, setOpen);
  // A menu from a toolbar command clears the bar (ToolbarOverflow, as SplitButton's tool menus).
  useAnchoredPosition(triggerNode, surfaceNode, open, { side, align, offset, padding: OVERLAY_PADDING, onAnchorLeave: () => setOpen(false), anchorRect: clearToolbar });
  useEffect(() => {
    if (!open || !surfaceNode.current) return;
    const items = enabledItems(surfaceNode.current);
    const chosen = items.find(item => item.matches("[role='menuitemradio'][aria-checked='true']"));
    const target = entry.current === "surface" ? surfaceNode.current : chosen ?? (entry.current === "first" ? items[0] : items.at(-1));
    (target ?? surfaceNode.current).focus({ preventScroll: true });
  }, [open]);

  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const menu = event.currentTarget;
    if (event.defaultPrevented) return;
    // Tab closes every level, from a submenu's row too (C5B-21b).
    if (event.key === "Tab") { setOpen(false, event); return; }
    // A nested submenu handles its own keys.
    if ((event.target as HTMLElement).closest("[role='menu']") !== menu) return;
    const items = enabledItems(menu);
    if (!items.length) return;
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = menuMove(event.key, index, items.length);
    if (next !== undefined) { event.preventDefault(); items[next]!.focus(); return; }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && event.key !== " ") {
      items[typeahead.find(event.key, { count: items.length, from: index, text: row => items[row]!.textContent ?? "" })]?.focus();
    }
  };
  const onMenuClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    const item = (event.target as HTMLElement).closest<HTMLElement>(ITEM);
    // A checkbox row toggles and stays open; an action or a radio choice closes (audit D-11).
    if (!item || item.matches(":disabled, [aria-disabled='true'], [data-disabled], [role='menuitemcheckbox']") || item.dataset.keepOpen !== undefined) return;
    setOpen(false, event);
    triggerNode.current?.focus({ preventScroll: true });
  };
  // The pointer moves focus, so the keyboard continues from the item under it.
  const onMenuPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const item = (event.target as HTMLElement).closest<HTMLElement>(ITEM);
    // Not while the pointer is on its way to an open submenu (MenuSub's safe area, plan C1.1).
    if (item?.closest("[role='menu']")?.hasAttribute("data-submenu-path")) return;
    if (item && document.activeElement !== item && !item.matches(":disabled, [data-disabled]")) item.focus({ preventScroll: true });
  };

  const t = trigger as Trigger;
  const prepared = isValidElement(trigger) ? cloneElement(t, {
      ref: triggerRef,
      id: (t.props.id as string | undefined) ?? triggerId,
      "aria-haspopup": "menu",
      "aria-expanded": open,
      "aria-controls": id,
      onPointerDown: compose(t.props.onPointerDown, (event: ReactPointerEvent) => { if (event.pointerType === "mouse") entry.current = "surface"; }),
      ...popoverTargetProp(id),
      onClick: compose(t.props.onClick, toggleOnClick(setOpen, open)),
      onKeyDown: compose(t.props.onKeyDown, (event: ReactKeyboardEvent) => {
        // An inactive trigger (`aria-disabled`: a loading or inactive Button) ignores a click, so it ignores the arrows too.
        if (event.currentTarget.getAttribute("aria-disabled") === "true") return;
        if (["Enter", " ", "ArrowDown"].includes(event.key)) { entry.current = "first"; }
        if (event.key === "ArrowUp") { entry.current = "last"; }
        if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); setOpen(true, event); }
      }),
    }) : trigger;
  return <>
    {wrapTrigger ? wrapTrigger(prepared) : prepared}
    {surface({
      id,
      ref: surfaceRefs,
      popover: "auto",
      tabIndex: -1,
      "aria-labelledby": (isValidElement(trigger) ? (t.props.id as string | undefined) : undefined) ?? triggerId,
      onKeyDown: onMenuKeyDown,
      onClick: onMenuClick,
      onPointerMove: onMenuPointerMove,
    } as Div & { ref: Ref<HTMLDivElement> })}
  </>;
}

/* --- Tooltip -------------------------------------------------------------- */

// React reports `window` as the related target when the pointer leaves its root.
const within = (node: Element | null, target: EventTarget | null) => target instanceof Node && !!node?.contains(target);

// When a tooltip closed recently, the next one opens without the delay, and without its fade
// (`data-instant`; motion pass 2026-10-07, docs/MOTION.md "Tooltip"). Only a tooltip that was
// shown starts the window: sweeping the pointer across a toolbar does not.
let lastClosed = 0;
const skipping = () => Date.now() - lastClosed < TOOLTIP_SKIP_DELAY;

/*
 * The element that had focus when the window lost it (2026-10-31, the desktop app: "the tooltips start to glitch and get
 * stuck"). Returning to the window focuses it again, and after the keyboard switched apps (⌘Tab) it matches
 * :focus-visible, so its tooltip opened by itself and stayed until something else took focus. That focus is a return,
 * not a move, and shows nothing; the next key or press anywhere forgets it.
 */
let returning: Element | null = null;
let watching = false;
/** Starts with the first tooltip on the page and stays: importing the package listens to nothing (K-14). */
function watchReturns() {
  if (watching) return;
  watching = true;
  addEventListener("blur", event => { if (event.target === window) returning = document.activeElement; });
  const forget = () => { returning = null; };
  addEventListener("keydown", forget, true);
  addEventListener("pointerdown", forget, true);
}

export function AnchoredTooltip({ trigger, open: openProp, defaultOpen, onOpenChange, side = "top", align = "center", offset, arrow, delay = TOOLTIP_DELAY, closeDelay = TOOLTIP_CLOSE_DELAY, describes = true, id: idProp, surfaceRef, surface }: AnchoredProps & { arrow?: boolean; /** The surface's id when the consumer sets one. */ id?: string; /** The consumer's ref to the surface. */ surfaceRef?: Ref<HTMLDivElement>; delay?: number; closeDelay?: number; /** False when the tooltip's text is already the trigger's name, so it isn't announced twice. */ describes?: boolean; surface: (props: Div & { ref: Ref<HTMLDivElement> }) => ReactNode }) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const [triggerNode, triggerRef] = useTriggerRef(trigger);
  const surfaceNode = useRef<HTMLDivElement | null>(null);
  const surfaceRefs = useMergedRefs(surfaceNode, surfaceRef);
  useNativePopover(surfaceNode, { current: null }, open, setOpen);
  useAnchoredPosition(triggerNode, surfaceNode, open, { side, align, offset: offset ?? TOOLTIP_OFFSET + (arrow ? TOOLTIP_ARROW_REACH : 0), padding: OVERLAY_PADDING, onAnchorLeave: () => hide(undefined, 0) });
  useEffect(watchReturns, []);
  const shown = useRef(open);
  shown.current = open;
  const [instant, setInstant] = useState(false);
  const { show, hide, clear, hovers, focused } = useHoverIntent(open, setOpen, { delay, closeDelay, onClose: () => { if (shown.current) lastClosed = Date.now(); } });
  /*
   * While open, anything that says the pointer or the window has gone closes it, so a tooltip never outlives what it
   * names (2026-10-31, "the tooltips start to glitch and get stuck"). The trigger's own pointerleave is not enough: none
   * fires when the trigger moves or is disabled under a still pointer (a panel toggle, Back after the last step), when
   * the pointer crosses a window drag region (Electron's headers), or when it leaves the window from the trigger's edge.
   * A pointer move anywhere but the trigger and the tooltip closes it, unless the keyboard put focus on the trigger; so
   * does the pointer leaving the window, the window losing focus, and the page being hidden. A scroll of anything that
   * holds the trigger closes it too (quality 2026-12-11, Q10; Radix, React Aria): a wheel fires no pointer move, so the
   * trigger slid out from under a still pointer and took its tooltip along. Keyboard focus keeps it, as above.
   */
  useEffect(() => {
    if (!open) return;
    const keyboard = () => !!triggerNode.current?.matches(":focus-visible");
    const away = (target: EventTarget | null) => !within(triggerNode.current, target) && !within(surfaceNode.current, target);
    const onMove = (event: PointerEvent) => { if (event.pointerType !== "touch" && away(event.target) && !keyboard()) hide(event); };
    const onOut = (event: MouseEvent) => { if (!event.relatedTarget && !keyboard()) hide(event, 0); };
    const onGone = (event: Event) => hide(event, 0);
    const onVisibility = (event: Event) => { if (document.hidden) hide(event, 0); };
    const onScroll = (event: Event) => {
      const scroller = event.target;
      const holds = scroller === document || scroller === window || (scroller instanceof Node && !!triggerNode.current && scroller.contains(triggerNode.current));
      if (holds && !keyboard()) hide(event, 0);
    };
    addEventListener("pointermove", onMove, true);
    addEventListener("scroll", onScroll, true);
    document.addEventListener("mouseout", onOut, true);
    addEventListener("blur", onGone);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      removeEventListener("pointermove", onMove, true);
      removeEventListener("scroll", onScroll, true);
      document.removeEventListener("mouseout", onOut, true);
      removeEventListener("blur", onGone);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps -- one set of listeners per opening; hide and the ref read the latest state when called
  // A trigger whose menu or popover is open has said what it is: its tooltip would only cover what it opened.
  const expanded = (node: Element) => node.getAttribute("aria-expanded") === "true";
  const t = trigger as Trigger;
  const describedBy = [t.props?.["aria-describedby"], describes ? id : undefined].filter(Boolean).join(" ") || undefined;
  return <>
    {isValidElement(trigger) ? cloneElement(t, {
      ref: triggerRef,
      "aria-describedby": describedBy,
      onPointerEnter: compose(t.props.onPointerEnter, (event: ReactPointerEvent) => { if (!hovers(event) || expanded(event.currentTarget as Element)) return; const skip = skipping(); setInstant(skip); show(event, skip ? 0 : delay); }),
      // Moving onto the tooltip (or the bridge over the gap) keeps it open.
      onPointerLeave: compose(t.props.onPointerLeave, (event: ReactPointerEvent) => { if (!within(surfaceNode.current, event.relatedTarget)) hide(event); }),
      onPointerDown: compose(t.props.onPointerDown, (event: ReactPointerEvent) => hide(event, 0)),
      onFocus: compose(t.props.onFocus, (event: ReactFocusEvent<HTMLElement>) => {
        if (returning === event.currentTarget || expanded(event.currentTarget)) { returning = null; return; }
        setInstant(skipping()); focused(event);
      }),
      onBlur: compose(t.props.onBlur, (event: ReactFocusEvent) => hide(event, 0)),
    }) : trigger}
    {surface({
      id,
      ref: surfaceRefs,
      popover: "manual",
      "data-instant": instant ? "" : undefined,
      // A name only (an icon button's label) lets the pointer through (overlay.css); a description stays hoverable.
      "data-passthrough": describes ? undefined : "",
      // Content on hover stays while the pointer is over it (WCAG 1.4.13).
      onPointerEnter: () => clear(),
      onPointerLeave: (event: ReactPointerEvent) => { if (!within(triggerNode.current, event.relatedTarget)) hide(event); },
    } as Div & { ref: Ref<HTMLDivElement> })}
  </>;
}

/* --- Toggletip ------------------------------------------------------------ */

/**
 * A note behind a small button (docs/specs/toggletip.md). It previews as a Tooltip does, after
 * the delay on hover and at once on keyboard focus, and a press pins it open, so touch reaches it
 * and a link inside it can be followed. Pinned,
 * it stays until the trigger is pressed again, Escape, a press outside, or focus leaves both.
 */
export function AnchoredToggletip({ trigger, open: openProp, defaultOpen, onOpenChange, side = "top", align = "center", offset, delay = TOOLTIP_DELAY, surface }: AnchoredProps & { delay?: number; surface: (props: Div & { ref: Ref<HTMLDivElement> }) => ReactNode }) {
  const id = useId();
  const [open, setOpenState] = useOpenState(openProp, defaultOpen, onOpenChange);
  const [pinned, setPinned] = useState(openProp ?? defaultOpen ?? false);
  const pinnedNow = useRef(pinned);
  // Hover and keyboard focus only preview the note; anything else that opens it (a press, a controlled `open`) pins it.
  const previewing = useRef(false);
  pinnedNow.current = pinned;
  const [triggerNode, triggerRef] = useTriggerRef(trigger);
  const surfaceNode = useRef<HTMLDivElement | null>(null);
  // Closing with focus on the note's link returns it to the button. Focus is not pulled back from
  // the page: a refocused button would read as keyboard focus and reopen the preview.
  const openNow = useRef(open);
  openNow.current = open;
  const setOpen = (next: boolean, event?: OpenChangeEvent) => {
    previewing.current = next;
    if (!next) {
      setPinned(false);
      if (within(surfaceNode.current, document.activeElement)) triggerNode.current?.focus({ preventScroll: true });
    }
    // As Tooltip: a blur or a press outside while it is closed is not a close.
    if (next !== openNow.current) setOpenState(next, event);
  };
  useNativePopover(surfaceNode, { current: null }, open, setOpen);
  useAnchoredPosition(triggerNode, surfaceNode, open, { side, align, offset: offset ?? TOOLTIP_OFFSET, padding: OVERLAY_PADDING, onAnchorLeave: () => setOpen(false) });
  const { show, hide, clear, hovers, focused } = useHoverIntent(open, setOpen, { delay, closeDelay: TOOLTIP_CLOSE_DELAY });
  // A manual popover has no light dismiss: a pinned note closes on a press outside it and its trigger.
  useEffect(() => {
    if (!pinned) return;
    const onDown = (event: PointerEvent) => { if (!within(triggerNode.current, event.target) && !within(surfaceNode.current, event.target)) setOpen(false, event); };
    addEventListener("pointerdown", onDown, true);
    return () => removeEventListener("pointerdown", onDown, true);
  }, [pinned]); // eslint-disable-line react-hooks/exhaustive-deps -- one listener while pinned; setOpen and the ref read the latest state when called
  // Opened from outside (a controlled `open`), it is pinned, so one press closes it; closed from outside, nothing stays pinned.
  // So too when the page refuses a press: the pin goes back to what shows.
  useEffect(() => { if (open !== pinned && !(open && previewing.current)) setPinned(open); }, [open, pinned]);
  const leaves = (event: ReactFocusEvent) => !within(triggerNode.current, event.relatedTarget) && !within(surfaceNode.current, event.relatedTarget);
  const t = trigger as Trigger;
  return <>
    {isValidElement(trigger) ? cloneElement(t, {
      ref: triggerRef,
      "aria-describedby": [t.props?.["aria-describedby"], id].filter(Boolean).join(" "),
      "aria-expanded": pinned && open,
      "aria-controls": id,
      onClick: compose(t.props.onClick, (event: ReactMouseEvent) => { clear(); if (pinnedNow.current) setOpen(false, event); else { setPinned(true); if (!openNow.current) setOpenState(true, event); } }),
      onPointerEnter: compose(t.props.onPointerEnter, (event: ReactPointerEvent) => { if (hovers(event) && !pinnedNow.current) show(event); }),
      onPointerLeave: compose(t.props.onPointerLeave, (event: ReactPointerEvent) => { if (!pinnedNow.current && !within(surfaceNode.current, event.relatedTarget)) hide(event); }),
      onFocus: compose(t.props.onFocus, (event: ReactFocusEvent<HTMLElement>) => { if (!pinnedNow.current) focused(event); }),
      onBlur: compose(t.props.onBlur, (event: ReactFocusEvent) => { if (leaves(event)) { clear(); setOpen(false, event); } }),
    }) : trigger}
    {surface({
      id,
      ref: surfaceNode,
      popover: "manual",
      onPointerEnter: () => clear(),
      onPointerLeave: (event: ReactPointerEvent) => { if (!pinnedNow.current && !within(triggerNode.current, event.relatedTarget)) hide(event); },
      onBlur: (event: ReactFocusEvent) => { if (leaves(event)) setOpen(false, event); },
    } as Div & { ref: Ref<HTMLDivElement> })}
  </>;
}
