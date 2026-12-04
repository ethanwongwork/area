// DesignCard: one design in a container at its true size, placed by its layout's rule, its name and true size under it
// (owner, 2026-11-05: the Design Containers page's picks, every one the recommendation: one component, a tenth's margin,
// hold 50% and crop, phones stand, the name below). The design is laid out at its own size, measured, and placed with a
// transform, so it stays live DOM at every scale: what a person zooms in Full view is the design itself. `placeDesign`
// is the rule, exported so a host's Full view places the same way. Spec: docs/specs/design-card.md.
import { forwardRef, useCallback, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { designCardVariants } from "../variants.ts";
import type { MANIFESTS, VariantProps } from "../variants.ts";

type PartProps = HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, string | undefined>;

/** What the card holds, which sets how it is placed. */
export type DesignKind = NonNullable<VariantProps<typeof MANIFESTS.designCard>["kind"]>;
/** @deprecated Use `DesignKind`. */
export type DesignLayout = DesignKind;
/** Where a cropped part is kept: its centre, its top (a menu, a palette) or its start (a type line); or `whole`: the part
 *  is never held and cropped, it shrinks to fit whole (an element's variants, each seen whole beside the others). */
export type DesignFocus = "center" | "top" | "start" | "whole";
export interface DesignPlacement {
  /** The room kept round the design, inside the card's edge. */
  margin: number;
  /** The design's scale: at most 1 (an icon's whole multiples aside). */
  scale: number;
  /** The design's top start in the card, in whole pixels. */
  x: number;
  y: number;
  /** The card shows part of the design (a part held at 50%, a phone running off the bottom). */
  cropped: boolean;
}

/** The most a card keeps round its design: Full view's margin. */
const CEILING = 48; /* spec: design-viewer.tsx MARGIN, docs/specs/design-card.md */
/** The least a part is drawn at; below it the card crops instead (13 px text never under 6.5 px). */
const FLOOR = 0.5; /* spec: owner's pick Q3, 2026-11-05 */
/** A phone's width in the card. */
const PHONE = 0.6; /* spec: owner, 2026-11-04 (Illustrations), pick Q4 */
/** A stretching design's width: Area's contained field width (16rem). */
const FLUID = "var(--area-input-inline-size, 16rem)";
const round4 = (n: number) => Math.round(n / 4) * 4;
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

/** The margin: a part's or an icon's a tenth of the short side, 12 to 48; a screen's or a phone's a twentieth, 8 to 48
 *  (they draw their own edge); a colour's none. On the 4 grid. */
function marginOf(layout: DesignLayout, width: number, height: number) {
  if (layout === "color") return 0;
  const short = Math.min(width, height);
  return layout === "screen" || layout === "phone" ? clamp(round4(short * 0.05), 8, CEILING) : clamp(round4(short * 0.1), 12, CEILING);
}

/**
 * Places a design of `design` size (its true width and height) in a card of `room` size (inside its edge) by the
 * layout's rule. A part never passes 100%, and under 50% it holds 50% and is cropped on its focus (unless the focus is
 * `whole`: then it shrinks to fit, as a screen does); a screen is always
 * whole; a phone stands from the top margin at 60% of the width; an icon is drawn at a whole multiple, 1× to 4×.
 */
export function placeDesign(layout: DesignLayout, design: { width: number; height: number }, room: { width: number; height: number }, focus: DesignFocus = "center"): DesignPlacement {
  const W = room.width, H = room.height, w = design.width, h = design.height;
  const margin = marginOf(layout, W, H);
  if (layout === "color" || !w || !h || !W || !H) return { margin, scale: 1, x: 0, y: 0, cropped: false };
  const fit = Math.min((W - 2 * margin) / w, (H - 2 * margin) / h);
  let scale = Math.min(1, fit), cropped = false;
  if (layout === "icon") {
    // About a quarter of the room, to the nearest whole multiple (the card's edge takes a pixel or two off the room).
    const times = clamp(Math.round((W - 2 * margin) / (w * 4)), 1, 4);
    scale = fit < 1 ? fit : Math.min(times, Math.floor(fit));
  } else if (layout === "phone") {
    scale = Math.min(1, (W * PHONE) / w);
    cropped = h * scale + margin > H;
    return { margin, scale, x: Math.round((W - w * scale) / 2), y: margin, cropped };
  } else if (layout === "part" && scale < FLOOR && focus !== "whole") {
    scale = FLOOR;
    cropped = true;
    return {
      margin, scale, cropped,
      x: focus === "start" ? margin : Math.round((W - w * scale) / 2),
      y: focus === "top" ? margin : Math.round((H - h * scale) / 2),
    };
  }
  return { margin, scale, x: Math.round((W - w * scale) / 2), y: Math.round((H - h * scale) / 2), cropped };
}

export interface DesignCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  /** The design's name, under the card: one line, then an ellipsis. */
  name?: ReactNode;
  /** After the name, muted: the design's true size by default ("320 × 184"), or what is given (a colour's value, a
   *  status). `null` leaves it out. */
  detail?: ReactNode;
  /** The design fills the room (between a frame's rows, or the whole ground) instead of being placed at its true size:
   *  for a design that fits itself to its box (a swatch, a picture, a mark drawn to its room). */
  fill?: boolean;
  /** Controls at the caption's end (a Copy button, a More button): small ghost icon-only Buttons, few. In a frame, at its
   *  bottom end: one small Button, a Badge or a short fact. */
  actions?: ReactNode;
  /** card (the default): the name under an edged ground. frame: a flat well with no edge or lift; the name and actions sit
   *  inside along its bottom, `controls` and `controlsEnd` along its top, and the design is placed between the two rows. */
  look?: VariantProps<typeof MANIFESTS.designCard>["look"];
  /** md (the default), or sm: a small frame for a mark (an icon, a glyph, a small illustration) in a dense grid. */
  size?: VariantProps<typeof MANIFESTS.designCard>["size"];
  /** A frame's controls at its top start: a small Segmented or a small menu Button (a version, a theme, a size). */
  controls?: ReactNode;
  /** A frame's controls at its top end. */
  controlsEnd?: ReactNode;
  /** Where a frame's name sits: inside along its bottom (a frame's default) or below it (a card's, a file grid's). */
  caption?: VariantProps<typeof MANIFESTS.designCard>["caption"];
  /** A frame's controls and overlay show on hover and keyboard focus only, over the design (which then takes the whole
   *  frame). */
  reveal?: boolean;
  /** A frame's bottom row inside it, over the design: a picture's facts and a control or two. */
  overlay?: ReactNode;
  /** A dark fade under the overlay, so its words read over a picture. */
  scrim?: boolean;
  /** What the card holds. part (the default): a control, a component, a pattern or a type line. screen: a window, whole,
   *  in a 16:9 card. phone: a phone, standing from the top and running off the bottom. icon: an icon at whole multiples.
   *  color: a colour (`color`) painting the card. */
  kind?: DesignKind;
  /** @deprecated Use `kind`. */
  layout?: DesignKind;
  /** square, or wide (16:9, a 1920 × 1080 window whole). A screen's card is wide unless this says otherwise. */
  aspect?: VariantProps<typeof MANIFESTS.designCard>["aspect"];
  /** Where a part held at 50% is kept when the card crops it: centre (the default), top (a menu, a palette), start (a
   *  type line); or whole: never held and cropped, the part shrinks to fit (an element's variants, seen whole). */
  focus?: DesignFocus;
  /** A colour design: any CSS colour, painting the card. */
  color?: string;
  /** The width the design is laid out at: a screen's true width, or a component that stretches to its container.
   *  Unset, the design takes its own width. */
  designWidth?: number;
  /** The height the design is laid out at, for a design that fills its box (a screen drawn to its frame). */
  designHeight?: number;
  /** Selected: the card's edge in the selection colour. */
  selected?: boolean;
  /** The card is a control of its own (it opens or selects): hover lifts it, a press drops it, focus rings it. */
  interactive?: boolean;
  /** No container: no edge, fill or lift, the design alone on the page and always whole (a part or a phone is placed as
   *  a screen is, never held and cropped, since there is no frame to crop it at). A colour keeps its paint. */
  bare?: boolean;
  /** Attributes for the ground (a host's scope or class). */
  groundProps?: PartProps;
  /** Attributes for the design's box (the scope the design is drawn in). */
  designProps?: PartProps;
  /** Attributes for the caption (a host's scale or class). */
  captionProps?: PartProps;
  /** Hears each placement, with the design's measured size. */
  onPlace?: (placement: DesignPlacement & { width: number; height: number }) => void;
  /** The design, at its true size. */
  children?: ReactNode;
}

