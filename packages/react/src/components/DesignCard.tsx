// DesignCard: one design in a container at its true size, placed by its layout's rule, its name and true size under it
// (owner, 2026-11-05: the Design Containers page's picks, every one the recommendation: one component, a tenth's margin,
// hold 50% and crop, phones stand, the name below). The design is laid out at its own size, measured, and placed with a
// transform, so it stays live DOM at every scale: what a person zooms in Full view is the design itself. `placeDesign`
// is the rule, exported so a host's Full view places the same way. Spec: docs/specs/design-card.md.
import { forwardRef, useCallback, useRef, useState } from "react";
import { useLayoutEffect } from "./layout-effect.ts";
import { flushSync } from "react-dom";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { designCardVariants } from "../variants.ts";
import type { MANIFESTS, VariantProps } from "../variants.ts";
import { pageHidden } from "./after-layout.ts";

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
/** The cards' placements, by each part a card watches; one ResizeObserver for them all. */
const PLACERS = new Map<Element, () => void>();
let watcher: ResizeObserver | null = null;
function watchPlace(parts: readonly Element[], place: () => void): () => void {
  if (typeof ResizeObserver !== "function") { place(); return () => {}; }
  watcher ??= new ResizeObserver(entries => {
    const due = new Set<() => void>();
    for (const entry of entries) { const placer = PLACERS.get(entry.target); if (placer) due.add(placer); }
    // Every read first (the layout is current), then one commit for all the writes, before paint.
    if (due.size) flushSync(() => { for (const placer of due) placer(); });
  });
  for (const part of parts) { PLACERS.set(part, place); watcher.observe(part); }
  // A hidden page reports no resizes (after-layout.ts): placed at once there.
  if (pageHidden()) place();
  return () => { for (const part of parts) { if (PLACERS.get(part) === place) PLACERS.delete(part); watcher?.unobserve(part); } };
}

