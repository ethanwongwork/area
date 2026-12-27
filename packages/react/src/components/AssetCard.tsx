// AssetCard and AssetGrid: one asset in a square card: a head with its name and controls, then a frame holding the asset
// 4 in from the card's edge (owner, round 55: the Image, Group and Component container designs). The frame's content
// sets the kind: any element centred on the surface (a component, a type sample, an icon, a setting's preview), an image
// covering the frame, a colour painting it, or a group's first four assets as a 2 x 2 mosaic. The grid is a ListBox grid
// of cards (one Tab stop, arrows in two dimensions, typeahead) that also opens the focused card on Enter or a double
// click, as FileGrid; as a waterfall its cards hug their assets in columns, each dropped into the shortest. Spec:
// docs/specs/asset-card.md.
import { createContext, forwardRef, useContext, useMemo, useRef, isValidElement } from "react";
import { useMergedRefs } from "./merge-refs.ts";
import { FallbackImage, ImageGlyph } from "./fallback-image.tsx";
import { useLayoutEffect } from "./layout-effect.ts";
import type { CSSProperties, HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { assetCardVariants, assetGridVariants } from "../variants.ts";
import { inertProp } from "./react-versions.ts";
import type { MANIFESTS, VariantProps } from "../variants.ts";
import { ListBox, ListBoxItem, type ListBoxProps, type ListBoxItemProps } from "./ListBox.tsx";

/** Attributes for a part: HTML attributes and `data-*` hooks (a host's own class, a scope, a ground). */
type PartProps = HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, string | undefined>;

export interface AssetCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  /** The asset's name, in the head: one line, then an ellipsis. Leave it out, with no `actions`, for no head: the frame
   *  alone (containerless: an inspector's preview of the selection, filling its column; name it with `aria-label` and
   *  `role="img"` when what it shows has no name of its own). */
  name?: ReactNode;
  /**
   * @deprecated Ignored: the head's end holds controls only. Put a detail in the asset itself, or behind a control
   * such as a Copy button.
   */
  meta?: ReactNode;
  /** Controls at the head's end: a Copy button for what can be used (a component, a colour, a type style, an icon), a
   *  More button for what is managed (an image, a group). Small ghost icon-only Buttons; keep them few. */
  actions?: ReactNode;
  /** The asset: an image URL (it covers the frame, cropped) or any element, centred on the frame's surface. */
  media?: ReactNode | string;
  /** The image's text alternative. Empty by default: the name says what it is. */
  mediaAlt?: string;
  /** A colour as the asset (any CSS colour): it paints the frame, outlined by the swatch ring. Set, it replaces `media`. */
  color?: string;
  /**
   * A group: its assets, as image URLs or elements. The first four fill a 2 x 2 mosaic, each cropped to its cell; an
   * element is a thumbnail of itself, laid out at about its own card's frame and scaled to the cell, inert. Fewer than
   * four leave cells empty. Set, it replaces `media` and `color`.
   */
  group?: Array<ReactNode | string>;
  /** A group's layout. grid (the default): the first four 2 × 2. collage: the first three apart, one large at the start
   *  and two stacked beside it, each its own rounded picture (with `container="containerless"`, nothing round them).
   *  strip: a row of up to eight at their own ratios, the
   *  frame's height, running on past the card's end. Both as far apart as from the card's edge. */
  mosaic?: VariantProps<typeof MANIFESTS.assetCard>["mosaic"];
  /** Selected: the card's edge in the selection colour. In an AssetGrid the grid sets it. */
  selected?: boolean;
  /**
   * The card is a control of its own (a button, a selectable item) outside an AssetGrid: hover lifts it, a press drops
   * it, keyboard focus rings it, and `aria-pressed` or `aria-selected` shows as the selected edge.
   */
  interactive?: boolean;
  /**
   * framed (the default): the card. basic: one surface, the head and the asset on the card's fill, no frame of its own.
   * containerless: no card at rest (no fill, edge or shadow), the head and the asset on the page's own ground, in the
   * same places. A component's frame shows its edge on hover and selection; an image or a group is its own surface and
   * the states paint it.
   */
  container?: VariantProps<typeof MANIFESTS.assetCard>["container"];
  /** above (the default): the head, its name and controls, over the frame. below: under it. outside: the card is the frame
   *  alone, the asset `--area-asset-card-inset` in all round (8 by default), and the head sits under the card, 4 below it. */
  caption?: VariantProps<typeof MANIFESTS.assetCard>["caption"];
  /** recessed (the default): the card in bg-subtle. raised: the surface, white in light. checker: the card recessed and
   *  the frame on a transparency checker, a colour painted over it so its alpha shows. */
  fill?: VariantProps<typeof MANIFESTS.assetCard>["fill"];
  /** No edge at rest; hover and selection still draw theirs. */
  borderless?: boolean;
  /** square (the default): the frame is 1:1, or an image's own ratio, and the card adds its head. landscape: the same at
   * 5:4. wide: 2:1, for a colour or a banner. screen: 16:9, a product screen's 1920 × 1080. hug: a component's frame takes
   * its own height. */
  aspect?: VariantProps<typeof MANIFESTS.assetCard>["aspect"];
  /**
   * How an image fills its frame. `natural` (default): the frame takes the image's own ratio. `cover`: the frame
   * takes `aspect` and the image is cropped to it. `contain`: the frame takes `aspect` and the whole image sits
   * centered in it (give `mediaRatio`), so every card in a grid keeps one footprint.
   */
  fit?: VariantProps<typeof MANIFESTS.assetCard>["fit"];
  /** An image's width over its height, so it holds its shape before it loads (a waterfall's cards, a contained image). */
  mediaRatio?: number;
  /**
   * A status or label laid on the asset, at the frame's top start, on a raised plate (the surface, a pill, the control
   * shadow: the overlay name's plate, mirrored) and shown at rest. Pass a plain Badge (`variant="plain"`), or its mark
   * alone (`iconOnly`, with an aria-label) for the compact form. For designs, covers and images, where the picture under
   * it can be any colour.
   */
  badge?: ReactNode;
  /** The frame's content as the host lays it out, in place of `media` (an app's specimen stage). */
  children?: ReactNode;
  /** Attributes for the frame: a host's own class, scope or ground. */
  frameProps?: PartProps;
  /** Attributes for the head: a host's scale (the app's type and density) or class. */
  headProps?: PartProps;
  /** @deprecated Use `headProps`. */
  captionProps?: PartProps;
}