const join = (...names: Array<string | undefined>) => names.filter(Boolean).join(" ");

export const DesignCard = /* @__PURE__ */ forwardRef<HTMLDivElement, DesignCardProps>(function DesignCard(
  { name, detail, actions, fill, look = "card", size = "md", controls, controlsEnd, caption: captionAt, reveal, overlay, scrim, kind, layout: layoutAlias, aspect, focus = "center", color, designWidth, designHeight, selected, interactive, bare, groundProps, designProps, captionProps, onPlace, children, className, style, ...rest }, ref,
) {
  const layout: DesignKind = kind ?? layoutAlias ?? "part";
  const ground = useRef<HTMLDivElement>(null);
  const design = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const tail = useRef<HTMLDivElement>(null);
  const at = captionAt ?? (look === "frame" ? "inside" : "below");
  const inside = look === "frame" && at === "inside";
  const [placed, setPlaced] = useState<(DesignPlacement & { width: number; height: number; rtl: boolean }) | null>(null);
  // A design that stretches to its container (a skeleton line, a full-width field) has no width of its own: it is laid
  // out at Area's contained field width instead, as a form would hold it.
  const [fluid, setFluid] = useState(false);
  const report = useRef(onPlace);
  report.current = onPlace;
  const place = useCallback(() => {
    const g = ground.current, d = design.current;
    if (!g) return;
    const width = d ? d.offsetWidth : 0, height = d ? d.offsetHeight : 0;
    if (d && !width && designWidth === undefined && layout !== "color" && !fluid && !fill) { setFluid(true); return; }
    const rule: DesignKind = bare && (layout === "part" || layout === "phone") ? "screen" : layout;
    // A frame places the design between its two rows: the room above the bottom row and below the top row (the rows'
    // own heights and insets, read where they are; a row with nothing in it takes no room).
    // Rows that show only on hover lie over the design; a name inside always keeps its room, unless the design fills the
    // frame edge to edge under it (a picture, with its scrim).
    const rows = look === "frame" && !reveal;
    let top = rows && head.current ? head.current.offsetTop + head.current.offsetHeight : 0;
    let bottom = Math.max(inside && foot.current ? g.clientHeight - foot.current.offsetTop : 0, rows && tail.current ? g.clientHeight - tail.current.offsetTop : 0);
    if (fill && reveal) { top = 0; bottom = 0; }
    const room = { width: g.clientWidth, height: Math.max(0, g.clientHeight - top - bottom) };
    // A design that fills its room is not placed: it takes the room between the rows (CSS reads the rows' edges).
    if (fill) { const filled = { margin: 0, scale: 1, x: 0, y: top, cropped: false, width, height, rtl: false, bottom }; setPlaced(was => was && was.y === filled.y && (was as typeof filled).bottom === bottom ? was : filled); return; }
    const placed0 = placeDesign(rule, { width, height }, room, focus);
    const next = { ...placed0, y: placed0.y + top, width, height, rtl: getComputedStyle(g).direction === "rtl" };
    setPlaced(was => was && was.scale === next.scale && was.x === next.x && was.y === next.y && was.width === next.width && was.height === next.height && was.rtl === next.rtl ? was : next);
  }, [layout, focus, designWidth, fluid, bare, look, fill, reveal, inside]);
  useLayoutEffect(() => {
    place();
    const observer = new ResizeObserver(() => place());
    if (ground.current) observer.observe(ground.current);
    if (design.current) observer.observe(design.current);
    if (head.current) observer.observe(head.current);
    if (foot.current) observer.observe(foot.current);
    return () => observer.disconnect();
  }, [place, designWidth, designHeight]);
  useLayoutEffect(() => { if (placed) report.current?.(placed); }, [placed]);

  const shape = aspect ?? (layout === "screen" ? "wide" : "square");
  const { className: groundClass, style: groundStyle, ...groundRest } = groundProps ?? {};
  const { className: designClass, style: designStyle, ...designRest } = designProps ?? {};
  const { className: captionClass, ...captionRest } = captionProps ?? {};
  const shown = detail === undefined ? (placed && layout !== "color" && placed.width ? `${placed.width} × ${placed.height}` : null) : detail;
  const caption = name != null || shown != null || actions ? (
    <div ref={foot} className={join(designCardVariants.element("caption"), captionClass)} {...captionRest}>
      <span className={designCardVariants.element("name")}>{name}</span>
      {shown != null && shown !== "" ? <span className={designCardVariants.element("detail")}>{shown}</span> : null}
      {actions ? <div className={designCardVariants.element("actions")}>{actions}</div> : null}
    </div>
  ) : null;
  const filled = fill && placed ? { insetBlockStart: placed.y, insetBlockEnd: (placed as unknown as { bottom: number }).bottom } : undefined;
  const transform = fill ? undefined : placed ? `translate(${placed.rtl ? -placed.x : placed.x}px, ${placed.y}px) scale(${placed.scale})` : undefined;
  return (
    <div ref={ref} className={designCardVariants({ kind: layout, aspect: shape, look, size, caption: at, interactive, bare, fill, reveal, scrim }, className)} data-selected={selected ? "" : undefined}
      data-placed={placed ? "" : undefined} data-cropped={placed?.cropped ? "" : undefined}
      style={color !== undefined ? { ...style, "--_design-color": color } as CSSProperties : style} {...rest}>
      <div ref={ground} className={join(designCardVariants.element("ground"), groundClass)} style={groundStyle}
        data-area-ground={look === "frame" ? "well" : undefined} {...groundRest}>
        {layout === "color" ? null : (
          <div ref={design} className={join(designCardVariants.element("design"), designClass)}
            style={{ ...designStyle, ...filled, inlineSize: fill ? undefined : designWidth ?? (fluid ? FLUID : undefined), blockSize: fill ? undefined : designHeight, transform }} {...designRest}>{children}</div>
        )}
        {look === "frame" && (controls || controlsEnd) ? (
          <div ref={head} className={designCardVariants.element("controls")}>
            <div>{controls}</div>
            {controlsEnd ? <div>{controlsEnd}</div> : null}
          </div>
        ) : null}
        {look === "frame" && overlay ? <div ref={tail} className={designCardVariants.element("overlay")}>{overlay}</div> : null}
        {inside ? caption : null}
      </div>
      {inside ? null : caption}
    </div>
  );
});
