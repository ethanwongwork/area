import { cloneElement, forwardRef, useEffect, useId, useRef } from "react";
import { useMergedRefs } from "./merge-refs.ts";
import type { HTMLAttributes, MouseEvent, PointerEvent, ReactElement, ReactNode } from "react";
import { drawerVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { Button } from "./Button.tsx";
import { Glyph } from "./Glyph.tsx";
import { focusInitial, lockPageScroll, ownEvent, useBackdropDismiss, useScrolledHeader } from "./modal.ts";
import { useOpenState, type OpenChangeEvent } from "./overlay.ts";
import { DRAG_THRESHOLD, SWIPE } from "./timing.ts";
import { ScrollArea } from "./ScrollArea.tsx";

type Manifest = VariantProps<typeof MANIFESTS.drawer>;

export interface DrawerProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** The heading, which names the drawer. */
  title?: ReactNode;
  /** A line under the title, read as the drawer's description. */
  description?: ReactNode;
  /** The actions row at the bottom, usually its buttons. */
  footer?: ReactNode;
  /** The edge it slides from: the inline end (default), the inline start, or the bottom. */
  side?: Manifest["side"];
  /** The width from a side: `sm` 384 (default) or `md` 480, as Dialog's. From the bottom it is the window's width and its content's height. */
  size?: Manifest["size"];
  /** The footer's actions: `row` (default), in a row at the end; `stacked`, one under another at full width. */
  actions?: Manifest["actions"];
  /**
   * Modal (default): a scrim, focus trapped, the page inert. `false`: a side panel over the page, which stays usable;
   * Escape, the close control and the trigger, pressed again, close it.
   */
  modal?: boolean;
  /** Shows the corner close control. On by default. */
  showCloseButton?: boolean;
  /** Called by the close control before it closes the drawer, as Dialog's (one close API across the modal family). */
  onDismiss?: () => void;
  /** The close control's accessible name. */
  dismissLabel?: string;
  /** Opens it when clicked; while a non-modal drawer is open, closes it. */
  trigger?: ReactElement<{ onClick?: (event: MouseEvent<HTMLElement>) => void }>;
  /** Whether the drawer is open, controlled. */
  open?: boolean;
  /** Whether the drawer starts open, uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the drawer opens or closes: the trigger, Escape, the close control or the scrim. `event` is what did it, absent where nothing was pressed. */
  onOpenChange?: (open: boolean, event?: OpenChangeEvent) => void;
  /** Render the surface in place, inside a positioned frame (documentation specimens). */
  inline?: boolean;
}

/**
 * A panel that slides in from an edge over a scrim, or beside the page without one. A native
 * modal `<dialog>`: the platform traps focus, Escape closes, focus returns to the trigger; a press
 * on the scrim closes it. Header, body and footer are Dialog's.
 */