/** An image, or, when it can't load, the image icon in its place at its shape (C5C-20). */
const image = (source: string, alt: string, ratio?: number) => (
  <FallbackImage src={source} alt={alt} loading="lazy" decoding="async" draggable={false} style={ratio ? { aspectRatio: ratio } : undefined}
    fallback={<span className={assetCardVariants.element("missing")} role={alt ? "img" : undefined} aria-label={alt || undefined} style={ratio ? { aspectRatio: ratio } : undefined}><ImageGlyph /></span>} />
);
/** A strip shows at most this many; the rest run past the card's end anyway. */
const STRIP = 8;
const join = (...names: Array<string | undefined>) => names.filter(Boolean).join(" ");

export const AssetCard = /* @__PURE__ */ forwardRef<HTMLDivElement, AssetCardProps>(function AssetCard(
  { name, meta: _meta, actions, badge, media, mediaAlt = "", color, group, mosaic = "grid", selected, interactive, caption = "above", fill = "recessed", borderless, container = "framed", aspect = "square",
    fit = "natural", mediaRatio, children, frameProps, headProps, captionProps, className, style, ...rest }, ref,
) {
  const layout = group ? "group" : color !== undefined && children === undefined ? "color" : typeof media === "string" && children === undefined ? "image" : "asset";
  const cells = group ? (mosaic === "strip" ? group.slice(0, STRIP) : (mosaic === "collage" ? [0, 1, 2] : [0, 1, 2, 3]).map(index => group[index])) : [];
  const ratio = layout === "image" && fit === "contain" && mediaRatio ? { "--_media-ratio": mediaRatio } : undefined;
  const { className: frameClass, ...frameRest } = frameProps ?? {};
  const { className: headClass, ...headRest } = headProps ?? captionProps ?? {};
  return (
    <div ref={ref} className={assetCardVariants({ kind: layout, container, caption, fill, aspect, fit, mosaic, interactive, borderless }, className)} data-selected={selected ? "" : undefined}
      style={layout === "color" ? { ...style, "--_asset-color": color } as CSSProperties : ratio ? { ...style, ...ratio } as CSSProperties : style} {...rest}>
      {name != null || actions ? (
        <div className={join(assetCardVariants.element("head"), headClass)} {...headRest}>
          {name != null ? <span className={assetCardVariants.element("name")}>{name}</span> : null}
          {actions ? <div className={assetCardVariants.element("actions")}>{actions}</div> : null}
        </div>
      ) : null}
      {/* A frame paints the page tone, so a component inside steps its fills from the page and a raised one lifts from it
          (layers.css); a basic card's frame paints nothing, so it declares the card's own ground (the tile tone, or raised);
          a containerless one, none, the page's ground under it. */}
      <div className={join(assetCardVariants.element("frame"), frameClass)} data-area-ground={container === "containerless" ? undefined : container === "basic" ? (fill === "raised" ? "raised" : "tile") : "page"} {...frameRest}>
        {layout === "group" ? (
          <div className={assetCardVariants.element("mosaic")} aria-hidden="true">
            {cells.map((cell, index) => (
              <span key={index} className={assetCardVariants.element("cell")}>
                {typeof cell === "string" ? image(cell, "") : cell != null ? <span className={assetCardVariants.element("thumb")} {...inertProp()}>{cell}</span> : null}
              </span>
            ))}
          </div>
        ) : children !== undefined ? children : layout === "color" ? null : (
          <div className={assetCardVariants.element("media")} aria-hidden={typeof media === "string" && mediaAlt ? undefined : "true"}>
            {typeof media === "string" ? image(media, mediaAlt, mediaRatio) : media}
          </div>
        )}
        {badge ? <div className={assetCardVariants.element("badge")} data-mark={isValidElement(badge) && (badge.props as { iconOnly?: boolean }).iconOnly ? "" : undefined}>{badge}</div> : null}
      </div>
    </div>
  );
});

