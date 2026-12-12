/**
 * The app's one gallery card (owner, 2026-12-05: Home, References, Systems and Projects "should all be galleries", in the
 * card the Library's frames use): Design card's boxed frame (`look="frame"`, `caption="head"`), so every gallery in the
 * app is one family with the Library's.
 *
 *   head   the name, its fact (muted) and a status Badge from the start; at the end at most one dropdown (a view of what it
 *          holds: a theme, a page, a format), Copy and More
 *   room   the picture, in a well of its own at the room's corner; `ratio` sets its shape (1 square, 16 / 9 wide), or the
 *          content's own ratio in a waterfall
 *
 * A click anywhere but a control opens it; Enter and Space too. The card is a picture: what it draws takes no pointer
 * or focus (the Library's audit A4).
 *
 * GalleryGrid lays cards out: `grid`, columns of one width from the Canvas's width (four at most, as the feed's
 * galleries); `waterfall`, the same columns with each card at its content's height, each in reading order into the
 * shortest column (the Library's Waterfall rule), so the columns end near one line.
 */
import { createContext, useContext, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { Button, DesignCard, Menu, MenuItem } from "@area/react";
import { ChevronDownIcon, CopyIcon, GridIcon, LayoutDashboardIcon, ListFilterIcon, MoreHorizontalIcon } from "@area/icons";
import { CARD_SCOPE } from "./tile.tsx";
import { useViewOption, ViewControls, ViewFilter } from "./view-controls.tsx";

/** Stops a control's click from opening the card under it. */
const inControl = (target: EventTarget) => Boolean((target as Element).closest("button, a, input, [role=menu], [role=menuitem], [role=dialog]"));
/** What the card draws is a picture: no pointer or focus inside it. */
const PICTURE = { inert: true } as const;

/** Every room in a grid is one shape, the mock's (a 304 × 265 room): rows line up and nothing reads as more important. A
 *  waterfall gives each card its content's own ratio. */
const GRID_RATIO = 8 / 7; /* spec: the owner's mock, 304 × 265 */
const LayoutContext = createContext<"grid" | "waterfall">("grid");

export interface GalleryPick { label: string; value: string; items: ReadonlyArray<{ value: string; label: string }>; onChange: (value: string) => void }

export interface GalleryCardProps {
  name: string;
  /** Muted, after the name: what it is or how big ("12 pages", "Live", "JPG"). */
  detail?: ReactNode;
  /** A status Badge after the fact. */
  status?: ReactNode;
  /** The head's one dropdown (the reference's "Button ⌄"). */
  pick?: GalleryPick;
  /** Copy: what a chat or a tool reads about it. Left out, no Copy. */
  onCopy?: () => void;
  /** More's rows (MenuItems). Left out, no More. */
  more?: ReactNode;
  /** The room's width over its height: 1 by default; a waterfall gives each its content's. */
  ratio?: number;
  /** What the room holds: a part placed at its size (the default), a colour filling it, a picture filling it, or a
   *  screen (a window drawn whole, set in the room with a margin round it). */
  kind?: "part" | "color" | "fill" | "screen";
  /** A colour card's colour. */
  color?: string;
  /** Attributes the picture's scope takes (a theme's settings). */
  scope?: Record<string, string>;
  selected?: boolean;
  onOpen?: (how: { newTab: boolean }) => void;
  children?: ReactNode;
}

export function GalleryCard({ name, detail, status, pick, onCopy, more, ratio: own = 1, kind = "part", color, scope, selected, onOpen, children }: GalleryCardProps) {
  const ratio = useContext(LayoutContext) === "grid" ? GRID_RATIO : own;
  const open = (event: MouseEvent | KeyboardEvent) => onOpen?.({ newTab: event.metaKey || event.ctrlKey });
  const end = (
    <>
      {pick ? <GalleryPickMenu pick={pick} name={name} /> : null}
      {onCopy ? <Button size="sm" variant="ghost" tone="neutral" iconOnly icon={<CopyIcon />} aria-label={`Copy ${name}`} title="Copy" onClick={event => { event.stopPropagation(); onCopy(); }} /> : null}
      {more ? (
        <span onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>
          <Menu aria-label={`${name} actions`} tooltip="More" align="end"
            trigger={<Button size="sm" variant="ghost" tone="neutral" iconOnly icon={<MoreHorizontalIcon />} aria-label={`More for ${name}`} />}>
            {more}
          </Menu>
        </span>
      ) : null}
    </>
  );
  return (
    <DesignCard {...CARD_SCOPE} className="studio-gallery-card" look="frame" ground="surface" room caption="head"
      kind={kind === "color" ? "color" : "part"} color={color} fill={kind !== "part"}
      name={name} detail={detail ?? null} actions={status} designProps={{ ...PICTURE, ...scope }}
      interactive={Boolean(onOpen)} role={onOpen ? "button" : undefined} tabIndex={onOpen ? 0 : undefined} aria-label={onOpen ? name : undefined}
      selected={selected} style={{ "--area-design-card-ratio": ratio } as CSSProperties}
      onClick={event => { if (onOpen && !inControl(event.target)) open(event); }}
      onKeyDown={event => { if (onOpen && event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); open(event); } }}
      controlsEnd={end}>
      {kind === "screen" ? <span className="studio-gallery-card__screen">{children}</span> : children}
    </DesignCard>
  );
}

