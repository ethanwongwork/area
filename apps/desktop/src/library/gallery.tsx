/**
 * The open folder's view (owner, 2026-12-01: "reorganizing the different viewing modes and frame visuals"):
 *
 *   Grid       every thing a square frame (Design card, look="frame"); marks (icons, glyphs, symbols) in small frames,
 *              a quarter of a frame's room, named on hover (a glyph by its code point)
 *   Waterfall  each frame at its content's shape, in balanced columns; marks in small frames
 *   Explorer   every thing standalone with no frame, all at one size, as a file manager; folders by their cover
 *   List       a table
 *
 * A folder is a frame holding a collage of three of its things (Grid, Waterfall), or its cover or Area's folder figure
 * (Explorer). A frame's name and one fact sit under it; its controls show over it on hover. Size (Small, Medium, Large)
 * changes the columns. Grouped by kind, a group longer than three rows shows three and a Show all action.
 *
 * One click opens; ⌘-click or a middle click opens a new tab; Enter opens. A thing's actions are the gallery's context
 * menu (right-click, or the keyboard's menu key): Open in new tab, Add a copy to, Move to. There is no More button.
 *
 * Performance: every card's box is sized from its shape and the column count (CSS, `.lib-card`), so a card's size is
 * known before it mounts and nothing shifts as cards draw; a card near the view mounts its drawing (InView); hover is CSS
 * only; the gallery renders once per view, size or column-count change.
 */