interface AssetGridContext { open?: (value: string) => void; layout?: "grid" | "waterfall"; container?: AssetCardProps["container"] }
const GridContext = /* @__PURE__ */ createContext<AssetGridContext>({});

export interface AssetGridProps extends Omit<ListBoxProps, "layout"> {
  /** Opens a card: Enter on the focused card, or a double click. */
  onOpen?: (value: string) => void;
  /**
   * grid (the default): square cards in rows. waterfall: cards hug their assets in columns of the grid's least width,
   * each dropped into the shortest column in reading order.
   */
  layout?: VariantProps<typeof MANIFESTS.assetGrid>["layout"];
  /** Every card's container: framed (the default) or containerless. A card's own `container` wins. */
  container?: AssetCardProps["container"];
}

/**
 * Places a waterfall's cards: as many columns of the least width (--area-asset-card-size) as fit, each card into the
 * shortest column in order, again whenever the grid's width or a card's height changes. Positions are logical, so a
 * right-to-left grid fills from the right.
 */
function useWaterfall(box: { current: HTMLDivElement | null }, on: boolean) {
  useLayoutEffect(() => {
    const grid = box.current;
    if (!grid || !on) return;
    const cards = () => [...grid.children].filter((node): node is HTMLElement => node instanceof HTMLElement && node.getAttribute("role") === "option");
    let frame = 0;
    const place = () => {
      frame = 0;
      const style = getComputedStyle(grid);
      const least = parseFloat(style.getPropertyValue("--area-asset-card-size")) || 224;
      const columnGap = parseFloat(style.columnGap) || 0;
      const rowGap = parseFloat(style.rowGap) || 0;
      const start = parseFloat(style.paddingInlineStart) || 0;
      const top = parseFloat(style.paddingBlockStart) || 0;
      const width = grid.clientWidth - start - (parseFloat(style.paddingInlineEnd) || 0);
      const count = Math.max(1, Math.floor((width + columnGap) / (least + columnGap)));
      const column = (width - columnGap * (count - 1)) / count;
      const items = cards();
      grid.dataset.placed = "";
      for (const item of items) item.style.inlineSize = `${column}px`;
      // Measured heights are drawn sizes: a grid inside a scaled stage (a gallery tile's fit) divides the scale out.
      const scale = grid.offsetWidth ? grid.getBoundingClientRect().width / grid.offsetWidth || 1 : 1;
      const heights = items.map(item => item.getBoundingClientRect().height / scale);
      const ends = new Array<number>(count).fill(0);
      items.forEach((item, index) => {
        const shortest = ends.indexOf(Math.min(...ends));
        item.style.insetInlineStart = `${start + shortest * (column + columnGap)}px`;
        item.style.insetBlockStart = `${top + ends[shortest]!}px`;
        ends[shortest] = ends[shortest]! + heights[index]! + rowGap;
      });
      grid.style.blockSize = `${Math.max(0, Math.max(...ends) - rowGap) + top + (parseFloat(style.paddingBlockEnd) || 0)}px`;
    };
    const later = () => { if (!frame) frame = requestAnimationFrame(place); };
    const sizes = new ResizeObserver(later);
    const watch = () => { sizes.disconnect(); sizes.observe(grid); cards().forEach(item => sizes.observe(item)); };
    const added = new MutationObserver(() => { watch(); later(); });
    place();
    watch();
    added.observe(grid, { childList: true });
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      added.disconnect();
      delete grid.dataset.placed;
      grid.style.blockSize = "";
      for (const item of cards()) { item.style.inlineSize = ""; item.style.insetInlineStart = ""; item.style.insetBlockStart = ""; }
    };
  }, [box, on]);
}