export function placeDesign(layout: DesignLayout, design: { width: number; height: number }, room: { width: number; height: number }, focus: DesignFocus = "center", kept?: number): DesignPlacement {
  const W = room.width, H = room.height, w = design.width, h = design.height;
  // `kept`: the margin a host keeps round the design in place of the layout's (a boxed frame keeps its mat).
  const margin = layout === "color" ? 0 : kept ?? marginOf(layout, W, H);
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
  /** Where a frame's name sits: inside along its bottom (a frame's default), below it (a card's, a file grid's, and
   *  a frame's with an `overlay`, which holds the bottom), or stack: inside under its room, the name, the fact and the actions each on a line (a file explorer's small frame). */
  caption?: VariantProps<typeof MANIFESTS.designCard>["caption"];
  /** A frame's paint: well (the default, a flat well), surface (the raised surface with the faint edge) or plain (no
   *  paint and no edge at rest; when interactive, its edge shows on hover). */
  ground?: VariantProps<typeof MANIFESTS.designCard>["ground"];
  /** A frame's aspect (or `--area-design-card-ratio`) is its room's, the place between its rows, and the frame hugs the
   *  room and its rows: a 1:1, 16:9 or content-shaped picture under the controls with the name under it. */
  room?: boolean;
  /** A frame's controls and overlay show on hover and keyboard focus only, over the design (which then takes the whole
   *  frame). */
  reveal?: boolean;
  /** A frame's bottom row inside it, over the design: a picture's facts and a control or two. */
  overlay?: ReactNode;
  /** A dark fade under the words along a frame's bottom, so they read over a picture. Drawn where the design can run under
   *  them: with `reveal`, a color, or a design the frame crops; elsewhere the words are in the text ink. */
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
  /** The card is a control of its own (it opens or selects): hover lifts it, a press drops it, focus rings it.
   *  A frame's edge steps instead, and a bare card shows the hover and pressed plates. */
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
  { name, detail, actions, fill, look = "card", size = "md", controls, controlsEnd, caption: captionAt, ground: paint = "well", room: roomed, reveal, overlay, scrim, kind, layout: layoutAlias, aspect, focus = "center", color, designWidth, designHeight, selected, interactive, bare, groundProps, designProps, captionProps, onPlace, children, className, style, ...rest }, ref,
) {
  const layout: DesignKind = kind ?? layoutAlias ?? "part";
  const ground = useRef<HTMLDivElement>(null);
  const design = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const tail = useRef<HTMLDivElement>(null);
  const roomRef = useRef<HTMLDivElement>(null);
  const at = captionAt ?? (look === "frame" && !overlay ? "inside" : "below");
  const inside = look === "frame" && (at === "inside" || at === "stack");
  const room = look === "frame" && Boolean(roomed);
  // Boxed (owner's container references, 2026-12-05): a frame whose design lives in a room of its own, which clips it at
  // the room's corner. head: the name, its fact and its status along the top with the controls at its end, the room
  // under them; stack: the room first, the controls over its top end, the name, fact and status each on a line under it.
  const boxed = look === "frame" && (at === "head" || at === "stack");
  const [placed, setPlaced] = useState<(DesignPlacement & { width: number; height: number; rtl: boolean; under?: boolean }) | null>(null);
  // A design that stretches to its container (a skeleton line, a full-width field) has no width of its own: it is laid
  // out at Area's contained field width instead, as a form would hold it.
  const [fluid, setFluid] = useState(false);
  const report = useRef(onPlace);
  report.current = onPlace;
  const place = useCallback(() => {
    const g = ground.current, d = design.current;
    if (!g || !g.getClientRects().length) return; // not displayed: it has no sizes to read, and is placed once shown
    const width = d ? d.offsetWidth : 0, height = d ? d.offsetHeight : 0;
    if (d && !width && designWidth === undefined && layout !== "color" && !fluid && !fill) { setFluid(true); return; }
    const rule: DesignKind = bare && (layout === "part" || layout === "phone") ? "screen" : layout;
    // A boxed frame places the design in its room, from the room's own top start (the design is the room's child).
    if (boxed) {
      const r = roomRef.current;
      if (!r) return;
      if (fill) { const filled = { margin: 0, scale: 1, x: 0, y: 0, cropped: false, width, height, rtl: false, bottom: 0 }; setPlaced(was => was && was.width === width && was.height === height ? was : filled); return; }
      // The frame's mat round the design (8 in a head frame, 4 in the small one), as the references keep it.
      const mat = parseFloat(getComputedStyle(g).paddingInlineStart) || 0;
      const inRoom = placeDesign(rule, { width, height }, { width: r.clientWidth, height: r.clientHeight }, focus, mat);
      const next = { ...inRoom, width, height, rtl: getComputedStyle(r).direction === "rtl" };
      setPlaced(was => was && was.scale === next.scale && was.x === next.x && was.y === next.y && was.width === next.width && was.height === next.height && was.rtl === next.rtl ? was : next);
      return;
    }
    // A frame places the design between its two rows: the room above the bottom row and below the top row (the rows'
    // own heights and insets, read where they are; a row with nothing in it takes no room).
    // Rows that show only on hover lie over the design; a name inside always keeps its room, unless the design fills the
    // frame edge to edge under it (a picture, with its scrim).
    // A frame with a room (room): the room is a box of its own between the rows, laid out by CSS at its aspect; the design
    // is placed in it.
    const r = room ? roomRef.current : null;
    if (r) {
      const top = r.offsetTop, bottom = g.clientHeight - r.offsetTop - r.offsetHeight, left = r.offsetLeft;
      if (fill) { const filled = { margin: 0, scale: 1, x: 0, y: top, cropped: false, width, height, rtl: false, bottom }; setPlaced(was => was && was.y === filled.y && (was as typeof filled).bottom === bottom ? was : filled); return; }
      const inRoom = placeDesign(rule, { width, height }, { width: r.offsetWidth, height: r.offsetHeight }, focus);
      const rtl = getComputedStyle(g).direction === "rtl";
      const next = { ...inRoom, x: inRoom.x + (rtl ? g.clientWidth - left - r.offsetWidth : left), y: inRoom.y + top, width, height, rtl };
      setPlaced(was => was && was.scale === next.scale && was.x === next.x && was.y === next.y && was.width === next.width && was.height === next.height && was.rtl === next.rtl ? was : next);
      return;
    }
    const rows = look === "frame" && !reveal;
    let top = rows && head.current ? head.current.offsetTop + head.current.offsetHeight : 0;
    let bottom = Math.max(inside && foot.current ? g.clientHeight - foot.current.offsetTop : 0, rows && tail.current ? g.clientHeight - tail.current.offsetTop : 0);
    // A filled design between a frame's rows keeps the mat from each (owner's references, 2026-12-04): the rows' own inset
    // from the edge, read where it is.
    if (fill && look === "frame" && !reveal) {
      const mat = parseFloat(head.current ? getComputedStyle(head.current).insetBlockStart : getComputedStyle(foot.current ?? g).insetBlockEnd) || 0;
      if (top) top += mat;
      if (bottom) bottom += mat;
    }
    if (fill && reveal) { top = 0; bottom = 0; }
    const space = { width: g.clientWidth, height: Math.max(0, g.clientHeight - top - bottom) };
    // A design that fills its room is not placed: it takes the room between the rows (CSS reads the rows' edges).
    if (fill) { const filled = { margin: 0, scale: 1, x: 0, y: top, cropped: false, width, height, rtl: false, bottom }; setPlaced(was => was && was.y === filled.y && (was as typeof filled).bottom === bottom ? was : filled); return; }
    // A host's own margin (`--area-design-card-margin`, a public hook): a frame that already keeps a mat round the card
    // (the Library's boxed frames, 2026-12-05) sets it so the design is not inset twice.
    const hostMargin = parseFloat(getComputedStyle(g).getPropertyValue("--area-design-card-margin"));
    const placed0 = placeDesign(rule, { width, height }, space, focus, Number.isFinite(hostMargin) ? hostMargin : undefined);
    // Whether the design reaches under a revealed overlay's words, which then take the scrim (C5C-13). The words stand on the
    // overlay's foot; its top is not read, since the scrim itself raises it.
    const words = scrim && reveal ? tail.current : null, edges = words && getComputedStyle(words);
    const wordsTop = words && edges ? g.clientHeight - words.offsetHeight + parseFloat(edges.paddingBlockStart) : Infinity;
    const under = layout !== "color" && placed0.y + height * placed0.scale > wordsTop;
    const next = { ...placed0, y: placed0.y + top, width, height, rtl: getComputedStyle(g).direction === "rtl", under };
    setPlaced(was => was && was.scale === next.scale && was.x === next.x && was.y === next.y && was.width === next.width && was.height === next.height && was.rtl === next.rtl && was.under === under ? was : next);
  }, [layout, focus, designWidth, fluid, bare, look, fill, reveal, scrim, inside, room, boxed]);
  // Placed from one ResizeObserver shared by every card (watchPlace): it reports after the browser's own layout, so the
  // reads cost nothing, and every card that moved is placed in one commit before the frame paints. A read in a layout
  // effect forced a style and layout pass for each card as it mounted (performance pass, 2026-12-04).
  useLayoutEffect(() => {
    const parts = [ground.current, design.current, head.current, foot.current, roomRef.current].filter((part): part is HTMLDivElement => Boolean(part));
    return watchPlace(parts, place);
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
  const filled = fill && placed && !boxed ? { insetBlockStart: placed.y, insetBlockEnd: (placed as unknown as { bottom: number }).bottom } : undefined;
  const transform = fill ? undefined : placed ? `translate(${placed.rtl ? -placed.x : placed.x}px, ${placed.y}px) scale(${placed.scale})` : undefined;
  const drawn = layout === "color" ? null : (
    <div ref={design} className={join(designCardVariants.element("design"), designClass)}
      style={{ ...designStyle, ...filled, inlineSize: fill ? undefined : designWidth ?? (fluid ? FLUID : undefined), blockSize: fill ? undefined : designHeight, transform }} {...designRest}>{children}</div>
  );
  if (boxed) {
    // The name, its fact and its status: one line along the head, or a line each under the room.
    const words = name != null || shown != null || actions ? (
      <div ref={foot} className={join(designCardVariants.element(at === "head" ? "title" : "caption"), captionClass)} {...captionRest}>
        <span className={designCardVariants.element("name")}>{name}</span>
        {shown != null && shown !== "" ? <span className={designCardVariants.element("detail")}>{shown}</span> : null}
        {actions ? <div className={designCardVariants.element("actions")}>{actions}</div> : null}
      </div>
    ) : null;
    const tools = controls || controlsEnd ? <div className={designCardVariants.element("tools")}>{controls}{controlsEnd}</div> : null;
    return (
      <div ref={ref} className={designCardVariants({ kind: layout, aspect: shape, look, size, caption: at, ground: paint, interactive, bare, fill, reveal, scrim, room }, className)} data-selected={selected ? "" : undefined}
        data-placed={placed ? "" : undefined} data-cropped={placed?.cropped ? "" : undefined}
        style={color !== undefined ? { ...style, "--_design-color": color } as CSSProperties : style} {...rest}>
        <div ref={ground} className={join(designCardVariants.element("ground"), groundClass)} style={groundStyle}
          data-area-ground={paint === "surface" ? "raised" : paint === "well" ? "well" : undefined} {...groundRest}>
          {at === "head" ? <div ref={head} className={designCardVariants.element("header")}>{words}{tools}</div> : null}
          <div ref={roomRef} className={designCardVariants.element("room")} data-area-ground="well">
            {drawn}
            {at === "stack" ? tools : null}
          </div>
          {at === "stack" ? words : null}
        </div>
      </div>
    );
  }
  return (
    <div ref={ref} className={designCardVariants({ kind: layout, aspect: shape, look, size, caption: at, ground: paint, interactive, bare, fill, reveal, scrim, room }, className)} data-selected={selected ? "" : undefined}
      data-placed={placed ? "" : undefined} data-cropped={placed?.cropped ? "" : undefined} data-under={placed?.under ? "" : undefined}
      style={color !== undefined ? { ...style, "--_design-color": color } as CSSProperties : style} {...rest}>
      <div ref={ground} className={join(designCardVariants.element("ground"), groundClass)} style={groundStyle}
        data-area-ground={look !== "frame" ? undefined : paint === "surface" ? "raised" : paint === "well" ? "well" : undefined} {...groundRest}>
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
        {room ? <div ref={roomRef} className={designCardVariants.element("room")} aria-hidden="true" /> : null}
        {look === "frame" && overlay ? <div ref={tail} className={designCardVariants.element("overlay")}>{overlay}</div> : null}
        {inside ? caption : null}
      </div>
      {inside ? null : caption}
    </div>
  );
});