function GalleryPickMenu({ pick, name }: { pick: GalleryPick; name: string }) {
  const shown = pick.items.find(entry => entry.value === pick.value)?.label ?? pick.items[0]?.label;
  return (
    <Menu aria-label={`${name} ${pick.label}`}
      trigger={<Button size="sm" variant="ghost" tone="neutral" trailingIcon={<ChevronDownIcon />} aria-label={`${pick.label}: ${shown}`}>{shown}</Button>}>
      {pick.items.map(entry => <MenuItem key={entry.value} radio checked={entry.value === pick.value} onClick={() => pick.onChange(entry.value)}>{entry.label}</MenuItem>)}
    </Menu>
  );
}

/** The least width of a column: four across a 1440 window with both panels, as the Library's Medium. */
const COLUMN_MIN = 240; /* pick */
const COLUMNS_MAX = 4; /* pick: the feed's galleries hold four at most */

/** How many columns the gallery's width holds. */
function useColumns() {
  const ref = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(COLUMNS_MAX);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
      setColumns(Math.max(1, Math.min(COLUMNS_MAX, Math.floor((element.clientWidth + gap) / (COLUMN_MIN + gap)))));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(element);
    return () => watch.disconnect();
  }, []);
  return [ref, columns] as const;
}

/**
 * The cards, in a grid or a waterfall. A waterfall needs each card's room ratio (`ratios`, in the cards' order): a card's
 * height is its column's width over its ratio plus the head, about the same for every card, so its share is 1 / ratio
 * plus a fixed part.
 */
export function GalleryGrid({ layout = "grid", ratios, label, children }: { layout?: "grid" | "waterfall"; ratios?: readonly number[]; label: string; children: ReactNode[] }) {
  const [ref, columns] = useColumns();
  if (layout === "waterfall" && ratios) {
    const HEAD = 0.18; /* pick: the head and mats over a 240 column, for balance only */
    const heights = Array<number>(columns).fill(0);
    const lanes: Array<Array<{ index: number; child: ReactNode }>> = Array.from({ length: columns }, () => []);
    children.forEach((child, index) => {
      let lane = 0;
      for (let i = 1; i < columns; i++) if (heights[i]! < heights[lane]! - 1e-6) lane = i;
      lanes[lane]!.push({ index, child });
      heights[lane]! += 1 / (ratios[index] || 1) + HEAD;
    });
    return (
      <LayoutContext.Provider value="waterfall">
      <div ref={ref} className="studio-gallery studio-gallery--flow" role="list" aria-label={label} style={{ "--_cols": columns } as CSSProperties}>
        {lanes.map((lane, column) => (
          <div key={column} className="studio-gallery__lane">
            {lane.map(({ index, child }) => <div key={index} role="listitem" className="studio-gallery__item">{child}</div>)}
          </div>
        ))}
      </div>
      </LayoutContext.Provider>
    );
  }
  return (
    <div ref={ref} className="studio-gallery" role="list" aria-label={label} style={{ "--_cols": columns } as CSSProperties}>
      {children.map((child, index) => <div key={index} role="listitem" className="studio-gallery__item">{child}</div>)}
    </div>
  );
}