export const Drawer = /* @__PURE__ */ forwardRef<HTMLDivElement, DrawerProps>(function Drawer(
  { title, description, footer, side, size, actions, modal: isModal = true, showCloseButton = true, onDismiss, dismissLabel = "Close", trigger, open: openProp, defaultOpen, onOpenChange,
    inline, className, children, ...rest }, ref,
) {
  const id = useId();
  const modal = useRef<HTMLDialogElement | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const { scrolled, onScroll } = useScrolledHeader();
  useEffect(() => {
    const node = modal.current;
    if (!node || typeof node.showModal !== "function") return;
    if (isModal) {
      const release = open ? lockPageScroll(node) : undefined; // before showModal(), as Dialog's
      if (open && !node.open) { node.showModal(); focusInitial(node.firstElementChild as HTMLElement | null); }
      if (!open && node.open) node.close();
      return release;
    }
    // Non-modal: a manual popover, so it sits in the top layer over every stacking context without
    // making the page inert. The platform moves no focus for a popover, so the drawer does.
    if (typeof node.showPopover !== "function") return;
    const shown = node.matches(":popover-open");
    if (open && !shown) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      node.showPopover();
      focusInitial(node.firstElementChild as HTMLElement | null);
    }
    if (!open && shown) {
      node.hidePopover();
      if (node.contains(document.activeElement)) returnFocus.current?.focus();
    }
  }, [open, isModal]);
  const backdrop = useBackdropDismiss(event => setOpen(false, event));
  /*
   * Swipe to close on touch (quality 2026-12-11, Q16; Base UI's Drawer, Vaul): a drag toward the edge the drawer came
   * from follows the finger and, past a third of its size or as a fling, closes it; short of that it slides back. A drag
   * that starts across that line (a scroll of the body) or away from the edge is left to the page, and so is one on a bottom
   * drawer's body, which scrolls along that line (it swipes by its header and footer); a side drawer's `touch-action:
   * pan-y` (drawer.css) keeps the body's own scroll.
   * Under reduced motion the drawer doesn't follow; the release still closes it.
   */
  const surfaceNode = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRefs(surfaceNode, ref);
  const drag = useRef<{ id: number; x: number; y: number; axis: "x" | "y"; sign: 1 | -1; size: number; delta: number; at: number; speed: number; active: boolean; still: boolean } | null>(null);
  const release = (node: HTMLElement) => { node.style.removeProperty("translate"); delete node.dataset.dragging; };
  const swipe = inline ? {} : {
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      drag.current = null;
      const node = surfaceNode.current;
      if (event.pointerType !== "touch" || !event.isPrimary || !node) return;
      const from = side ?? "end";
      const rtl = getComputedStyle(node).direction === "rtl";
      // A bottom drawer's body scrolls along the swipe's own line: the swipe starts on its header or footer.
      if (from === "bottom" && (event.target as HTMLElement).closest(".area-drawer__body")) return;
      const sign: 1 | -1 = from === "bottom" ? 1 : (from === "end") !== rtl ? 1 : -1;
      const rect = node.getBoundingClientRect();
      drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, axis: from === "bottom" ? "y" : "x", sign, size: from === "bottom" ? rect.height : rect.width,
        delta: 0, at: event.timeStamp, speed: 0, active: false, still: matchMedia("(prefers-reduced-motion: reduce)").matches };
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      const state = drag.current, node = surfaceNode.current;
      if (!state || !node || event.pointerId !== state.id) return;
      const along = ((state.axis === "x" ? event.clientX - state.x : event.clientY - state.y)) * state.sign;
      const across = state.axis === "x" ? event.clientY - state.y : event.clientX - state.x;
      if (!state.active) {
        if (Math.abs(along) < DRAG_THRESHOLD.px && Math.abs(across) < DRAG_THRESHOLD.px) return;
        // Across the line, or away from the edge: a scroll or nothing, left to the page.
        if (along <= 0 || Math.abs(across) > Math.abs(along)) { drag.current = null; return; }
        state.active = true;
        node.setPointerCapture?.(event.pointerId);
        node.dataset.dragging = "";
      }
      const delta = Math.max(0, along);
      const elapsed = event.timeStamp - state.at;
      if (elapsed > 0) state.speed = (delta - state.delta) / elapsed;
      state.delta = delta; state.at = event.timeStamp;
      if (!state.still) node.style.setProperty("translate", state.axis === "x" ? `${delta * state.sign}px 0` : `0 ${delta}px`);
    },
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
      const state = drag.current, node = surfaceNode.current;
      if (!state || !node || event.pointerId !== state.id) return;
      drag.current = null;
      if (!state.active) return;
      const closes = state.delta > state.size * SWIPE.fraction || (state.speed > SWIPE.velocity && state.delta > DRAG_THRESHOLD.px);
      // The exit (or the slide back) continues from where the finger left it: the inline place goes, the transition runs.
      release(node);
      if (closes) setOpen(false, event);
    },
    onPointerCancel: () => { const node = surfaceNode.current; drag.current = null; if (node) release(node); },
  };
  const { "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy, ...surfaceRest } = rest;
  // The consumer's pointer handlers run first.
  const chained = Object.fromEntries(Object.entries(swipe).map(([name, ours]) => {
    const theirs = (surfaceRest as Record<string, unknown>)[name];
    return [name, typeof theirs === "function" ? (event: never) => { theirs(event); (ours as (event: never) => void)(event); } : ours];
  }));
  const labelled = {
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy ?? (title ? `${id}-title` : undefined),
    "aria-describedby": ariaDescribedBy ?? (description ? `${id}-description` : undefined),
  };
  const surface = <div ref={mergedRef} {...(inline ? { role: "dialog", ...labelled } : {})} className={drawerVariants({ side, size, actions }, className)} {...scrolled} {...surfaceRest} {...chained}>
    {title || description || showCloseButton ? <div className="area-drawer__header">
      <div className="area-drawer__heading">
        {title ? <h2 className="area-drawer__title" id={`${id}-title`}>{title}</h2> : null}
        {description ? <p className="area-drawer__description" id={`${id}-description`}>{description}</p> : null}
      </div>
      {showCloseButton ? <Button variant="ghost" tone="neutral" size="md" iconOnly className="area-drawer__dismiss" aria-label={dismissLabel}
        icon={<Glyph name="dismiss" />} onClick={event => { onDismiss?.(); setOpen(false, event); }} /> : null}
    </div> : null}
    {children ? <ScrollArea className="area-drawer__body" viewportProps={{ tabIndex: undefined, onScroll }}>{children}</ScrollArea> : null}
    {footer ? <div className="area-drawer__footer">{footer}</div> : null}
  </div>;
  if (inline) return surface;
  const modalId = `${id}-modal`;
  return <>
    {trigger ? cloneElement(trigger, {
      "aria-haspopup": "dialog",
      "aria-controls": modalId,
      // Only a non-modal drawer leaves its trigger in reach while open: it says so, and a press then
      // closes it, a disclosure's toggle (owner, 2026-12-28, C5B-28).
      ...(isModal ? {} : { "aria-expanded": open }),
      onClick: (event: MouseEvent<HTMLElement>) => { trigger.props.onClick?.(event); if (!event.defaultPrevented && !(isModal && open)) setOpen(!open, event); },
    } as Record<string, unknown>) : null}
    <dialog ref={modal} id={modalId} className="area-drawer__modal" {...labelled} {...(isModal ? {} : { popover: "manual" })}
      onClose={event => { if (open && ownEvent(event)) setOpen(false, event); }}
      // A non-modal dialog gets no platform Escape; give it the same close. An Escape inside a modal opened from it is
      // that modal's.
      onKeyDown={event => { if (!isModal && event.key === "Escape" && !event.defaultPrevented && (event.target as Element).closest("dialog") === event.currentTarget) { event.preventDefault(); setOpen(false, event); } }}
      // The surface covers only its edge: a press that starts and ends on the <dialog> itself is on the scrim.
      {...backdrop}>
      {surface}
    </dialog>
  </>;
});