import { Fragment, memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { AssetCard, Badge, Button, Code, ContextMenu, CopyButton, CustomSelect, DesignCard, Segmented, EmptyState, FileImage, Folder, MenuItem, MenuSeparator, MenuSub, SectionHeading, Table, TableCell, TableHeaderCell, useToaster } from "@area/react";
import { CopyIcon, DownloadIcon, ExpandIcon, FolderIcon, MoonIcon, MoreHorizontalIcon, OpenIcon, PlayIcon, SunIcon, TrashIcon } from "@area/icons";
import { CARD_CAPTION, CARD_SCOPE, FEED_TABLE, FeedCount } from "../tile.tsx";
import { feedScale } from "../app-scale.ts";
import { drawItem, ElementCard, ElementCells, ElementFigure, fillOf, shapeOf, type DrawContext, type ElementItem, type Picture } from "../element-kit.tsx";
import { GROUPS, KIND, SOURCES, type ElementGroup } from "../element-kinds.ts";
import { FileRows } from "../library-parts.tsx";
import { allIn, element, folder, isFolder, locationOf, nameOf, parentOf, topFolders } from "./catalog.ts";
import { useDraw } from "./draw.tsx";
import { openElementFrom } from "./element-view.tsx";
import { InView } from "./in-view.tsx";
import { useAfterPaint } from "./shown.tsx";
import { iconOfId } from "./kind-icons.tsx";
import { linkProps, wantsNewTab } from "./route.ts";
import { addToFolder, filesOf, go, itemOf, moveTo, remove, restore, shallow, stateOf, useCatalogVersion, useLibrary, type FolderLook, type FolderMode, type FolderShow, type FolderSize } from "./store.ts";

/* --- Values ------------------------------------------------------------------------------------------------------- */

/** A column's least width a size: Small dense (seven across a 1440 Canvas), Medium five, Large three. */
const COLUMN_MIN: Record<FolderSize, number> = { s: 160, m: 220, l: 320 }; /* pick: the containers page's columns, a little denser */
/** The frames' gap (PRODUCT_UI: cards 12 apart). */
const GAP = 12; /* mirrors library-gallery.css */
/** A long group shows this many rows, then Show all (owner's reference: groups headed by a title and "Show all"). */
const ROWS = 3;
/** Flow balances its columns by height; a caption's height relative to a card, for that only (the boxes are CSS). */
const CAPTION = 32;
/** A folder's collage where things take their own shape (Waterfall): one large square and a column of two beside it. */
const COLLAGE = 3 / 2;

const kindOf = (id: string) => KIND.get(element(id)?.kind ?? "");
const isCell = (id: string) => kindOf(id)?.size === "cell";
/** A card is 16:9 in Grid when its kind is wide or its picture is a screen (a wide figure): the card draws it so. */
const SHAPE_ONLY: DrawContext = { image: () => undefined, theme: "light" }; /* a picture's type never reads the images */
const isWide = (id: string) => {
  if (kindOf(id)?.size === "wide") return true;
  const entry = element(id);
  return entry ? shapeOf(entry, SHAPE_ONLY).type === "screen" : false;
};
/** Wide in this view: never in Frames, where every frame is square (owner, 2026-12-01). */
const wideIn = (look: { show: FolderShow }, id: string) => look.show !== "frames" && isWide(id);

/** Waterfall gives each thing its own shape. */
const shapedIn = (mode: FolderMode) => mode === "flow";

/** What every card in a view is drawn with. */
interface Look { mode: FolderMode; show: FolderShow; folders: FolderLook; size: FolderSize }

/* --- Columns ------------------------------------------------------------------------------------------------------ */

interface Measure { cols: number; perRow: number }
/** How many columns the gallery's width holds at a size, and how many small frames a row holds (twice as many: four small
 *  frames take one frame's room): state only when they change. */
function useMeasure(size: FolderSize, mode: FolderMode) {
  const ref = useRef<HTMLDivElement>(null);
  const [measure, setMeasure] = useState<Measure>({ cols: 4, perRow: 12 });
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const read = () => {
      const width = node.clientWidth;
      if (!width) return;
      const cols = Math.max(1, Math.floor((width + GAP) / (COLUMN_MIN[size] + GAP)));
      const perRow = cols * 2;
      setMeasure(was => was.cols === cols && was.perRow === perRow ? was : { cols, perRow });
    };
    read();
    const observer = new ResizeObserver(read);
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

/** The folders an element can go to: the top folders, and one level under each as a submenu. */
function FolderChoices({ except, act }: { except?: string; act: (folderId: string) => void }) {
  return (
    <>
      {topFolders().map(top => {
        const children = folder(top)?.folders ?? [];
        if (!children.length) return <MenuItem key={top} icon={iconOfId(top)} disabled={top === except} onClick={() => act(top)}>{nameOf(top)}</MenuItem>;
        return (
          <MenuSub key={top} label={nameOf(top)} icon={iconOfId(top)}>
            <MenuItem icon={iconOfId(top)} disabled={top === except} onClick={() => act(top)}>{nameOf(top)}</MenuItem>
            <MenuSeparator />
            {children.map(child => <MenuItem key={child} icon={iconOfId(child)} disabled={child === except} onClick={() => act(child)}>{nameOf(child)}</MenuItem>)}
          </MenuSub>
        );
      })}
    </>
  );
}
/** A copy of an element beside it, named "<name> copy" ("copy 2"…), with the state it has now (kept and unkept). */
function duplicate(id: string): string | undefined {
  const entry = element(id);
  const at = parentOf(id);
  if (!entry || !at) return undefined;
  const taken = new Set((folder(at)?.elements ?? []).map(nameOf));
  let name = `${entry.name} copy`;
  for (let n = 2; taken.has(name); n++) name = `${entry.name} copy ${n}`;
  return addToFolder({ ...entry, name, state: { ...stateOf(id) } }, at);
}

/** A card's menu: Open in new tab, Duplicate, Add a copy to, Move to, Remove. Remove asks nothing first: its notice
 *  has Undo. */
function CardMenu({ id }: { id: string }) {
  const toaster = useToaster();
  const open = <MenuItem icon={<OpenIcon />} onClick={() => go(locationOf(id), { newTab: true })}>Open in new tab</MenuItem>;
  const entry = element(id);
  if (!entry) return open;
  const at = parentOf(id);
  const copy = () => {
    const made = duplicate(id);
    if (!made) return;
    const shown = toaster.show({
      message: `${nameOf(made)} is in ${nameOf(at ?? "")}.`,
      duration: 6000,
      actions: <Button size="sm" variant="outline" tone="neutral" onClick={() => { toaster.dismiss(shown); go(locationOf(made)); }}>Open</Button>,
    });
  };
  return (
    <>
      {open}
      <MenuItem icon={<CopyIcon />} onClick={copy}>Duplicate</MenuItem>
      <MenuSeparator />
      <MenuSub label="Add a copy to"><FolderChoices act={to => addToFolder(entry, to)} /></MenuSub>
      <MenuSub label="Move to"><FolderChoices except={at} act={to => moveTo(id, to)} /></MenuSub>
      <MenuSeparator />
      <MenuItem icon={<TrashIcon />} onClick={() => removeWithUndo(id)}>Remove</MenuItem>
    </>
  );

  function removeWithUndo(target: string) {
    const name = nameOf(target);
    remove(target);
    const shown = toaster.show({
      message: `${name} removed.`,
      duration: 8000,
      actions: <Button size="sm" variant="outline" tone="neutral" onClick={() => { toaster.dismiss(shown); restore(target); }}>Undo</Button>,
    });
  }
}
function menuOf(target: HTMLElement): ReactNode {
  const id = target.dataset.libItem;
  return id ? <CardMenu id={id} /> : null;
}

/* --- Cards -------------------------------------------------------------------------------------------------------- */

/** A card's box: sized by its shape before anything draws (library-gallery.css `.lib-card`). */
const box = (ratio: number, extra?: CSSProperties) => ({ "--_r": ratio, "--area-design-card-ratio": ratio, ...extra }) as CSSProperties;
const pressKeys = (open: () => void) => (event: KeyboardEvent<HTMLElement>) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } };

