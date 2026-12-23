/**
 * The open folder's view (owner, 2026-12-01: "reorganizing the different viewing modes and frame visuals"; 2026-12-04,
 * the container references: "just show 1 style container at once … 1 large grid"):
 *
 *   Grid       every thing, folders and marks too, in one frame (Design card, look="frame"): square, or a 1:1 or 16:9
 *              picture under the controls
 *   Waterfall  each frame at its content's shape, in balanced columns
 *   Explorer   the small container (about 120 wide), every thing at one size, as a file manager
 *   List       a table
 *
 * One container for the whole view (the View menu's Container): no groups, no separate rows. Every frame has the same
 * rows: the controls at the top (a kind's dropdowns at the start, Copy and More at the end, a folder's too), the title
 * along the foot in a row of the controls' height. A folder holds a collage of three of its things.
 *
 * One click opens; ⌘-click or a middle click opens a new tab; Enter opens. A thing's actions are in its More and the
 * gallery's context menu (right-click, or the keyboard's menu key).
 *
 * Performance: every card's box is sized from its shape and the column count (CSS, `.lib-card`), so a card's size is
 * known before it mounts and nothing shifts as cards draw; a card near the view mounts its drawing (InView); hover is CSS
 * only; the gallery renders once per view, size or column-count change.
 */
import { Fragment, memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { Badge, Button, Code, ContextMenu, DesignCard, EmptyState, FileImage, Folder, Menu, MenuItem, SectionHeading, Table, TableCell, TableHeaderCell } from "@area/react";
import { ChevronDownIcon, DocumentIcon, FolderIcon } from "@area/icons";
import { CARD_CAPTION, CARD_SCOPE, FEED_TABLE, FeedCount } from "../tile.tsx";
import { feedScale } from "../app-scale.ts";
import { drawItem, ElementFigure, fillOf, setOf, shapeOf, type DrawContext, type SetTile, type ElementItem, type Picture } from "../element-kit.tsx";
import { KIND, SOURCES } from "../element-kinds.ts";
import { FileReader, FileRows } from "../library-parts.tsx";
import { ChangedMark } from "./changed-mark.tsx";
import { FEED, allIn, element, folder, isFolder, isWithin, locationOf, nameOf } from "./catalog.ts";
import { DISCOVER_ROOT } from "./catalog-discover.ts";
import { useDraw } from "./draw.tsx";
import { openElementFrom, takeLeaving } from "./element-view.tsx";
import { morph } from "../morph.ts";
import { InView } from "./in-view.tsx";
import { useAfterPaint } from "./shown.tsx";
import { iconOfId } from "./kind-icons.tsx";
import { linkProps, wantsNewTab } from "./route.ts";
import { filesOf, go, itemOf, shallow, statusOf, useCatalogVersion, useLibrary, type FolderContainer, type FolderControls, type FolderLook, type FolderMode, type FolderShape, type FolderShow, type FolderSize } from "./store.ts";
import { CopyFolderButton, CopyForChatButton, ElementActions, FolderActions, FolderMore, FrameMore, RenameHost } from "./frame-parts.tsx";

/* --- Values ------------------------------------------------------------------------------------------------------- */

/** A column's least width a size: Medium holds the references' 300 square frame (four across a 1280 Canvas), Small and
 *  Large a step either side; Extra small is the 48 tile. */
const COLUMN_MIN: Record<FolderSize, number> = { xs: 48, s: 220, m: 260, l: 360 }; /* pick: the 2026-12-05 references' 300 frame at Medium */
/** Explorer's small containers (owner's reference: 120 wide). */
const EXPLORER_MIN: Record<FolderSize, number> = { xs: 48, s: 104, m: 120, l: 160 }; /* spec: the reference's 120 at Medium */
/** The frames' gap (PRODUCT_UI: cards 12 apart). */
const GAP = 16; /* mirrors library-gallery.css */
/** Flow balances its columns by height; a caption's height relative to a card, for that only (the boxes are CSS). */
const CAPTION = 32;
/** A folder's collage where things take their own shape (Waterfall): one large square and a column of two beside it. */
const COLLAGE = 3 / 2;
/** Grid's room by shape (the square frame's own shape is 1). */
const RATIO: Record<Shape, number> = { auto: 1, frame: 1, square: 1, "five-four": 5 / 4, "three-two": 3 / 2, wide: 16 / 9, cover: 282 / 169 }; /* cover, spec: the thumbnail cover's room, 282 × 169 */
/** A frame's shape: the View menu's, or Automatic's thumbnail cover (owner's container references, 2026-12-05: a 300 × 215
 *  frame for a folder of folders), which the menu does not offer on its own. */
type Shape = FolderShape | "cover";

/** Waterfall gives each thing its own shape. */
const shapedIn = (mode: FolderMode) => mode === "flow";

/** What every card in a view is drawn with. */
interface Look { mode: FolderMode; show: FolderShow; folders: FolderLook; size: FolderSize; container: FolderContainer; shape: Shape; controls: FolderControls }

/* --- Columns ------------------------------------------------------------------------------------------------------ */

interface Measure { cols: number; perRow: number }
/** How many columns the gallery's width holds at a size, and how many small frames a row holds (twice as many: four small
 *  frames take one frame's room): state only when they change. */
/** The gallery's last width, so a folder opened next starts at the right columns and nothing moves once it measures. */
let lastWidth = 0;
const columnsOf = (width: number, size: FolderSize, mode: FolderMode): Measure => {
  const cols = Math.max(1, Math.floor((width + GAP) / ((mode === "explorer" ? EXPLORER_MIN : COLUMN_MIN)[size] + GAP)));
  return { cols, perRow: cols * 2 };
};
/**
 * The gallery's columns from its width. Read by a ResizeObserver only, which reports the width after the browser's own
 * layout: a read of clientWidth in a layout effect forced a style and layout pass in the middle of each folder's commit
 * (performance pass, 2026-12-04, 30 ms a folder at Area's root). The first draw uses the last width seen.
 */
function useMeasure(size: FolderSize, mode: FolderMode) {
  const ref = useRef<HTMLDivElement>(null);
  const [measure, setMeasure] = useState<Measure>(() => lastWidth ? columnsOf(lastWidth, size, mode) : { cols: 4, perRow: 12 });
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (lastWidth) { const next = columnsOf(lastWidth, size, mode); setMeasure(was => was.cols === next.cols ? was : next); }
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry!.contentBoxSize?.[0]?.inlineSize ?? entry!.contentRect.width);
      if (!width) return;
      lastWidth = width;
      const next = columnsOf(width, size, mode);
      setMeasure(was => was.cols === next.cols && was.perRow === next.perRow ? was : next);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [size, mode]);
  return [ref, measure] as const;
}

/* --- Opening ------------------------------------------------------------------------------------------------------ */

