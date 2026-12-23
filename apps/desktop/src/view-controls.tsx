/**
 * The Canvas's view controls (owner, 2026-10-11: "different viewing modes for each tab, like
 * grid vs list views or even filters"): filters, then a grid / list switch, at the end of the
 * Canvas's header as Notion and Figma put a view's options. Each tab keeps its own choices.
 */
import { useState, type ReactNode } from "react";
import { Button, Menu, MenuItem, Segmented } from "@area/react";
import { AspectRatioIcon, CardsIcon, ChevronDownIcon, GridIcon, LayoutDashboardIcon, ListIcon, TextAlignCenterIcon, WidthIcon } from "@area/icons";
import { readStored, writeStored } from "./storage.ts";
import { appScale } from "./app-scale.ts";

export type ViewMode = "grid" | "list";
/**
 * How a gallery of images is laid out (owner, 2026-11-01, after Are.na): grid, every card one footprint and each image
 * whole inside it at its own ratio (Asset card `fit="contain"`); waterfall, columns of cards at their images' own heights;
 * fixed, every image cropped to one ratio (`fit="cover"`); list, a table.
 */
export type GalleryMode = "grid" | "waterfall" | "fixed" | "list";
export const GALLERY_MODES: readonly GalleryMode[] = ["grid", "waterfall", "fixed", "list"];
/** The fixed ratio's choices: the card's three shapes as Asset card's aspects, 4:3 first (owner, 2026-11-01). */
export type GalleryRatio = "screen" | "landscape" | "square";
export const GALLERY_RATIOS: ReadonlyArray<{ value: GalleryRatio; label: string }> = [
  { value: "landscape", label: "4:3" }, { value: "square", label: "1:1" }, { value: "screen", label: "16:9" },
];

/** A tab's saved choice: its view mode or a filter's value. */
export function useViewOption<T extends string>(key: string, initial: T, allowed: readonly T[]) {
  const [value, setValue] = useState<T>(() => {
    const saved = readStored<string>(`view:${key}`, initial);
    return (allowed as readonly string[]).includes(saved) ? (saved as T) : initial;
  });
  const change = (next: T) => { setValue(next); writeStored(`view:${key}`, next); };
  return [value, change] as const;
}

/**
 * The feed's two layouts (owner, 2026-12-17: "simplify the # of different layouts … there can be a single column feed view
 * and a full width view"): Full width, the feed across the Canvas between its margins, and Column, the same sections in
 * the reading column (768, centred, as Home). One choice for every page of the feed (Colors, Typography, the foundations,
 * Tokens, Icons, the Feed kit), kept across them, so a page never has a layout of its own. `scope` goes on the Canvas
 * (Workspace `canvasScope`), where styles/feed.css reads it; `control` at the end of the page's view controls.
 */
export type FeedLayout = "full" | "column";
export const FEED_LAYOUTS: ReadonlyArray<{ value: FeedLayout; label: string }> = [{ value: "full", label: "Full width" }, { value: "column", label: "Column" }];
export function useFeedLayout() {
  const [layout, setLayout] = useViewOption<FeedLayout>("feed-layout", "full", ["full", "column"]);
  const control = (
    <Segmented size="sm" iconOnly aria-label="Layout" value={layout} onValueChange={next => setLayout(next as FeedLayout)}
      items={[{ value: "full", label: "Full width", icon: <WidthIcon /> }, { value: "column", label: "Column", icon: <TextAlignCenterIcon /> }]} />
  );
  return { layout, scope: { "data-feed": layout } as Record<string, string>, control };
}

/**
 * The grid / list switch. With `waterfall` (Brand's assets, owner 2026-10-19) a segment after Grid lays the cards out as a
 * waterfall, each hugging its asset; with `fixed` (a gallery of images, 2026-11-01) one more crops them to one ratio.
 */
export function ViewSwitch<M extends string = ViewMode>({ value, onChange, waterfall, fixed, cards }: { value: M; onChange: (mode: M) => void; waterfall?: boolean; fixed?: boolean;
  /** A sheet of small plates (icons, glyphs) also offers each thing in the full container. */
  cards?: boolean }) {
  return (
    <Segmented size="sm" iconOnly aria-label="View" value={value} onValueChange={next => onChange(next as M)}
      items={[
        { value: "grid", label: cards ? "Sheet" : "Grid", icon: <GridIcon /> },
        ...(cards ? [{ value: "cards", label: "Cards", icon: <CardsIcon /> }] : []),
        ...(waterfall ? [{ value: "waterfall", label: "Waterfall", icon: <LayoutDashboardIcon /> }] : []),
        ...(fixed ? [{ value: "fixed", label: "Fixed ratio", icon: <AspectRatioIcon /> }] : []),
        { value: "list", label: "List", icon: <ListIcon /> },
      ]} />
  );
}

/**
 * One filter: a ghost menu button that reads its choice ("All statuses", "In review") and opens its options (owner,
 * 2026-10-25: "make them more consistent, clean them up"). It was a soft Select, the header's one filled box beside ghost
 * controls, and a long choice ran under its chevron. Now every control in the header is ghost: the filters' text
 * buttons, the icon menus, the zoom stepper; the grid / list switch alone has a track.
 */
export function ViewFilter<T extends string>({ label, value, onChange, options, align = "end" }: {
  label: string; value: T; onChange: (value: T) => void;
  /** An option's icon leads its row and, while it is chosen, the button (a mode's sun or moon, a ground's swatch). */
  options: ReadonlyArray<{ value: T; label: string; icon?: ReactNode }>;
  /** The menu's edge on the button's: the end in the header's end, the start in its lead. */
  align?: "start" | "end";
}) {
  const chosen = options.find(option => option.value === value);
  const current = chosen?.label ?? "";
  return (
    <Menu aria-label={label} align={align} tooltip={label}
      trigger={<Button variant="ghost" tone="neutral" size="sm" icon={chosen?.icon} trailingIcon={<ChevronDownIcon />} aria-label={`${label}: ${current}`}>{current}</Button>}>
      {options.map(option => (
        <MenuItem key={option.value} radio icon={option.icon} checked={option.value === value} onClick={() => onChange(option.value)}>{option.label}</MenuItem>
      ))}
    </Menu>
  );
}

/**
 * The header's start: what the Canvas shows, as ghost menus (owner, 2026-10-31: "i dont like that theyre all right
 * aligned. maybe use more dropdowns rather than only segmented controls"); the end keeps how it is shown (zoom, layout).
 */
export function ViewLead({ children }: { children: ReactNode }) {
  return <div role="group" aria-label="Show" className="studio-canvas__lead" {...appScale()}>{children}</div>;
}

/** The header's end: filters, then the view switch. */
export function ViewControls({ children }: { children: ReactNode }) {
  return <div role="group" aria-label="View" className="studio-canvas__actions" {...appScale()}>{children}</div>;
}
