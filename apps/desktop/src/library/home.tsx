/**
 * Home (library-plan.md, decision 9): where the owner picks work up. One feed, three sections and nothing else:
 *
 *   In progress  what is not in the system yet and the owner touched (changed, kept, added or opened), newest first;
 *                a card opens it, its More menu adds it to the system (into Area's folder for its kind)
 *   Recent       what was opened lately, one row of cards
 *   Folders      the Library's top folders, each with its members drawn small and its count
 *
 * Every card reads its own item from the store (memoised by id), so a change to one element redraws its card alone.
 */
import { memo, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { Button, Menu, MenuItem, MenuSeparator, useToaster } from "@area/react";
import { FolderIcon, MoreHorizontalIcon } from "@area/icons";
import { CanvasSection, TileGrid } from "../tile.tsx";
import { ElementCard } from "../element-kit.tsx";
import { mosaicOf } from "./gallery.tsx";
import { KIND } from "../element-kinds.ts";
import { AREA_ROOT, allIn, element, folder, isElement, isFolder, isWithin, locationOf, nameOf, topFolders } from "./catalog.ts";
import { DISCOVER_ROOT } from "./catalog-discover.ts";
import { useDraw } from "./draw.tsx";
import { InView } from "./in-view.tsx";
import { wantsNewTab } from "./route.ts";
import { go, itemOf, moveTo, shallow, statusOf, useCatalogVersion, useLibrary, type LibraryState } from "./store.ts";

/* --- What is in progress ------------------------------------------------------------------------------------------ */

/**
 * What the owner touched that is not in the system yet: opened (newest first), then added (newest first), then changed,
 * kept or given alternates, versions or files. Discover's own items are work by others, not the owner's.
 */
function selectInProgress(s: LibraryState): string[] {
  const touched = new Set<string>([
    ...s.recent, ...Object.keys(s.added).reverse(), ...Object.keys(s.changes), ...Object.keys(s.kept),
    ...Object.keys(s.alternates), ...Object.keys(s.versions), ...Object.keys(s.files), ...Object.keys(s.moved),
  ]);
  return [...touched].filter(id => isElement(id) && !isWithin(id, DISCOVER_ROOT) && statusOf(id) === "progress");
}
const selectRecent = (s: LibraryState) => s.recent.filter(id => isElement(id) || isFolder(id));

/** The folder of Area an element joins on Add to system: its kind group's. */
const SYSTEM_FOLDER: Record<string, string> = {
  color: "area-color", type: "area-type", foundations: "area-foundations", marks: "area-icons", imagery: "area-imagery",
  components: "area-components", screens: "area-patterns", marketing: "area-imagery", words: "area-guidelines", files: "area-guidelines",
};
export function systemFolderOf(id: string): string {
  const target = SYSTEM_FOLDER[KIND.get(element(id)?.kind ?? "")?.group ?? ""];
  return target && isFolder(target) ? target : AREA_ROOT;
}

/** Add to system: moves the element into Area and says where, with Open. */
function useAddToSystem() {
  const toaster = useToaster();
  return useMemo(() => (id: string) => {
    const target = systemFolderOf(id);
    moveTo(id, target);
    const shown = toaster.show({
      message: `Added to ${nameOf(target)}`,
      actions: <Button size="sm" variant="outline" tone="neutral" onClick={() => { toaster.dismiss(shown); go(locationOf(id)); }}>Open</Button>,
    });
  }, [toaster]);
}

/* --- Cards -------------------------------------------------------------------------------------------------------- */

/** ⌘-click or a middle click on a card opens it in a new tab, before the card's own click opens it here. */
function newTabFirst(event: MouseEvent<HTMLElement>) {
  if (!wantsNewTab(event)) return;
  event.preventDefault();
  event.stopPropagation();
  go(locationOf((event.currentTarget as HTMLElement).dataset.open!), { newTab: true });
}

const Placeholder = ({ wide }: { wide?: boolean }) => <div className="lib-feed__placeholder" data-wide={wide ? "" : undefined} aria-hidden="true" />;
const isWideKind = (id: string) => KIND.get(element(id)?.kind ?? "")?.size === "wide";

/** A card's More menu: Open, Open in new tab, and Add to system for what is in progress. */
function MoreMenu({ id, name, onAddToSystem }: { id: string; name: string; onAddToSystem?: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="lib-feed__actions" data-open-menu={open ? "" : undefined}>
      <Menu aria-label={`${name} actions`} align="end" open={open} onOpenChange={setOpen} tooltip="More"
        trigger={<Button size="sm" variant="soft" tone="neutral" iconOnly icon={<MoreHorizontalIcon />} aria-label={`More for “${name}”`} />}>
        {open ? <>
          <MenuItem onClick={() => go(locationOf(id))}>Open</MenuItem>
          <MenuItem onClick={() => go(locationOf(id), { newTab: true })}>Open in new tab</MenuItem>
          {onAddToSystem ? <><MenuSeparator /><MenuItem onClick={() => onAddToSystem(id)}>Add to system</MenuItem></> : null}
        </> : null}
      </Menu>
    </span>
  );
}

/** An element's card, with its More menu. */
const ItemCard = memo(function ItemCard({ id, onAddToSystem }: { id: string; onAddToSystem?: (id: string) => void }) {
  const item = useLibrary(s => itemOf(id, s));
  const context = useDraw();
  const open = useMemo(() => () => go(locationOf(id)), [id]);
  if (!item) return null;
  return (
    <InView className="lib-feed__card" placeholder={<Placeholder wide={isWideKind(id)} />}>
      <div className="lib-feed__hit" data-open={id} onClickCapture={newTabFirst} onAuxClick={newTabFirst}>
        <ElementCard item={item} context={context} onSelect={open} opens />
      </div>
      <MoreMenu id={id} name={item.name} onAddToSystem={onAddToSystem} />
    </InView>
  );
});

/** A folder's picture kind, by the folder's kind (element-kinds.ts folder kinds). */
const FOLDER_KINDS = { system: "system", project: "project", campaign: "campaign", board: "board", context: "board", folder: "board" } as const;

/** A folder's card: its members in the gallery's mosaic (gallery.tsx `mosaicOf`, one rule for both), and how many it holds. */
const FolderCard = memo(function FolderCard({ id }: { id: string }) {
  const version = useCatalogVersion();
  const entry = folder(id);
  const all = allIn(id);
  const context = useDraw();
  // A member's kept change shows in the mosaic, as in the gallery.
  const kept = useLibrary(s => s.kept);
  const cells = useMemo(() => mosaicOf(id, context, child => itemOf(child)), [id, context, version, kept]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = useMemo(() => () => go(locationOf(id)), [id]);
  const item = useMemo(() => entry ? { id, kind: FOLDER_KINDS[entry.kind], name: entry.name, state: {} } : null, [id, entry]);
  if (!item) return null;
  return (
    <InView className="lib-feed__card" placeholder={<Placeholder />}>
      <div className="lib-feed__hit" data-open={id} onClickCapture={newTabFirst} onAuxClick={newTabFirst}>
        <ElementCard context={context} item={item} detail={`${all.length.toLocaleString("en-US")} elements`} onSelect={open} opens
          groupOf={cells.length ? cells : [<span key="empty" className="el-mosaic-mark"><FolderIcon size={24} aria-hidden="true" /></span>]} />
      </div>
    </InView>
  );
});

/** A recent entry: an element's card or a folder's. */
const RecentCard = memo(function RecentCard({ id }: { id: string }) {
  return isFolder(id) ? <FolderCard id={id} /> : <ItemCard id={id} />;
});

/* --- Recent: one row ---------------------------------------------------------------------------------------------- */

/** How many columns the feed's card grid has at this width: Recent shows one row of them. */
function useColumns(ref: { current: HTMLElement | null }) {
  const [columns, setColumns] = useState(4);
  useEffect(() => {
    const grid = ref.current?.querySelector<HTMLElement>(".studio-grid");
    if (!grid || typeof ResizeObserver !== "function") return;
    const measure = () => setColumns(Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean).length));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [ref]);
  return columns;
}

function RecentRow({ ids }: { ids: readonly string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const columns = useColumns(ref);
  const shown = ids.slice(0, columns);
  return (
    <CanvasSection id="library-recent" title="Recent">
      <div ref={ref}><TileGrid span="wide" cards>{shown.map(id => <RecentCard key={id} id={id} />)}</TileGrid></div>
    </CanvasSection>
  );
}

/* --- The page ----------------------------------------------------------------------------------------------------- */

export const LibraryHome = memo(function LibraryHome() {
  useCatalogVersion();
  const inProgress = useLibrary(selectInProgress, shallow);
  const recent = useLibrary(selectRecent, shallow);
  const onAddToSystem = useAddToSystem();
  const folders = topFolders();
  return (
    <div className="studio-sections studio-feed lib-feed">
      <CanvasSection id="library-progress" title="In progress" count={inProgress.length || undefined}>
        {inProgress.length
          ? <TileGrid span="wide" cards>{inProgress.map(id => <ItemCard key={id} id={id} onAddToSystem={onAddToSystem} />)}</TileGrid>
          : <p className="lib-feed__empty">Nothing in progress. Change an element, or add one from Discover, and it shows here.</p>}
      </CanvasSection>
      {recent.length ? <RecentRow ids={recent} /> : null}
      <CanvasSection id="library-folders" title="Folders" count={folders.length}>
        <TileGrid span="wide" cards>{folders.map(id => <FolderCard key={id} id={id} />)}</TileGrid>
      </CanvasSection>
    </div>
  );
});