/** ⌘-click or a middle click on a card opens it in a new tab, before the card's own click opens it here. */
function newTabFirst(event: MouseEvent<HTMLElement>) {
  if (!wantsNewTab(event)) return;
  const id = (event.currentTarget as HTMLElement).dataset.libItem;
  if (!id) return;
  event.preventDefault();
  event.stopPropagation();
  go(locationOf(id), { newTab: true });
}

/** A card's context menu: the same rows as its More (frame-parts.tsx). */
function CardMenu({ id }: { id: string }) {
  const item = useLibrary(s => itemOf(id, s));
  const context = useDraw();
  if (isFolder(id)) return <FolderActions id={id} />;
  return item ? <ElementActions item={item} context={context} /> : null;
}
function menuOf(target: HTMLElement): ReactNode {
  const id = target.dataset.libItem;
  return id ? <CardMenu id={id} /> : null;
}

/* --- Cards -------------------------------------------------------------------------------------------------------- */

/** A card's box: sized by its shape before anything draws (library-gallery.css `.lib-card`). */
const box = (ratio: number, extra?: CSSProperties) => ({ "--_r": ratio, "--area-design-card-ratio": ratio, ...extra }) as CSSProperties;
const pressKeys = (open: () => void) => (event: KeyboardEvent<HTMLElement>) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } };

/* --- Frames ------------------------------------------------------------------------------------------------------ */

/** A hex as the format a color frame shows it in. */
function colorAs(hex: string, format: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m || format === "hex") return hex.toUpperCase();
  const n = parseInt(m[1]!, 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (format === "rgb") return `rgb(${r} ${g} ${b})`;
  const R = r / 255, G = g / 255, B = b / 255, max = Math.max(R, G, B), min = Math.min(R, G, B), l = (max + min) / 2, d = max - min;
  const sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const hue = !d ? 0 : max === R ? 60 * (((G - B) / d) % 6) : max === G ? 60 * ((B - R) / d + 2) : 60 * ((R - G) / d + 4);
  return `hsl(${Math.round((hue + 360) % 360)} ${Math.round(sat * 100)}% ${Math.round(l * 100)}%)`;
}
const FORMATS = [{ value: "hex", label: "HEX" }, { value: "rgb", label: "RGB" }, { value: "hsl", label: "HSL" }];

/** The variants as a frame offers them: a dropdown, as every frame's controls are (owner's container references,
 *  2026-12-04: "Button ⌄" along the top). */
function VariantPick({ name, names, value, onChange, ghost }: { name: string; names: readonly string[]; value: number; onChange: (index: number) => void; ghost?: boolean }) {
  if (names.length < 2) return null;
  const items = names.map((label, index) => ({ value: String(index), label }));
  return <FramePick label={`${name} variant`} value={String(value)} onChange={next => onChange(Number(next))} items={items} ghost={ghost} />;
}
/** A frame's dropdown (the reference's "Button ⌄"): a small Button naming the choice, opening a Menu of the choices. Ghost
 *  where the controls have a row of their own, soft where they lie over the design (frameGhost). */
function FramePick({ label, value, onChange, items, ghost }: { label: string; value: string; onChange: (value: string) => void; items: ReadonlyArray<{ value: string; label: string }>; ghost?: boolean }) {
  const shown = items.find(entry => entry.value === value)?.label ?? items[0]?.label;
  return (
    <Menu aria-label={label} trigger={<Button size="sm" variant={ghost ? "ghost" : "soft"} tone="neutral" trailingIcon={<ChevronDownIcon />} aria-label={`${label}: ${shown}`}>{shown}</Button>}>
      {items.map(entry => <MenuItem key={entry.value} radio checked={entry.value === value} onClick={() => onChange(entry.value)}>{entry.label}</MenuItem>)}
    </Menu>
  );
}
const THEMES = [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }];
const WEIGHTS = [{ value: "400", label: "Regular" }, { value: "500", label: "Medium" }, { value: "700", label: "Bold" }];

/** How every frame in a view is drawn (the View menu): its container, whether its controls always show, and its shape: a
 *  square frame, the room the rest of it under the head (`room` false), or a room at a ratio the frame hugs. */
export interface FrameView { container: FolderContainer; controls: FolderControls; room: boolean; ratio: number }

/** A design in a gallery is a picture (audit A4, 2026-12-05): its own buttons and fields take no pointer or focus, so a
 *  click anywhere on a frame opens it; it is live on the canvas, where using it is the point. */
const PICTURE = { inert: true } as const;

/** Stops a control's click from opening the frame under it. */
const inControl = (target: EventTarget) => Boolean((target as Element).closest("button, a, input, [role=combobox], [role=radio], [role=listbox], [role=option], [role=menu], [role=menuitem], [role=dialog], .lib-more"));

/** The small container's controls over a picture or a colour: the frame's own plate (spec #f8f8f8), not the darker one
 *  they take over the room's grey (owner's container references, 2026-12-05). */
const OVER_MEDIA = "light-dark(#f8f8f8, var(--area-bg-component))"; /* spec */

/** Its status (owner's container references, 2026-12-05: a badge after the name and its fact): In system or In
 *  progress. Someone else's work (Discover's) has none. */
function statusOfId(id: string): ReactNode {
  if (isWithin(id, DISCOVER_ROOT)) return null;
  const system = statusOf(id) === "system";
  // A dot on its plate, named by its word (owner, 2026-12-18: "the live badge can just be a dot in a backplate").
  const word = system ? "Live" : "WIP";
  return <Badge variant="soft" size="sm" dot tone={system ? "success" : "info"} role="img" aria-label={word} title={word} />;
}

/** What a frame's room holds, and how. */
interface Room {
  body: ReactNode;
  /** The design fills the room (a picture, a set, a page), never placed. */
  fill: boolean;
  kind: "part" | "icon" | "color";
  color?: string;
  focus: "center" | "top" | "start" | "whole";
  /** A picture or a colour under the small container's controls. */
  media: boolean;
  /** The room's own grey gives way to tiles of its own (a set, a collage). */
  tiled: boolean;
  /** A flat colour's value, in the format picked. */
  value?: string;
}

/**
 * What every kind puts in a frame's room (owner's container references, 2026-12-05). The big frame and the small one hold
 * the same; the small one shrinks what it places rather than cropping it, and shows a page as a document's icon.
 *
 *   a set         its members in tiles, 3 × 3 (2 × 2 in the small room); a set of colours a collage of them
 *   a colour      paints the room
 *   a picture     covers the room
 *   pictures      a collage: one large over two columns, one tall beside it, three under (one large over two, small)
 *   a page        its own words from the room's top start, 8 in, in the mono face
 *   a part        placed at its true size in the room's middle, 8 round it (4 in the small room)
 *   a mark        at a whole multiple of its size
 *   a screen      whole, 8 round it
 */