export const AssetGrid = /* @__PURE__ */ forwardRef<HTMLDivElement, AssetGridProps>(function AssetGrid(
  { onOpen, layout = "grid", container, onKeyDown, className, children, ...rest }, ref,
) {
  const box = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRefs(box, ref);
  useWaterfall(box, layout === "waterfall");
  const context = useMemo(() => ({ open: onOpen, layout, container }), [onOpen, layout, container]);
  const keyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !onOpen || event.key !== "Enter") return;
    const option = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (!option?.dataset.value || option.getAttribute("aria-disabled") === "true") return;
    event.preventDefault();
    onOpen(option.dataset.value);
  };
  return (
    <GridContext.Provider value={context}>
      <ListBox ref={mergedRef}
        layout="grid" className={assetGridVariants({ layout }, className)} onKeyDown={keyDown} {...rest}>
        {children}
      </ListBox>
    </GridContext.Provider>
  );
});

export interface AssetGridItemProps extends Omit<ListBoxItemProps, "children" | "textValue" | "color">, Pick<AssetCardProps, "name" | "meta" | "actions" | "media" | "mediaAlt" | "mediaRatio" | "fit" | "color" | "group" | "mosaic" | "caption" | "fill" | "borderless" | "container" | "aspect" | "children" | "frameProps" | "headProps" | "captionProps"> {
  /** The text typeahead matches; the name when it is a string. */
  textValue?: string;
}

/** One card in an AssetGrid: an option whose content is an AssetCard. A waterfall's cards hug; the grid's container is
    every card's unless a card sets its own. */
export const AssetGridItem = /* @__PURE__ */ forwardRef<HTMLDivElement, AssetGridItemProps>(function AssetGridItem(
  { name, meta, actions, media, mediaAlt, mediaRatio, fit, color, group, mosaic, caption, fill, borderless, container, aspect, children, frameProps, headProps, captionProps, textValue, value, className, onDoubleClick, ...rest }, ref,
) {
  const grid = useContext(GridContext);
  return (
    <ListBoxItem
      ref={ref}
      value={value}
      textValue={textValue ?? (typeof name === "string" ? name : undefined)}
      className={[assetGridVariants.element("item"), className].filter(Boolean).join(" ")}
      onDoubleClick={event => { onDoubleClick?.(event); if (!event.defaultPrevented && !rest.disabled) grid.open?.(value); }}
      {...rest}
    >
      <AssetCard name={name} meta={meta} actions={actions} media={media} mediaAlt={mediaAlt} mediaRatio={mediaRatio} fit={fit} color={color} group={group} mosaic={mosaic} caption={caption} fill={fill} borderless={borderless}
        container={container ?? grid.container} aspect={aspect ?? (grid.layout === "waterfall" ? "hug" : "square")}
        frameProps={frameProps} headProps={headProps ?? captionProps}>{children}</AssetCard>
    </ListBoxItem>
  );
});