/**
 * Standalone (owner, 2026-11-29: "puts them in containers or puts them standalone on the page … whatever the item will be
 * will stretch to the max width or height"): Area's Asset card, containerless and with no inset, the thing alone in the
 * frame's place at its own shape, as large as the place allows; a mark, a glyph or a swatch near its true size, not
 * blown up to fill it. Its caption is the contained card's.
 */
function Alone({ item, ratio, name, onOpen }: { item: ElementItem; ratio: number; name: ReactNode; onOpen: () => void }) {
  const context = useDraw();
  const shape = shapeOf(item, context);
  return (
    <AssetCard {...CARD_SCOPE} className="lib-alone" container="containerless" caption="outside" interactive name={name ?? undefined} headProps={CARD_CAPTION}
      role="button" tabIndex={0} aria-label={item.name} onClick={onOpen} onKeyDown={pressKeys(onOpen)} frameProps={{ style: { aspectRatio: String(ratio) } }}>
      <span className="lib-alone__slot">
        <span className="lib-alone__shape" data-type={shape.type} style={{ "--_shape": shape.ratio, "--area-design-card-ratio": shape.ratio } as CSSProperties}>
          <ElementFigure item={item} context={context} />
        </span>
      </span>
    </AssetCard>
  );
}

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

/** The variants as a frame offers them: a Segmented for two or three short names, a dropdown for more. */
function VariantPick({ name, names, value, onChange }: { name: string; names: readonly string[]; value: number; onChange: (index: number) => void }) {
  if (names.length < 2) return null;
  const items = names.map((label, index) => ({ value: String(index), label }));
  return names.length <= 3 && names.every(label => label.length <= 8)
    ? <Segmented size="sm" aria-label={`${name} variant`} value={String(value)} onValueChange={next => onChange(Number(next))} items={items} />
    : <CustomSelect variant="ghost" size="sm" aria-label={`${name} variant`} value={String(value)} onValueChange={next => onChange(Number(next))} items={items} />;
}

/** A small round icon button for a frame's corner. */
const FrameButton = ({ label, icon, onClick }: { label: string; icon: ReactNode; onClick: () => void }) =>
  <Button size="sm" variant="soft" tone="neutral" iconOnly icon={icon} aria-label={label} title={label} onClick={event => { event.stopPropagation(); onClick(); }} />;

/** Saves a picture under its name. */
function download(src: string, name: string) {
  const link = document.createElement("a");
  link.href = src;
  link.download = name;
  link.click();
}

/**
 * A frame in the file grid (owner, 2026-12-01: "frames all in 1:1 … controls will just be on hover"; 2026-12-03: "shouldnt
 * the text always be inside the frame?"): Design card's frame, its name and one fact inside along its foot (white over a
 * scrim on a picture, in the colour's own ink on a colour), its controls along its top on hover. What fills it follows what it is:
 *
 *   a colour      paints the whole frame; on hover, its value in a format to pick, and Copy
 *   a picture     covers the whole frame; on hover, a dark fade at its foot with its facts and Download
 *   a set         a collage of three, one large, edge to edge (Asset card's collage)
 *   a part        placed by the card at true size (a component, a sample, a ramp); on hover, its variants and the
 *                 stage's light or dark for a component
 *   a mark        placed at a whole multiple of its size; on hover, Copy SVG
 *   a screen      fills the frame whole; on hover, Open
 *
 * The controls are what each kind is used for (the Examples project shows one of every kind).
 */