function roomOf(drawn: ElementItem, picture: Picture, context: DrawContext, small: boolean, format: string): Room {
  const kind = KIND.get(drawn.kind);
  const base = { fill: true, kind: "part" as const, focus: "whole" as const, media: false, tiled: false };
  const tiles = setOf(drawn);
  if (tiles) {
    if (tiles.every(tile => tile.paint)) return { ...base, body: <Collage cells={tiles.map(tile => <span key={tile.key} className="lib-collage__paint" title={tile.label} style={{ background: tile.paint }} />)} />, media: true, tiled: true };
    return { ...base, body: <SetTiles tiles={tiles} />, tiled: true };
  }
  if (picture.type === "paint") {
    if (picture.image) return { ...base, body: <span className="lib-framed__swatch" style={{ background: picture.image }} />, media: true };
    return { ...base, body: null, fill: false, kind: "color", color: picture.color, media: true, value: colorAs(picture.color, format) };
  }
  if (picture.type === "image") {
    return { ...base, media: Boolean(picture.src), body: picture.src ? <img className="lib-framed__image" src={picture.src} alt="" loading="lazy" /> : <span className="lib-framed__art"><ElementFigure item={drawn} context={context} /></span> };
  }
  if (picture.type === "group") {
    const photos = picture.items.filter((entry): entry is string => typeof entry === "string");
    if (photos.length >= 3) return { ...base, body: <Collage cells={photos.map((src, index) => <img key={index} src={src} alt="" loading="lazy" />)} />, media: true, tiled: true };
    return { ...base, tiled: true, body: <SetTiles tiles={picture.items.map((entry, index) => typeof entry === "string" ? { key: String(index), label: "", node: <img className="lib-framed__image" src={entry} alt="" loading="lazy" /> } : { key: String(index), label: "", node: entry })} /> };
  }
  if (picture.type === "part" && kind?.contents === "page") {
    // A document: its words in the big room; in the small one, a document's icon (the references' file mark, 48).
    return { ...base, body: small ? <span className="lib-framed__doc"><DocumentIcon size={48} aria-hidden="true" /></span> : <span className="lib-framed__page">{picture.node}</span> };
  }
  // One fit rule (audit A3, 2026-12-05): true size when it fits, scaled to the room down to half, then cropped from its
  // start. The small room shrinks it whole instead (the references draw the big room's design at its scale).
  // A component stands on a card in the room (the references' Density slider): the surface it is used on, the room's
  // width less 8 each side.
  const node = kind?.group === "components" && drawn.kind === "component" ? <span className="lib-framed__specimen">{picture.node}</span> : picture.node;
  if (picture.type === "part") return small ? { ...base, body: <MiniRoom>{node}</MiniRoom> } : { ...base, body: node, fill: false, focus: picture.focus ?? "start" };
  if (picture.type === "cell") return { ...base, body: picture.node, fill: false, kind: "icon" };
  // A screen or a phone: whole in the room, the mat round it.
  const shape = shapeOf(drawn, context);
  return {
    ...base,
    body: (
      <span className="lib-framed__art lib-framed__art--whole"><span className="lib-alone__slot">
        <span className="lib-alone__shape" data-type={shape.type} style={{ "--_shape": shape.ratio, "--area-design-card-ratio": shape.ratio } as CSSProperties}>
          <ElementFigure item={drawn} context={context} />
        </span>
      </span></span>
    ),
  };
}

/**
 * A frame (owner's container references, 2026-12-05; Design card's boxed frame): every element in one container.
 *
 *   big     the head along its top: the name, its fact (muted) and its status, then its dropdowns (a variant, a format, a
 *           stage, a weight), Copy and More at the end; the room under it holds the design (roomOf)
 *   small   the file explorer's container, 120 wide: the square room first, Copy and More over its top end, the name,
 *           the fact and the status each on a line under it
 *
 * Copy puts it on the clipboard for a chat; More has Copy code, Documentation, Move to and Rename. A click anywhere else
 * opens its page.
 */
function Framed({ item, onOpen, view, small = false }: { item: ElementItem; onOpen: () => void; view: FrameView; small?: boolean }) {
  const context = useDraw();
  const base = element(item.id);
  const variants = base?.variants ?? [];
  const [variant, setVariant] = useState(0);
  const [dark, setDark] = useState<boolean | null>(null);
  const [format, setFormat] = useState("hex");
  const [weight, setWeight] = useState<string | null>(null);
  const seed = variants[variant];
  const drawn = useMemo(() => {
    const state = { ...item.state, ...(seed?.state ?? {}), ...(weight ? { weight } : {}) };
    return { ...item, state };
  }, [item, seed, weight]);
  const out = drawItem(drawn, context);
  const picture = out.picture;
  const group = KIND.get(item.kind)?.group;
  const room = roomOf(drawn, picture, context, small, format);
  // The head's dropdowns (the references' "Button ⌄"): what each kind is used for. The small container has none.
  const picks: ReactNode[] = [];
  if (!small) {
    const names = variants.map(entry => entry.name.split(" / ").pop()!);
    // One dropdown a frame (owner, 2026-12-18: "just 1 dropdown for the cards"): its variants, or what its kind is used for.
    if (names.length > 1) picks.push(<VariantPick key="variant" name={item.name} names={names} value={variant} onChange={setVariant} />);
    else if (room.kind === "color") picks.push(<FramePick key="format" label={`${item.name} format`} value={format} onChange={setFormat} items={FORMATS} />);
    else if (group === "components" && picture.type === "part") picks.push(<FramePick key="stage" label={`${item.name} stage`} value={(dark ?? context.theme === "dark") ? "dark" : "light"} onChange={next => setDark(next === "dark")} items={THEMES} />);
    else if (item.kind === "typeface") picks.push(<FramePick key="weight" label={`${item.name} weight`} value={weight ?? "400"} onChange={setWeight} items={WEIGHTS} />);
  }
  // The menu's picture: drawn only while the menu is open (FrameMore), at a thumbnail's size.
  const preview = <Thumbnail item={drawn} context={context} />;
  const end = <><CopyForChatButton item={drawn} context={context} /><FrameMore item={drawn} context={context} preview={preview} onOpen={onOpen} /></>;
  const style = {
    "--area-design-card-ratio": small ? 1 : view.ratio,
    ...(room.tiled ? { "--area-design-card-room-paint": "transparent" } : {}),
    ...(small && room.media ? { "--area-design-card-tools-fill": OVER_MEDIA } : {}),
  } as CSSProperties;
  return (
    <DesignCard {...CARD_SCOPE} className={`lib-framed${small ? " lib-framed--small" : ""}`} look="frame" ground={view.container} room={small || view.room}
      caption={small ? "stack" : "head"} reveal={view.controls === "hover"} kind={room.kind} color={room.color} fill={room.fill} focus={room.focus}
      name={item.name} detail={<ChangedMark id={item.id} />} actions={statusOfId(item.id)} designProps={PICTURE}
      interactive role="button" tabIndex={0} aria-label={item.name} style={style}
      data-area-theme={dark === null ? undefined : dark ? "dark" : "light"}
      onClick={event => { if (!inControl(event.target)) onOpen(); }}
      onKeyDown={event => { if (event.target === event.currentTarget) pressKeys(onOpen)(event); }}
      controls={picks.length ? <>{picks}</> : undefined} controlsEnd={end}>
      {room.body}
    </DesignCard>
  );
}