/* --- The bar's controls ------------------------------------------------------------------------------------------- */

export type GalleryLayout = "grid" | "waterfall";
export type GallerySort = "recent" | "name";
const LAYOUTS: ReadonlyArray<{ value: GalleryLayout; label: string; icon: ReactNode }> = [
  { value: "grid", label: "Grid", icon: <GridIcon /> },
  { value: "waterfall", label: "Waterfall", icon: <LayoutDashboardIcon /> },
];
const SORTS: ReadonlyArray<{ value: GallerySort; label: string }> = [{ value: "recent", label: "Recently changed" }, { value: "name", label: "Name" }];

/** A gallery page's layout and order, each kept for its page (`key`). */
export function useGalleryView(key: string, layout: GalleryLayout = "grid") {
  const [shown, setShown] = useViewOption<GalleryLayout>(`${key}:layout`, layout, ["grid", "waterfall"]);
  const [sort, setSort] = useViewOption<GallerySort>(`${key}:sort`, "recent", ["recent", "name"]);
  return { layout: shown, setLayout: setShown, sort, setSort };
}

/**
 * The bar's end on a gallery page, as the mock's: the order (an icon opening its menu), then the layout (a dropdown
 * naming it), then what the page adds. The mock's filter icon is the order until filters have something to filter by.
 */
export function GalleryControls({ view, children }: { view: ReturnType<typeof useGalleryView>; children?: ReactNode }) {
  return (
    <ViewControls>
      <Menu aria-label="Sort" align="end" tooltip="Sort"
        trigger={<Button variant="ghost" tone="neutral" size="sm" iconOnly className="studio-bar-icon" icon={<ListFilterIcon />} aria-label={`Sort: ${SORTS.find(entry => entry.value === view.sort)?.label}`} />}>
        {SORTS.map(entry => <MenuItem key={entry.value} radio checked={entry.value === view.sort} onClick={() => view.setSort(entry.value)}>{entry.label}</MenuItem>)}
      </Menu>
      <ViewFilter label="Layout" value={view.layout} onChange={view.setLayout} options={LAYOUTS} />
      {children}
    </ViewControls>
  );
}

/** Sorts by the page's order: newest change first, or by name. */
export function sorted<T>(list: readonly T[], sort: GallerySort, name: (entry: T) => string, at: (entry: T) => number): T[] {
  return [...list].sort(sort === "name" ? (a, b) => name(a).localeCompare(name(b)) : (a, b) => at(b) - at(a));
}

/** Copies text for a chat or a tool, and says so. */
export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

/* --- What cards draw ---------------------------------------------------------------------------------------------- */

/** A collage (the Library's): the first across the room over three; five, the first over two columns and two rows. */
export function Collage({ cells, count = 4 }: { cells: ReactNode[]; count?: 4 | 5 }) {
  return (
    <span className="studio-collage" data-count={count} role="presentation">
      {Array.from({ length: count }, (_, index) => cells[index] ?? <span key={`empty-${index}`} className="studio-collage__empty" />)}
    </span>
  );
}

/** A sheet of nine tiles (a type card's glyphs, an icon card's icons), 4 apart, as the mock's. */
export function Sheet({ cells }: { cells: ReactNode[] }) {
  return <span className="studio-sheet" role="presentation">{cells.map((cell, index) => <span key={index} className="studio-sheet__cell">{cell}</span>)}</span>;
}