function Framed({ item, onOpen }: { item: ElementItem; onOpen: () => void }) {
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
  const kind = KIND.get(item.kind);
  const group = kind?.group;
  const shape = shapeOf(drawn, context);
  const names = variants.map(entry => entry.name.split(" / ").pop()!);
  const pick = <VariantPick name={item.name} names={names} value={variant} onChange={setVariant} />;
  const code = out.code?.text ?? "";
  let start: ReactNode = names.length > 1 ? pick : undefined;
  let end: ReactNode;
  let value: string | undefined;
  let ink: string | undefined;
  let scrim = false;
  let body: ReactNode;
  let fill = true;
  let color: string | undefined;
  let designKind: "part" | "icon" | "color" = "part";
  let focus: "center" | "top" | "start" | "whole" = "whole";
  let ground: Record<string, unknown> | undefined;
  let bleed = false;

  if (picture.type === "paint") {
    designKind = "color";
    color = picture.color;
    if (picture.image) ground = { style: { backgroundImage: picture.image } };
    start = <CustomSelect variant="ghost" size="sm" aria-label={`${item.name} format`} value={format} onValueChange={setFormat} items={FORMATS} />;
    // A gradient keeps its own fact (its angle); a flat colour shows its value in the format picked.
    if (!picture.image) value = colorAs(picture.color, format);
    ink = picture.ink;
    end = <CopyButton size="sm" variant="soft" tone="neutral" value={value ?? code} label={value ? `Copy ${value}` : "Copy CSS"} />;
  } else if (picture.type === "image") {
    body = picture.src ? <img className="lib-framed__image" src={picture.src} alt="" loading="lazy" /> : <span className="lib-framed__art"><ElementFigure item={drawn} context={context} /></span>;
    scrim = true;
    if (picture.src) end = <FrameButton label="Download" icon={<DownloadIcon />} onClick={() => download(picture.src!, item.name)} />;
  } else if (picture.type === "group") {
    const three = picture.items.slice(0, 3);
    body = <span className="lib-framed__collage">{three.map((entry, index) => typeof entry === "string"
      ? <img key={index} src={entry} alt="" loading="lazy" />
      : <span key={index} className="lib-framed__collage-cell">{entry}</span>)}</span>;
    scrim = three.some(entry => typeof entry === "string");
  } else if (picture.type === "part") {
    // A ramp or a palette is a colour too: its steps fill the whole frame, edge to edge.
    bleed = group === "color";
    fill = bleed;
    scrim = bleed; // its steps run under the name, so the name takes the scrim, as over a picture
    focus = picture.focus ?? "center";
    body = picture.node;
    if (bleed && code) end = <CopyButton size="sm" variant="soft" tone="neutral" value={code} label="Copy tokens" />;
    else if (group === "components") end = <FrameButton label={(dark ?? context.theme === "dark") ? "Light stage" : "Dark stage"} icon={(dark ?? context.theme === "dark") ? <SunIcon /> : <MoonIcon />} onClick={() => setDark(!(dark ?? context.theme === "dark"))} />;
    else if (item.kind === "typeface") start = <CustomSelect variant="ghost" size="sm" aria-label={`${item.name} weight`} value={weight ?? "400"} onValueChange={setWeight} items={[{ value: "400", label: "Regular" }, { value: "500", label: "Medium" }, { value: "700", label: "Bold" }]} />;
    else if (code) end = <CopyButton size="sm" variant="soft" tone="neutral" value={code} label={group === "type" ? "Copy CSS" : "Copy code"} />;
  } else if (picture.type === "cell") {
    fill = false;
    designKind = "icon";
    body = picture.node;
    if (code) end = <CopyButton size="sm" variant="soft" tone="neutral" value={code} label="Copy SVG" />;
  } else {
    body = (
      <span className="lib-framed__art"><span className="lib-alone__slot">
        <span className="lib-alone__shape" data-type={shape.type} style={{ "--_shape": shape.ratio, "--area-design-card-ratio": shape.ratio } as CSSProperties}>
          <ElementFigure item={drawn} context={context} />
        </span>
      </span></span>
    );
    end = <FrameButton label="Open" icon={<ExpandIcon />} onClick={onOpen} />;
  }
  // Words and files open to read; video and motion open to play.
  if (group === "words" || group === "files") end = <FrameButton label="Open" icon={<OpenIcon />} onClick={onOpen} />;
  if (item.kind === "video" || item.kind === "motion") end = <FrameButton label="Play" icon={<PlayIcon />} onClick={onOpen} />;
  if ((item.kind === "logo" || item.kind === "app-icon") && code) end = <CopyButton size="sm" variant="soft" tone="neutral" value={code} label="Copy SVG" />;

  return (
    <DesignCard {...CARD_SCOPE} className={bleed ? "lib-framed lib-framed--bleed" : "lib-framed"} look="frame" groundProps={ground as Record<string, string> | undefined} caption="inside" reveal scrim={scrim} kind={designKind} color={color} fill={fill && designKind !== "color"}
      focus={focus} name={item.name} detail={value ?? (out.detail || null)} interactive role="button" tabIndex={0} aria-label={item.name}
      data-area-theme={dark === null ? undefined : dark ? "dark" : "light"}
      onClick={event => { if (!(event.target as Element).closest("button, a, [role=combobox], [role=radio], [role=listbox], [role=option]")) onOpen(); }}
      onKeyDown={event => { if (event.target === event.currentTarget) pressKeys(onOpen)(event); }}
      controls={start} controlsEnd={end} captionProps={{ ...CARD_CAPTION, ...(ink ? { style: { color: ink } } : {}) } as unknown as Record<string, string>}>
      {designKind === "color" ? null : body}
    </DesignCard>
  );
}