/**
 * A collage (owner's palette and project containers, 2026-12-05): five cells, one over two columns and two rows, one tall
 * beside it, three under them; four, one over the whole width and two rows, three under it; in a small room one over two
 * columns and two rows, two under it. 4 apart, each at the room's
 * inner corner; a cell with nothing to show is the light tile.
 */
function Collage({ cells }: { cells: readonly ReactNode[] }) {
  // Four or fewer (the project reference): the first across the whole width over three; five (the palette): the first over
  // two columns, the second down the third.
  const count = cells.length <= 4 ? 4 : 5;
  return (
    <span className="lib-collage" role="presentation">
      <span className="lib-collage__grid" data-count={count}>
        {Array.from({ length: count }, (_, index) => cells[index] ?? <span key={`empty-${index}`} className="lib-collage__empty" />)}
      </span>
    </span>
  );
}

/** The big frame's room (spec 282 × 254), the room a part is placed in at its true size. */
const BIG_ROOM = { width: 282, height: 254 }; /* spec */
/**
 * A part in the small container's room (owner's container references, 2026-12-05): the big frame's room as it draws it,
 * scaled down whole to the small room's width (about 0.39 at 110), so the small container is the big one in little, never
 * a part re-fitted or cropped.
 */
function MiniRoom({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const fit = () => setScale(box.clientWidth / BIG_ROOM.width);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  return (
    <span ref={ref} className="lib-mini">
      <span className="lib-mini__room" style={{ inlineSize: BIG_ROOM.width, blockSize: BIG_ROOM.height, transform: `translate(-50%, -50%) scale(${scale})` }}>{children}</span>
    </span>
  );
}

/** The most tiles a set shows (its widest grid, 4 × 3). */
const SET_MAX = 12;
/**
 * A set's tiles (owner, 2026-12-04: "responsive grids that adjust the number of cells … and also scale down the items
 * inside to make sure they actually fit. 9 is a good amount"): up to twelve are drawn, and the room's own size picks the
 * grid in CSS (container queries in library-gallery.css), so nothing is measured in script: 2 × 2 in a small room, 3 × 3
 * (the references') from a tile's floor up, 4 × 3 in a wide room with space for it. A mark or a glyph stands in its tile
 * at its own size (an icon 16, a glyph 24; the references), never past it.
 */
function SetTiles({ tiles }: { tiles: readonly SetTile[] }) {
  const paint = tiles.every(tile => tile.paint);
  return (
    <span className="lib-set-box" role="presentation">
      <span className="lib-set" data-set={paint ? "paint" : "mark"}>
        {Array.from({ length: SET_MAX }, (_, index) => tiles[index]).map((tile, index) => tile
          ? <span key={tile.key} className="lib-set__tile" title={tile.label} style={tile.paint ? { background: tile.paint } : undefined}>{tile.node}</span>
          : <span key={`empty-${index}`} className="lib-set__tile" />)}
      </span>
    </span>
  );
}

/** An element at a thumbnail's size, whole: a picture covers it, a mark or a part stands in it (the More menu's header). */
function Thumbnail({ item, context }: { item: ElementItem; context: DrawContext }) {
  const tiles = setOf(item);
  if (tiles) return <span className="lib-thumbnail lib-thumbnail--fill"><SetTiles tiles={tiles} /></span>;
  const picture = drawItem(item, context).picture;
  if (picture.type === "paint") return <span className="lib-thumbnail lib-thumbnail--fill" style={{ background: picture.image ?? picture.color }} />;
  if (picture.type === "image" && picture.src) return <img className="lib-thumbnail lib-thumbnail--fill" src={picture.src} alt="" loading="lazy" />;
  if (picture.type === "cell") return <span className="lib-thumbnail lib-thumbnail--mark">{picture.large ?? picture.node}</span>;
  if (picture.type === "part" && KIND.get(item.kind)?.contents === "page") return <span className="lib-framed__page">{picture.node}</span>;
  const shape = shapeOf(item, context);
  return (
    <span className="lib-thumbnail"><span className="lib-alone__slot">
      <span className="lib-alone__shape" data-type={shape.type} style={{ "--_shape": shape.ratio, "--area-design-card-ratio": shape.ratio } as CSSProperties}>
        <ElementFigure item={item} context={context} />
      </span>
    </span></span>
  );
}

/** A view's frames: Grid's a square frame by default, or a room at a shape's ratio under the head; Waterfall's each at its
 *  content's own shape (the frame hugs it); Explorer's the small container. */
const frameViewOf = (look: Look, ratio: number): FrameView =>
  ({ container: look.container, controls: look.controls, room: look.mode === "flow" || (look.mode === "grid" && look.shape !== "frame"), ratio });

/**
 * The extra small tile (owner's container references, 2026-12-05, "xs grid"): 48 square, the frame's faint edge and a 12
 * corner, the thing alone in it: a colour paints it, a picture covers it, an icon at 16 and a glyph at 24 stand in its
 * middle; anything else shows its kind's icon. Its name is its tooltip and accessible name.
 */
function XsTile({ id, name, item, folderCover, open }: { id: string; name: string; item?: ElementItem; folderCover?: string; open: () => void }) {
  const context = useDraw();
  let body: ReactNode = null;
  let paint: string | undefined;
  if (folderCover) body = <img src={folderCover} alt="" loading="lazy" />;
  else if (!item) body = <FolderIcon aria-hidden="true" />;
  else {
    const picture = drawItem(item, context).picture;
    const tiles = setOf(item);
    if (picture.type === "paint") paint = picture.image ?? picture.color;
    else if (picture.type === "image" && picture.src) body = <img src={picture.src} alt="" loading="lazy" />;
    else if (tiles?.[0]?.paint) paint = tiles[0].paint;
    else if (tiles?.[0]) body = tiles[0].node;
    else if (picture.type === "cell") body = picture.node;
    else body = iconOfId(id);
  }
  return (
    <div className="lib-xs" data-paint={paint ? "" : undefined} style={paint ? { "--_xs-paint": paint } as CSSProperties : undefined}
      role="button" tabIndex={0} aria-label={name} title={name} onClick={open} onKeyDown={pressKeys(open)}>
      {body}
    </div>
  );
}

/**
 * One element (owner, 2026-12-05): a frame in Grid and Waterfall, the small container in Explorer, a 48 tile at Extra
 * small. Its actions are its More and the gallery's context menu (right-click, or the keyboard's menu key).
 */
const Card = memo(function Card({ id, look, place }: { id: string; look: Look; place?: CSSProperties }) {
  const item = useLibrary(s => itemOf(id, s));
  const context = useDraw();
  const open = useMemo(() => () => { openElementFrom(document.querySelector(`[data-lib-item="${CSS.escape(id)}"] .lib-card__hit`)); go(locationOf(id)); }, [id]);
  if (!item) return null;
  if (look.size === "xs") return <div className="lib-card lib-card--xs" data-lib-item={id} onClickCapture={newTabFirst} onAuxClick={newTabFirst}><InView className="lib-card__hit"><XsTile id={id} name={item.name} item={item} open={open} /></InView></div>;
  const small = look.mode === "explorer";
  const ratio = shapedIn(look.mode) ? shapeOf(item, context).ratio : RATIO[look.shape];
  const view = frameViewOf(look, ratio);
  return (
    <div className={`lib-card${look.mode === "flow" ? " lib-card--flow" : ""}${view.room && !small ? " lib-card--room" : ""}`} data-lib-item={id} style={box(small ? 1 : ratio, place)}
      onClickCapture={newTabFirst} onAuxClick={newTabFirst}>
      <InView className="lib-card__hit">
        <Framed item={item} onOpen={open} view={view} small={small} />
      </InView>
    </div>
  );
});

/**
 * One cell of a group card's mosaic (the Asset card's group lays each out in a box twice the cell and shows it at half,
 * live): a color paints it, a picture covers it, a mark stands in it, a figure that fits itself fills it, and anything
 * else is placed whole in it as on the Plain view (Design card, bare), so a screen or a wide part is never cropped to a
 * blank corner of itself.
 */
function MosaicCell({ item, picture, context }: { item: ElementItem; picture: Picture; context: DrawContext }) {
  if (picture.type === "paint") return <span className="el-mosaic-paint" style={{ background: picture.color, backgroundImage: picture.image }} />;
  if (picture.type === "image") return picture.src ? <img className="el-mosaic-image" src={picture.src} alt="" loading="lazy" /> : <span className="el-mosaic-mark"><FileImage size="lg" /></span>;
  if (picture.type === "cell") return <span className="el-mosaic-mark el-mosaic-mark--cell">{picture.large}</span>;
  const fill = fillOf(item, context);
  if (fill) return <span className="el-mosaic-fill">{fill}</span>;
  return <span className="el-mosaic-figure"><ElementFigure item={item} context={context} /></span>;
}

/** How well a picture reads in a quarter of a card: pictures and paint first, then marks and parts, a phone, a window. */
const LEGIBLE: Record<Picture["type"], number> = { image: 0, group: 0, paint: 1, cell: 1, part: 1, phone: 2, screen: 3 };

/**
 * A group card's four cells (one rule for every group: a folder, a set): one of each kind in turn, the kinds whose
 * pictures read best at a quarter's size first (a folder of illustrations and a photo library shows photos before
 * windows), in the folder's order within a kind (spread through it when it is the only kind); a colour's member is its
 * middle step, never its near-white first. A
 * member that is itself a set (an icon set, a photo library) gives its own members, each a cell, so a cell never holds
 * a mosaic of its own: one among other kinds, all four when the folder holds sets alone.
 */
export function mosaicOf(id: string, context: DrawContext, item: (id: string) => ElementItem | undefined): ReactNode[] {
  const byKind = new Map<string, string[]>();
  for (const child of allIn(id)) { const kind = element(child)!.kind; byKind.set(kind, [...(byKind.get(kind) ?? []), child]); }
  const lists = [...byKind.entries()].map(([kind, list]) => kind === "color" ? [...list.slice(Math.floor(list.length / 2)), ...list.slice(0, Math.floor(list.length / 2))] : list)
    .map(list => { const first = item(list[0]!); return { list, rank: first ? LEGIBLE[drawItem(first, context).picture.type] : 9 }; })
    .sort((a, b) => a.rank - b.rank).map(entry => entry.list);
  // A folder of one kind shows its range, not its first four (a typeface library's first four sans are alike): four
  // members spread through it, in its order.
  if (lists.length === 1 && lists[0]!.length > 4) { const list = lists[0]!; lists[0] = [0, 1, 2, 3].map(at => list[Math.floor(at * list.length / 4)]!); }
  const cells: ReactNode[] = [];
  for (let round = 0; cells.length < 4 && lists.some(list => list.length > round); round++) {
    for (const list of lists) {
      if (cells.length >= 4) break;
      const member = list[round] ? item(list[round]!) : undefined;
      if (!member) continue;
      const picture = drawItem(member, context).picture;
      if (picture.type === "group") {
        // A set among other kinds gives one cell (its first member), so it never fills the mosaic alone (Area's card
        // showed four icons for the whole system); a folder of sets alone shows each set's members.
        const room = lists.length > 1 ? cells.length + 1 : 4;
        for (const [index, entry] of picture.items.entries()) {
          if (cells.length >= room) break;
          cells.push(typeof entry === "string" ? <img key={`${member.id}:${index}`} className="el-mosaic-image" src={entry} alt="" loading="lazy" /> : <span key={`${member.id}:${index}`} className="el-mosaic-member">{entry}</span>);
        }
      } else cells.push(<MosaicCell key={member.id} item={member} picture={picture} context={context} />);
    }
  }
  // Fewer than four members: the cells left are filled from the members' own variants (a flow's other states, a part's
  // other sizes), so a small folder shows four things rather than empty cells (final pass, 2026-11-25). Asset card's
  // mosaic is 2 × 2 only; a folder with nothing more to show keeps its empty cells.
  for (const child of allIn(id)) {
    if (cells.length >= 4) break;
    const member = item(child);
    for (const [index, seed] of (element(child)?.variants ?? []).entries()) {
      if (cells.length >= 4 || !member) break;
      if (index === 0 && Object.keys(seed.state ?? {}).every(key => member.state[key] === seed.state[key])) continue; // the member itself
      const variant = { ...member, id: `${member.id}:variant:${index}`, name: seed.name, state: { ...member.state, ...seed.state } };
      cells.push(<MosaicCell key={variant.id} item={variant} picture={drawItem(variant, context).picture} context={context} />);
    }
  }
  return cells;
}

/** A folder's room where things take their own shape (Waterfall): the collage at 3:2. */
const folderRatio = (look: Look) => shapedIn(look.mode) ? COLLAGE : RATIO[look.shape];

/**
 * A folder (owner's project and thumbnail cover containers, 2026-12-05): the same frame as an element's, its name, its
 * count and its status in the head, Copy and More at the end. Its room holds its cover when it has one (covering the room;
 * whole across the small container's room), else a collage of its pictures, a set's tiles, or its first member.
 */
const FolderCard = memo(function FolderCard({ id, look, place }: { id: string; look: Look; place?: CSSProperties }) {
  const version = useCatalogVersion();
  const entry = folder(id)!;
  const context = useDraw();
  // A member's kept change (a color made darker) shows in the collage: it is redrawn when what is kept changes.
  const kept = useLibrary(s => s.kept);
  const coverItem = useLibrary(s => entry.cover ? itemOf(entry.cover.element, s) : undefined);
  const small = look.mode === "explorer";
  const ratio = small ? 1 : folderRatio(look);
  const cover = useMemo(() => coverOf(id, context, child => itemOf(child)), [id, context, version, kept]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = useMemo(() => () => go(locationOf(id)), [id]);
  const total = allIn(id).length;
  const coverPicture = coverItem ? drawItem(coverItem, context).picture : undefined;
  const coverSrc = coverPicture?.type === "image" ? coverPicture.src : undefined;
  if (look.size === "xs") return <div className="lib-card lib-card--xs" data-lib-item={id} onClickCapture={newTabFirst} onAuxClick={newTabFirst}><InView className="lib-card__hit"><XsTile id={id} name={entry.name} folderCover={coverSrc} open={open} /></InView></div>;
  const view = frameViewOf(look, ratio);
  let body: ReactNode;
  let media = false, tiled = false;
  if (coverSrc) {
    // A thumbnail cover: it covers the big room; across the small square room it is whole, at the big room's shape.
    body = small ? <span className="lib-framed__cover"><img src={coverSrc} alt="" loading="lazy" /></span> : <img className="lib-framed__image" src={coverSrc} alt="" loading="lazy" />;
    media = !small;
  } else {
    body = <FolderCover cover={cover} />;
    media = cover?.type === "collage";
    tiled = cover?.type === "collage" || cover?.type === "tiles";
  }
  const collage = <FolderCover cover={cover} />;
  const style = {
    "--area-design-card-ratio": ratio,
    ...(tiled ? { "--area-design-card-room-paint": "transparent" } : {}),
    ...(small && media ? { "--area-design-card-tools-fill": OVER_MEDIA } : {}),
  } as CSSProperties;
  return (
    <div className={`lib-card lib-card--folder${look.mode === "flow" ? " lib-card--flow" : ""}${view.room && !small ? " lib-card--room" : ""}`} data-lib-item={id} style={box(ratio, place)}
      onClickCapture={newTabFirst} onAuxClick={newTabFirst}>
      <InView className="lib-card__hit">
        <DesignCard {...CARD_SCOPE} className={`lib-framed${small ? " lib-framed--small" : ""}`} look="frame" ground={view.container} room={small || view.room}
          caption={small ? "stack" : "head"} reveal={view.controls === "hover"} fill name={entry.name} detail={null} actions={statusOfId(id)}
          controlsEnd={<><CopyFolderButton id={id} /><FolderMore id={id} preview={collage} /></>} style={style}
          interactive role="button" tabIndex={0} aria-label={`${entry.name}, ${count(total)}`} onClick={event => { if (!inControl(event.target)) open(); }} onKeyDown={event => { if (event.target === event.currentTarget) pressKeys(open)(event); }}>
          {body}
        </DesignCard>
      </InView>
    </div>
  );
});
/** A count is the number alone (owner, 2026-12-07: "i dont want it to say 188 elements, just 188"). */
const count = (n: number) => n.toLocaleString("en-US");

/** What a folder's cover shows: its pictures as a collage, else a set's tiles. */
type Cover = { type: "collage"; images: Array<string | ElementItem> } | { type: "tiles"; tiles: SetTile[] } | { type: "member"; item: ElementItem };
/** How many of a folder's members the cover reads to decide (a library of thousands is never drawn whole for it). */
const COVER_SCAN = 48;

/**
 * A folder's cover (owner, 2026-12-04: "the color, type, and icon project cover pages should use these visual layouts …
 * only use the collage layout for images so far"): one rule for every folder.
 *
 * - Pictures (most of what it holds is photos, or imagery: illustrations, renders, photos): a collage, a drawn picture
 *   standing in its cell as its own frame draws it.
 * - A set among what it holds (a palette, an icon set, a typeface's glyphs): that set's tiles, so Color shows its
 *   scales, Type a face's glyphs and Icons the icon set.
 * - Colours or marks alone (a hue's steps, an icon category): its members as a set's tiles.
 * - Anything else (components, patterns, documents, foundations): its first member, drawn as that member's own frame
 *   draws it, so a folder of parts never shrinks a dozen of them to unreadable tiles.
 */
export function coverOf(id: string, context: DrawContext, item: (id: string) => ElementItem | undefined): Cover | undefined {
  const members = allIn(id).slice(0, COVER_SCAN).map(child => item(child)).filter((member): member is ElementItem => Boolean(member));
  if (!members.length) return undefined;
  const pictures = members.map(member => ({ member, picture: drawItem(member, context).picture }));
  const images = pictures.flatMap(({ picture }) => picture.type === "image" && picture.src ? [picture.src]
    : picture.type === "group" ? picture.items.filter((entry): entry is string => typeof entry === "string") : []);
  const photos = pictures.filter(({ picture }) => picture.type === "image" && picture.src).length;
  if (images.length >= 3 && photos * 2 >= pictures.length) return { type: "collage", images: images.slice(0, 5) };
  const imagery = pictures.filter(({ member }) => KIND.get(member.kind)?.group === "imagery");
  if (imagery.length >= 3 && imagery.length * 2 >= pictures.length) {
    return { type: "collage", images: imagery.slice(0, 5).map(({ member, picture }) => picture.type === "image" && picture.src ? picture.src : member) };
  }
  for (const { member } of pictures) { const tiles = setOf(member); if (tiles) return { type: "tiles", tiles }; }
  if (pictures.every(({ picture }) => picture.type === "paint" || picture.type === "cell")) {
    return { type: "tiles", tiles: pictures.slice(0, 12).map(({ member, picture }) => picture.type === "paint"
      ? { key: member.id, label: member.name, paint: picture.image ?? picture.color }
      : { key: member.id, label: member.name, node: picture.type === "cell" ? picture.node : null }) };
  }
  return { type: "member", item: pictures[0]!.member };
}

/** A folder's cover in its room: the collage, the tiles across it as a set's (a set of colours as a collage of them), or
 *  its first member; an empty folder shows the folder figure. */
function FolderCover({ cover }: { cover: Cover | undefined }) {
  const context = useDraw();
  if (!cover) return <span className="lib-framed__art lib-cover-cell"><span className="lib-folder-art"><Folder /></span></span>;
  if (cover.type === "member") return <Thumbnail item={cover.item} context={context} />;
  if (cover.type === "tiles") return cover.tiles.every(tile => tile.paint)
    ? <Collage cells={cover.tiles.map(tile => <span key={tile.key} className="lib-collage__paint" title={tile.label} style={{ background: tile.paint }} />)} />
    : <SetTiles tiles={cover.tiles} />;
  return (
    <Collage cells={cover.images.map((entry, index) => typeof entry === "string" ? <img key={index} src={entry} alt="" loading="lazy" />
      : <span key={entry.id} className="lib-collage__cell"><Thumbnail item={entry} context={context} /></span>)} />
  );
}

/* --- Layouts ------------------------------------------------------------------------------------------------------ */

type Piece = { id: string; folder: boolean };
const pieceOf = (piece: Piece, look: Look, place?: CSSProperties) => piece.folder
  ? <FolderCard key={piece.id} id={piece.id} look={look} place={place} />
  : <Card key={piece.id} id={piece.id} look={look} place={place} />;

/** Grid: even columns, every frame one shape (owner, 2026-12-04: "dont have separate rows just 1 large grid"). */
function GridLayout({ pieces, look }: { pieces: readonly Piece[]; look: Look }) {
  return <div className="lib-grid">{pieces.map(piece => pieceOf(piece, look))}</div>;
}

/**
 * Flow's placing: each card, in reading order, into the shortest column. Heights are the cards' shapes (width over
 * height) at the column's width plus a caption, known before anything mounts; each answer is the card's column and what
 * lies above it, which CSS turns into a place from the column's width (`.lib-card--flow`), so a resize never re-renders.
 * Discover lays its feed out with it too.
 */
export function placeFlow(ratios: readonly number[], cols: number): { places: CSSProperties[]; height: string } {
  const y = Array<number>(cols).fill(0), k = Array<number>(cols).fill(0);
  const at = (c: number) => y[c]! + k[c]! * (CAPTION + GAP) / 220; /* 220: a column's width, for balance only */
  const places = ratios.map(ratio => {
    let c = 0;
    for (let i = 1; i < cols; i++) if (at(i) < at(c) - 1e-6) c = i;
    const place = { "--_c": c, "--_y": y[c], "--_k": k[c], "--_r": ratio, "--area-design-card-ratio": ratio } as CSSProperties;
    y[c]! += 1 / ratio; k[c]! += 1;
    return place;
  });
  const heights = y.map((sum, c) => `calc(var(--_flow-col, var(--_col)) * ${sum} + ${k[c]} * (var(--_caption) + var(--_gap)) - var(--_gap))`);
  return { places, height: `max(0px, ${heights.join(", ")})` };
}
/** The columns a size gives a gallery's width (Flow at Medium for Discover). */
export function useFlowColumns(size: FolderSize = "m") { return useMeasure(size, "flow"); }

/** A picture whose shape comes from the saved pictures' own sizes (a photo, not a video or one the catalog sizes). */
export const awaitsShape = (item: ElementItem | null | undefined, context: DrawContext) => Boolean(item && item.kind !== "video" && !item.state.ratio && shapeOf(item, context).type === "image");

function FlowLayout({ pieces, cols, look }: { pieces: readonly Piece[]; cols: number; look: Look }) {
  const context = useDraw();
  const items = useLibrary(s => pieces.map(piece => piece.folder ? null : itemOf(piece.id, s) ?? null), shallow);
  // Until the saved pictures' sizes are read, a photo's shape is a guess: the columns wait for them (a moment, once), so
  // no card is placed and then moved.
  const waiting = context.ready === false && items.some(item => awaitsShape(item, context));
  const placed = useMemo(() => placeFlow(pieces.map((piece, index) => { const item = items[index]; return piece.folder || !item ? folderRatio(look) : shapeOf(item, context).ratio; }), cols), [pieces, items, cols, context, look]);
  if (waiting) return <div className="lib-flow-box" aria-busy="true" />;
  return (
    <div className="lib-flow-box">
      <div className="lib-flow" style={{ blockSize: placed.height }}>
        {pieces.map((piece, index) => pieceOf(piece, look, placed.places[index]))}
      </div>
    </div>
  );
}

function Pieces({ look, pieces, cols }: { look: Look; pieces: readonly Piece[]; cols: number }) {
  if (!pieces.length) return null;
  // Extra small is one grid of 48 tiles in every layout.
  if (look.size === "xs") return <GridLayout pieces={pieces} look={look} />;
  switch (look.mode) {
    case "flow": return <FlowLayout pieces={pieces} cols={cols} look={look} />;
    default: return <GridLayout pieces={pieces} look={look} />;
  }
}

const FolderFiles = memo(function FolderFiles({ id }: { id: string }) {
  const files = useLibrary(s => filesOf(id, s));
  return files.length ? (
    <section className="studio-section lib-group" id="library-files" aria-labelledby="library-files-title">
      <SectionHeading className="studio-section-heading" titleId="library-files-title" {...feedScale()} title={<>Files <FeedCount count={files.length} /></>} />
      <div className="studio-feed__column"><FileRows files={files} /></div>
    </section>
  ) : null;
});

/** The heading of a folder's file-kind elements: what they are (a saved website is a link, not a document). */
function filesTitle(ids: readonly string[]): string {
  const links = ids.filter(id => element(id)?.kind === "link").length;
  return links === ids.length ? "Links" : links ? "Documents and links" : "Documents";
}

/**
 * Waterfall, Grid and Explorer (owner, 2026-12-04: "just show 1 style container at once in the gallery. it should be all
 * of them the same, dont have separate rows just 1 large grid"): the folders, then every element, marks too, in one grid
 * of one container; then the files the folder carries.
 */
function GalleryView({ id, look, measure }: { id: string; look: Look; measure: Measure }) {
  const version = useCatalogVersion();
  const pieces = useMemo(() => {
    const entry = folder(id)!;
    return [...entry.folders.map(child => ({ id: child, folder: true })), ...entry.elements.map(child => ({ id: child, folder: false }))];
  }, [id, version]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {pieces.length ? <section className="studio-section lib-group" aria-label={nameOf(id)}><div className="el-group"><Pieces look={look} pieces={pieces} cols={measure.cols} /></div></section> : null}
      <FolderFiles id={id} />
    </>
  );
}

/* --- List --------------------------------------------------------------------------------------------------------- */

/** A list row's picture: a folder's figure, else the element alone (drawn once near the view). */
const Thumb = memo(function Thumb({ id }: { id: string }) {
  const item = useLibrary(s => itemOf(id, s));
  const context = useDraw();
  if (isFolder(id)) return <span className="lib-thumb" data-type="folder"><Folder /></span>;
  if (!item) return <span className="lib-thumb" />;
  const shape = shapeOf(item, context);
  // A part, a screen or a phone drawn at a row's height is a blur of lines: the row shows its kind's icon instead, as a
  // file list does; a colour, a picture, a mark or a set reads at that size and is drawn.
  if (shape.type === "part" || shape.type === "screen" || shape.type === "phone") return <span className="lib-thumb lib-thumb--icon" data-type="kind">{iconOfId(id)}</span>;
  return <span className="lib-thumb" data-type={shape.type}><InView className="lib-thumb__figure"><ElementFigure item={item} context={context} /></InView></span>;
});

/** An element's file as the list shows it: its code file's name (the source an agent edits), else what it is kept as. */
function fileOf(id: string): { name: string; path?: string } | undefined {
  const base = element(id);
  if (!base) return undefined;
  const file = base.files.find(entry => entry.kind === "code" && entry.path) ?? base.files.find(entry => entry.path);
  if (file?.path) return { name: file.path.split("/").pop()!, path: file.path };
  const kind = KIND.get(base.kind);
  return kind ? { name: SOURCES[kind.source] } : undefined;
}
/** How many of an element's variants the list names before "+n". */
const LIST_VARIANTS = 3;

/**
 * One row (owner, 2026-12-01: "improve the table/list view"; the reference is a file-type table): the picture on a small
 * plate and the name (a link), the kind with its icon, the file it is kept as (a code chip, as the source an agent edits),
 * its variants as chips, and one fact. A click anywhere on the row opens it.
 */
const Row = memo(function Row({ id }: { id: string }) {
  const item = useLibrary(s => itemOf(id, s));
  const context = useDraw();
  const isAFolder = isFolder(id);
  const at = locationOf(id);
  const link = useMemo(() => linkProps(at), [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const detail = useMemo(() => isAFolder ? count(allIn(id).length) : item ? drawItem(item, context).detail : "", [isAFolder, id, item, context]);
  const file = isAFolder ? undefined : fileOf(id);
  const variants = isAFolder ? [] : (element(id)?.variants ?? []).map(seed => seed.name.split(" / ").pop()!).filter((name, index, all) => name !== "Default" && all.indexOf(name) === index);
  return (
    <tr className="el-row" data-lib-item={id} onClick={event => { if (!(event.target as Element).closest("a, button")) go(at, { newTab: wantsNewTab(event) }); }}
      onAuxClick={event => { if (event.button === 1 && !(event.target as Element).closest("a")) { event.preventDefault(); go(at, { newTab: true }); } }}>
      {/* The picture sits beside the link, not in it: a live drawing can hold links of its own (an <a> in an <a>). */}
      <TableCell><span className="el-row__name"><Thumb id={id} /><a className="el-row__text" {...link}>{nameOf(id)}</a></span></TableCell>
      <TableCell className="studio-muted"><span className="el-row__kind"><span>{isAFolder ? "Folder" : KIND.get(item?.kind ?? "")?.name}</span></span></TableCell>
      <TableCell>{file ? file.path ? <Code title={file.path}>{file.name}</Code> : <span className="studio-muted">{file.name}</span> : null}</TableCell>
      <TableCell><span className="el-row__chips">{variants.slice(0, LIST_VARIANTS).map(name => <Badge key={name} variant="soft" tone="neutral" size="sm">{name}</Badge>)}{variants.length > LIST_VARIANTS ? <span className="studio-muted">+{variants.length - LIST_VARIANTS}</span> : null}</span></TableCell>
      <TableCell fit className="studio-muted el-row__detail">{detail}</TableCell>
    </tr>
  );
});

function ListView({ id }: { id: string }) {
  const version = useCatalogVersion();
  const entry = folder(id)!;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rows = useMemo(() => [...entry.folders, ...entry.elements], [entry, version]);
  return (
    <>
    <section className="studio-section lib-group" id="library-list" aria-label={entry.name}>
      <Table wrapperProps={FEED_TABLE} layout="fixed" aria-label={entry.name}>
        <colgroup><col className="el-col--name" /><col className="el-col--kind" /><col className="el-col--file" /><col className="el-col--variants" /><col /></colgroup>
        <thead><tr><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell>Kind</TableHeaderCell><TableHeaderCell>File</TableHeaderCell><TableHeaderCell>Variants</TableHeaderCell><TableHeaderCell fit>Detail</TableHeaderCell></tr></thead>
        <tbody>{rows.map(child => <Row key={child} id={child} />)}</tbody>
      </Table>
    </section>
    <FolderFiles id={id} />
    </>
  );
}

/* --- The page ----------------------------------------------------------------------------------------------------- */

/** The open folder, in its view. */
export const LibraryGallery = memo(function LibraryGallery({ id }: { id: string }) {
  const version = useCatalogVersion();
  // The view, the size and the grouping redraw the folder a frame after the control that set them: the segment's plate
  // and the menu's check paint first, then the cards (a size change restyles every card: 1.7 s at Area's root before
  // this pass, all of it inside the click's frame).
  const mode = useAfterPaint(useLibrary(s => s.folderView.mode));
  const size = useAfterPaint(useLibrary(s => s.folderView.size));
  // What a thing looks like is the view's (owner, 2026-12-01): frames in Grid and Waterfall, standalone in Explorer.
  const show: FolderShow = mode === "explorer" ? "standalone" : "frames";
  const { container, shape: chosen, controls } = useLibrary(s => s.folderView, shallow);
  // Automatic (owner's container references, 2026-12-05): a view that holds only folders gives them the thumbnail cover's
  // frame (a room of 282 × 169 under the head); one with elements, the square frame (300 × 300).
  const foldersOnly = useMemo(() => { const at = folder(id); return Boolean(at && at.folders.length && !at.elements.length); }, [id, version]); // eslint-disable-line react-hooks/exhaustive-deps
  // The feed (Home) is the owner's mock, 2026-12-07: every card the square frame, a folder's collage included.
  const shape: Shape = chosen === "auto" ? (foldersOnly && id !== FEED ? "cover" : "frame") : chosen;
  const look = useMemo<Look>(() => ({ mode, show, folders: "collage", size, container, shape, controls }), [mode, show, size, container, shape, controls]);
  const [ref, measure] = useMeasure(size, mode);
  // A card opened by click or key unmounts with the folder it was in: focus would fall to the page's start. It lands on
  // the folder's view instead (never taken from a field or a control that has it).
  // After the frame paints: a focus mid-commit forced a style recalculation of the new folder before its first frame.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (document.activeElement === document.body || !document.activeElement) ref.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  // Back from an element (audit A6, 2026-12-05): its card is brought into view and the playground shrinks into it.
  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const cards = ref.current?.querySelectorAll<HTMLElement>("[data-lib-item]") ?? [];
        for (const card of cards) {
          const from = takeLeaving(card.dataset.libItem!);
          if (!from) continue;
          card.scrollIntoView({ block: "nearest" });
          const target = card.querySelector(".lib-card__hit") ?? card;
          morph(target, from, "moderate");
          (card.querySelector<HTMLElement>("[role=button]") ?? card).focus({ preventScroll: true });
          break;
        }
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const entry = folder(id);
  const empty = !entry || (!entry.folders.length && !entry.elements.length);
  // Drawn again only when what it shows changes: the urgent render of a view change (above) leaves every card as it is.
  const content = useMemo(() => !entry ? null : empty ? (
        <Fragment>
          <EmptyState className="lib-empty" title="This folder is empty" actions={<Button variant="soft" tone="neutral" onClick={() => go({ place: "discover" })}>Browse Discover</Button>} />
          <FolderFiles id={id} />
        </Fragment>
      ) : (
        <ContextMenu className="lib-gallery__menu" itemSelector="[data-lib-item]" menuLabel="Element actions" menu={menuOf}>
          {mode === "list" ? <ListView key={id} id={id} /> : <GalleryView key={id} id={id} look={look} measure={measure} />}
        </ContextMenu>
      ), [entry, empty, id, mode, look, measure, version]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={ref} className="studio-sections studio-feed lib-gallery" data-mode={mode} data-size={size} data-show={show}
      data-room={mode === "flow" || (mode === "grid" && shape !== "frame") ? "" : undefined} data-controls={controls} style={{ "--_cols": measure.cols } as CSSProperties}
      tabIndex={-1} aria-label={entry?.name}>
      {content}
      <FileReader />
      <RenameHost />
    </div>
  );
});
