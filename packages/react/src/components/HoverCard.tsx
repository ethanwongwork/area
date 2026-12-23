import { cloneElement, forwardRef, useEffect, useId, useRef } from "react";
import { useLayoutEffect } from "./layout-effect.ts";
import type { HTMLAttributes, ReactElement, Ref } from "react";
import { popoverVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { useMergedRefs } from "./merge-refs.ts";
import { useAnchoredPosition, useHoverIntent, useOpenState, type OverlayAlign } from "./overlay.ts";
import { compose, composeProps } from "./compose.ts";
import { OVERLAY_PADDING, POPOVER_OFFSET } from "./Overlays.tsx";
import { HOVER_CARD } from "./timing.ts";
import { childRef } from "./react-versions.ts";


export interface HoverCardProps extends HTMLAttributes<HTMLDivElement> {
  /** The link or control the card previews. It must work on its own: the card is extra. */
  trigger: ReactElement<Record<string, unknown>>;
  /**
   * The trigger's side the card opens on: `bottom` (default), `top`, `right` or `left`; it flips when there is no
   * room.
   */
  side?: VariantProps<typeof MANIFESTS.popover>["side"];
  /** Where the card lines up along the link. Defaults to its start. */
  align?: OverlayAlign;
  /** Gap from the link, in pixels. Defaults to Popover's 8. */
  offset?: number;
  /** How long the pointer rests on the trigger before the card opens, in ms; the same name as Tooltip's. */
  delay?: number;
  /** @deprecated Use `delay`. */
  openDelay?: number;
  /** ms after the pointer leaves the trigger and card before it closes, time to cross the gap. */
  closeDelay?: number;
  /**
   * Keyboard focus opens the card at once, as Tooltip's. Turn it off only where the card's content and actions are
   * also reached another way, such as an option in a sheet the arrows sweep across whose details a panel beside it
   * shows. The pointer still opens it.
   */
  openOnFocus?: boolean;
  /** Whether the card is open, controlled. */
  open?: boolean;
  /** Whether the card starts open, uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the card opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

/**
 * Previews what a link points to while the pointer rests on it or keyboard focus reaches
 * it (keyboard focus opens it at once, as Tooltip). Escape closes it; touch never opens it (the
 * link is followed instead).
 */
export const HoverCard = /* @__PURE__ */ forwardRef<HTMLDivElement, HoverCardProps>(function HoverCard(
  { trigger, side = "bottom", align = "start", offset = POPOVER_OFFSET, delay, openDelay, closeDelay = HOVER_CARD.close, openOnFocus = true, open: openProp, defaultOpen, onOpenChange, className, children, ...rest }, ref,
) {
  const id = useId();
  const cardId = `${id}-hover-card`;
  const surface = useRef<HTMLDivElement | null>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const openDelayMs = delay ?? openDelay ?? HOVER_CARD.delay;
  const [open, setOpenState] = useOpenState(openProp, defaultOpen, onOpenChange);
  // Report changes only: a blur or a leave while closed is not a close.
  const current = useRef(open);
  current.current = open;
  const setOpen = (next: boolean) => { if (next !== current.current) { current.current = next; setOpenState(next); } };
  // Tooltip's input rules (audit E-18): mouse and pen, keyboard focus at once, one Escape handler.
  const { show, hide, clear, hovers, focused } = useHoverIntent(open, setOpen, { delay: openDelayMs, closeDelay });
  // Shown before it is placed, in a layout effect, as Popover's useNativePopover: the engine then
  // measures the real card, so the enter starts at its final place and scales from the link
  // (motion 2026-10-07: it was shown after paint and measured hidden, at 0 × 0, then re-placed).
  useLayoutEffect(() => {
    const element = surface.current;
    if (!element || typeof element.showPopover !== "function") return;
    const shown = element.matches(":popover-open");
    if (open && !shown) element.showPopover();
    if (!open && shown) {
      // Closing with focus inside (Escape from a link in the card) returns focus to the trigger without reopening it
      // (plan C5.5).
      const inside = element.contains(document.activeElement);
      element.hidePopover();
      if (inside) { returning.current = true; anchor.current?.focus(); returning.current = false; }
    }
  }, [open]);
  // Focus leaving both the trigger and the card closes it; Tab from the trigger into the card's first link doesn't.
  const returning = useRef(false);
  const leaves = (next: EventTarget | null) => !(next instanceof Node && (surface.current?.contains(next) || anchor.current?.contains(next)));
  // Popover's engine and gap (audit S16, E-5): flips and shifts, reports its side for the motion
  // origin. spec: the card starts at the link's start rather than centring on it (GitHub's card
  // starts 20 before its link), so a card for a link near the page edge stays on the page.
  useAnchoredPosition(anchor, surface, open, { side, align, offset, padding: OVERLAY_PADDING, onAnchorLeave: () => hide(0) });
  const setRef = useMergedRefs(surface, ref);
  const triggerProps = trigger.props;
  const theirRef = childRef<HTMLElement>(trigger);
  const triggerRef = useMergedRefs<HTMLElement>(anchor, theirRef);
  return <>
    {cloneElement(trigger, {
      ref: triggerRef,
      onPointerEnter: compose(triggerProps.onPointerEnter, (event: { pointerType: string }) => { if (hovers(event)) show(); }),
      onPointerLeave: compose(triggerProps.onPointerLeave, (event: { pointerType: string }) => { if (hovers(event)) hide(); }),
      onFocus: compose(triggerProps.onFocus, (event: { currentTarget: Element }) => { if (openOnFocus && !returning.current) focused(event); }),
      onBlur: compose(triggerProps.onBlur, (event: { relatedTarget: EventTarget | null }) => { if (leaves(event.relatedTarget)) hide(0); }),
    })}
    <div ref={setRef} id={cardId} popover="manual" {...rest}
      className={popoverVariants({ side }, ["area-hover-card", className].filter(Boolean).join(" "))}
      {...composeProps(rest, {
        onPointerEnter: () => clear(),
        onPointerLeave: (event: { pointerType: string }) => { if (hovers(event)) hide(); },
        onBlur: (event: { relatedTarget: EventTarget | null }) => { if (leaves(event.relatedTarget)) hide(0); },
      })}>
      {children}
    </div>
  </>;
});