/** A glyph's or a symbol's code point ("U+0041"): what a small frame names it by, since the letter is already in view. */
const codePoint = (char: string) => `U+${(char.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`;

/**
 * A small frame (owner, 2026-12-01: "small 1:1, 4 can fit in the same space as 1 default … only show the title on hover,
 * or for glyphs show the unicode"): Design card's frame at size sm, a quarter of a frame's room, for a mark (an icon, a
 * glyph, a symbol). An icon is placed at a whole multiple of its size; a glyph or a symbol at its true size, so every letter
 * shares one size whatever its width. Its name, or a glyph's code point, shows on hover
 * at its foot.
 */
function SmallFrame({ item, onOpen }: { item: ElementItem; onOpen: (newTab: boolean) => void }) {
  const context = useDraw();
  const picture = drawItem(item, context).picture;
  const mark = picture.type === "cell";
  const char = item.state.char;
  const label = (item.kind === "glyph" || item.kind === "emoji") && char ? codePoint(char) : item.name;
  const shape = shapeOf(item, context);
  return (
    <DesignCard {...CARD_SCOPE} className="lib-small-frame" look="frame" size="sm" kind={mark && item.kind === "icon" ? "icon" : "part"} fill={!mark} reveal detail={null}
      overlay={<span className="lib-small-frame__label">{label}</span>}
      interactive role="button" tabIndex={0} aria-label={label === item.name ? item.name : `${item.name}, ${label}`} data-lib-item={item.id}
      onClick={event => onOpen(wantsNewTab(event))} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpen(false); } }}>
      {mark ? picture.node : (
        <span className="lib-framed__art">
          <span className="lib-alone__slot">
            <span className="lib-alone__shape" data-type={shape.type} style={{ "--_shape": shape.ratio, "--area-design-card-ratio": shape.ratio } as CSSProperties}>
              <ElementFigure item={item} context={context} />
            </span>
          </span>
        </span>
      )}
    </DesignCard>
  );
}

/** Small frames: a set of marks, twice the frames' columns at the frames' gap, so four take one frame's room. */
const SmallFrames = memo(function SmallFrames({ ids, cols }: { ids: readonly string[]; cols: number }) {
  const items = useLibrary(s => ids.map(id => itemOf(id, s)!).filter(Boolean), shallow);
  return (
    <div className="lib-small-frames" style={{ "--_small-cols": cols * 2 } as CSSProperties}>
      {items.map(item => <InView key={item.id} className="lib-small-frames__item"><SmallFrame item={item} onOpen={newTab => go(locationOf(item.id), { newTab })} /></InView>)}
    </div>
  );
});

/**
 * One element (owner, 2026-12-01): a frame in Grid (square) and Waterfall (its content's shape); in Explorer the thing
 * standalone with no frame, as a file manager shows a file. Its actions are the gallery's context menu (right-click, or
 * the keyboard's menu key): the card shows no More button.
 */
const Card = memo(function Card({ id, look, place }: { id: string; look: Look; place?: CSSProperties }) {
  const item = useLibrary(s => itemOf(id, s));
  const context = useDraw();
  const open = useMemo(() => () => { openElementFrom(document.querySelector(`[data-lib-item="${CSS.escape(id)}"] .lib-card__hit`)); go(locationOf(id)); }, [id]);
  if (!item) return null;
  const ratio = shapedIn(look.mode) ? shapeOf(item, context).ratio : 1;
  return (
    <div className={`lib-card${look.mode === "flow" ? " lib-card--flow" : ""}`} data-lib-item={id} style={box(ratio, place)}
      onClickCapture={newTabFirst} onAuxClick={newTabFirst}>
      <InView className="lib-card__hit">
        {look.mode === "explorer" ? <Alone item={item} ratio={ratio} name={item.name} onOpen={open} /> : <Framed item={item} onOpen={open} />}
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

/** A folder's ratio: a collage at its own 3:2 where things take their own shape, else square. */
const folderRatio = (look: Look) => look.folders === "collage" && shapedIn(look.mode) ? COLLAGE : 1;

/**
 * A folder (owner, 2026-12-01: "folders (collage view)"): in Grid and Waterfall a frame holding a collage of three of its
 * things, one large, edge to edge; in Explorer its cover or Area's folder figure (CoveredFolder). Its name and count are
 * under it.
 */
const FolderCard = memo(function FolderCard({ id, look, place }: { id: string; look: Look; place?: CSSProperties }) {
  const version = useCatalogVersion();
  const entry = folder(id)!;
  const context = useDraw();
  // A member's kept change (a color made darker) shows in the collage: it is redrawn when what is kept changes.
  const kept = useLibrary(s => s.kept);
  const cells = useMemo(() => mosaicOf(id, context, child => itemOf(child)), [id, context, version, kept]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = useMemo(() => () => go(locationOf(id)), [id]);
  const total = allIn(id).length;
  if (look.mode === "explorer") return <CoveredFolder id={id} place={place} total={total} open={open} />;
  const ratio = shapedIn(look.mode) ? COLLAGE : 1;
  return (
    <div className={`lib-card lib-card--folder${look.mode === "flow" ? " lib-card--flow" : ""}`} data-lib-item={id} style={box(ratio, place)}
      onClickCapture={newTabFirst} onAuxClick={newTabFirst}>
      <InView className="lib-card__hit">
        <DesignCard {...CARD_SCOPE} className="lib-framed" look="frame" caption="inside" reveal fill scrim={cells.length > 0} name={entry.name} detail={count(total)}
          interactive role="button" tabIndex={0} aria-label={`${entry.name}, ${count(total)}`} onClick={open} onKeyDown={pressKeys(open)}
          captionProps={CARD_CAPTION as Record<string, string>}>
          {cells.length ? <span className="lib-framed__collage">{cells.slice(0, 3).map((cell, index) => <span key={index} className="lib-framed__collage-cell">{cell}</span>)}</span>
            : <span className="lib-framed__art lib-cover-cell"><span className="lib-folder-art"><Folder /></span></span>}
        </DesignCard>
      </InView>
    </div>
  );
});
const count = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "element" : "elements"}`;

/**
 * A folder in the file grid (owner, 2026-12-01: "show folders and custom thumbnail covers either 1:1 AR or 16:9 AR …
 * everything will be centered like finder"): its cover, square or 16:9, or Area's folder figure, centred in the square
 * cell every frame takes, the name and its count under it at the start.
 */
function CoveredFolder({ id, place, total, open }: { id: string; place?: CSSProperties; total: number; open: () => void }) {
  const entry = folder(id)!;
  const context = useDraw();
  const coverItem = useLibrary(s => entry.cover ? itemOf(entry.cover.element, s) : undefined);
  let art: ReactNode = <span className="lib-folder-art"><Folder /></span>;
  if (entry.cover && coverItem) {
    const picture = drawItem(coverItem, context).picture;
    const shape = shapeOf(coverItem, context);
    art = (
      <span className="lib-cover" data-ratio={entry.cover.ratio}>
        {picture.type === "image" && picture.src ? <img src={picture.src} alt="" loading="lazy" />
          : picture.type === "paint" ? <span className="lib-framed__art" style={{ background: picture.image ?? picture.color }} />
          : <span className="lib-framed__art"><span className="lib-alone__slot"><span className="lib-alone__shape" data-type={shape.type} style={{ "--_shape": shape.ratio, "--area-design-card-ratio": shape.ratio } as CSSProperties}><ElementFigure item={coverItem} context={context} /></span></span></span>}
      </span>
    );
  }
  return (
    <div className="lib-card lib-card--folder" data-lib-item={id} style={box(1, place)} onClickCapture={newTabFirst} onAuxClick={newTabFirst}>
      <InView className="lib-card__hit">
        <AssetCard {...CARD_SCOPE} container="containerless" caption="outside" interactive name={<>{entry.name} <FeedCount count={total} /></>} headProps={CARD_CAPTION}
          role="button" tabIndex={0} aria-label={`${entry.name}, ${count(total)}`} onClick={open} onKeyDown={pressKeys(open)} frameProps={{ style: { aspectRatio: "1" } }}>
          <span className="lib-cover-cell">{art}</span>
        </AssetCard>
      </InView>
    </div>
  );
}

/* --- Layouts ------------------------------------------------------------------------------------------------------ */

type Piece = { id: string; folder: boolean };
const pieceOf = (piece: Piece, look: Look, place?: CSSProperties) => piece.folder
  ? <FolderCard key={piece.id} id={piece.id} look={look} place={place} />
  : <Card key={piece.id} id={piece.id} look={look} place={place} />;

/** Grid: even columns, square cards then 16:9 cards (a wide card never shares a row with a square one). */
function GridLayout({ pieces, look }: { pieces: readonly Piece[]; look: Look }) {
  const squares = pieces.filter(piece => piece.folder || !wideIn(look, piece.id));
  const wides = pieces.filter(piece => !piece.folder && wideIn(look, piece.id));
  return (
    <>
      {squares.length ? <div className="lib-grid">{squares.map(piece => pieceOf(piece, look))}</div> : null}
      {wides.length ? <div className="lib-grid">{wides.map(piece => pieceOf(piece, look))}</div> : null}
    </>
  );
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
  const heights = y.map((sum, c) => `calc(var(--_col) * ${sum} + ${k[c]} * (var(--_caption) + var(--_gap)) - var(--_gap))`);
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
  switch (look.mode) {
    case "flow": return <FlowLayout pieces={pieces} cols={cols} look={look} />;
    default: return <GridLayout pieces={pieces} look={look} />;
  }
}

/** How many cards three rows hold in a view (Grid: its square rows first, then its 16:9 rows). */
function limitOf(look: Look, pieces: readonly Piece[], cols: number): number {
  if (look.mode !== "grid") return cols * ROWS;
  const squares = pieces.filter(piece => piece.folder || !wideIn(look, piece.id)).length;
  const squareRows = Math.ceil(squares / cols);
  if (squareRows >= ROWS) return cols * ROWS; // the square grid comes first, so its first rows are the first pieces
  return pieces.length; // fewer square rows: show every square and up to the rest of the rows of wides
}
function cut(look: Look, pieces: readonly Piece[], cols: number): Piece[] {
  if (look.mode !== "grid") return pieces.slice(0, cols * ROWS);
  const squares = pieces.filter(piece => piece.folder || !wideIn(look, piece.id));
  const wides = pieces.filter(piece => !piece.folder && wideIn(look, piece.id));
  const squareRows = Math.min(ROWS, Math.ceil(squares.length / cols));
  return [...squares.slice(0, squareRows * cols), ...wides.slice(0, (ROWS - squareRows) * cols)];
}

/** One group: its heading with its plain count (and Show all), its cards, its cells. */
function Group({ id, title, pieces, cells, look, size, measure, open, onOpen, limit }: {
  id: string; title?: string; pieces: readonly Piece[]; cells: readonly string[]; look: Look; size: FolderSize; measure: Measure;
  open: boolean; onOpen?: (open: boolean) => void; limit: boolean;
}) {
  const mode = look.mode;
  const total = pieces.length + cells.length;
  const cardsCut = limit && !open ? cut(look, pieces, measure.cols) : pieces;
  const cellsCut = limit && !open ? cells.slice(0, Math.max(0, (ROWS - (cardsCut.length ? Math.ceil(cardsCut.length / measure.cols) : 0))) * measure.perRow) : cells;
  const longer = cardsCut.length < pieces.length || cellsCut.length < cells.length || (limit && open && limitOf(look, pieces, measure.cols) < pieces.length);
  return (
    <section className="studio-section lib-group" id={`library-${id}`} aria-labelledby={title ? `library-${id}-title` : undefined}>
      {title ? (
        <div className="lib-group__head">
          <SectionHeading className="studio-section-heading" titleId={`library-${id}-title`} {...feedScale()} title={<>{title} <FeedCount count={total} /></>} />
          {longer && onOpen ? <Button variant="ghost" tone="neutral" size="sm" onClick={() => onOpen(!open)} aria-expanded={open}>{open ? "Show less" : `Show all ${total.toLocaleString("en-US")}`}</Button> : null}
        </div>
      ) : null}
      <div className="el-group">
        <Pieces look={look} pieces={cardsCut} cols={measure.cols} />
        {cellsCut.length ? <SmallFrames ids={cellsCut} cols={measure.cols} /> : null}
      </div>
    </section>
  );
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

/** Waterfall, Grid, Row and Sheet: the folders, then the elements by kind group (or all in one), then the files. */
function GalleryView({ id, look, size, grouped, measure }: { id: string; look: Look; size: FolderSize; grouped: boolean; measure: Measure }) {
  const version = useCatalogVersion();
  const [shown, setShown] = useState<ReadonlySet<string>>(new Set());
  const groups = useMemo(() => {
    const entry = folder(id)!;
    const folders: Piece[] = entry.folders.map(child => ({ id: child, folder: true }));
    // In Grid with Frames every thing is one square frame, marks too, as a file grid shows every file at one size.
    // Explorer shows every file at one size, marks too; Grid and Waterfall give marks the small frames.
    const oneGrid = look.mode === "explorer";
    const split = (ids: readonly string[]) => oneGrid ? { pieces: ids.map(child => ({ id: child, folder: false })), cells: [] as string[] }
      : { pieces: ids.filter(child => !isCell(child)).map(child => ({ id: child, folder: false })), cells: ids.filter(isCell) };
    if (!grouped) {
      const all = split(entry.elements);
      return [{ id: "all", title: undefined as string | undefined, pieces: [...folders, ...all.pieces], cells: all.cells }];
    }
    const byGroup = new Map<ElementGroup, string[]>();
    for (const child of entry.elements) {
      const group = kindOf(child)?.group;
      if (group) byGroup.set(group, [...(byGroup.get(group) ?? []), child]);
    }
    return [
      ...(folders.length ? [{ id: "folders", title: "Folders" as string | undefined, pieces: folders, cells: [] as string[] }] : []),
      // The kinds' Files group is the folder's documents; "Files" is the heading of what the folder carries (FolderFiles).
      ...GROUPS.filter(group => byGroup.has(group.id)).map(group => ({ id: group.id, title: (group.id === "files" ? filesTitle(byGroup.get(group.id)!) : group.name) as string | undefined, ...split(byGroup.get(group.id)!) })),
    ];
  }, [id, grouped, version, look.show, look.mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const limit = groups.length > 1;
  return (
    <>
      {groups.map(group => (
        <Group key={group.id} {...group} look={look} size={size} measure={measure} limit={limit} open={shown.has(group.id)}
          onOpen={open => setShown(was => { const next = new Set(was); if (open) next.add(group.id); else next.delete(group.id); return next; })} />
      ))}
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
  const grouped = useAfterPaint(useLibrary(s => s.folderView.grouped));
  // What a thing looks like is the view's (owner, 2026-12-01): frames in Grid and Waterfall, standalone in Explorer.
  const show: FolderShow = mode === "explorer" ? "standalone" : "frames";
  const look = useMemo<Look>(() => ({ mode, show, folders: "collage", size }), [mode, show, size]);
  const [ref, measure] = useMeasure(size, mode);
  // A card opened by click or key unmounts with the folder it was in: focus would fall to the page's start. It lands on
  // the folder's view instead (never taken from a field or a control that has it).
  useEffect(() => {
    if (document.activeElement === document.body || !document.activeElement) ref.current?.focus({ preventScroll: true });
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
          {mode === "list" ? <ListView key={id} id={id} /> : <GalleryView key={id} id={id} look={look} size={size} grouped={grouped} measure={measure} />}
        </ContextMenu>
      ), [entry, empty, id, mode, look, size, grouped, measure, version]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={ref} className="studio-sections studio-feed lib-gallery" data-mode={mode} data-size={size} data-show={show} style={{ "--_cols": measure.cols } as CSSProperties}
      tabIndex={-1} aria-label={entry?.name}>
      {content}
    </div>
  );
});
