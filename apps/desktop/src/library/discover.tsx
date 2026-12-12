/**
 * Discover (library-plan.md, decision 10): work by others, as the Library's cards, in one continuous feed of offset
 * columns, each thing at its kind's shape (the inspiration feeds the owner pointed to). Under each card, what it is and
 * who made it. One click opens it as an element page in the current tab; Back returns here at the same scroll.
 *
 * Add to puts it in one of the owner's folders in one move: a button on the card (shown on hover or focus) and a row of
 * its More menu open the same list (References and Context first, then the other top folders). Choosing one copies the
 * item there (store.ts `addToFolder`), says so in a notice with Open, and marks the card: a folder it is in can't be
 * chosen again.
 *
 * The items are a catalog outside the tree (catalog-discover.ts), laid out as the Gallery's Flow view lays a folder out
 * (gallery.tsx `placeFlow`): each card at its own shape, placed before it draws, so nothing moves as cards mount.
 */
import { memo, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Button, Menu, MenuItem, MenuSeparator, MenuSub, useToaster } from "@area/react";
import { CheckIcon, FolderAddIcon, MoreHorizontalIcon } from "@area/icons";
import { ElementCard, shapeOf, type DrawContext } from "../element-kit.tsx";
import { awaitsShape, placeFlow, useFlowColumns } from "./gallery.tsx";
import { element, locationOf, nameOf, topFolders } from "./catalog.ts";
import { DISCOVER_IDS } from "./catalog-discover.ts";
import { useDraw } from "./draw.tsx";
import { InView } from "./in-view.tsx";
import { iconOfId } from "./kind-icons.tsx";
import { wantsNewTab } from "./route.ts";
import { addToFolder, getLibrary, go, itemOf, selectCurrentTab, shallow, useLibrary, type LibraryState } from "./store.ts";

/* --- Where an item can go ----------------------------------------------------------------------------------------- */

/** The owner's folders to add to: References and Context first, then the other top folders in the tree's order. */
export function addTargets(): string[] {
  const top = topFolders();
  const first = ["references", "context"].filter(id => top.includes(id));
  return [...first, ...top.filter(id => !first.includes(id))];
}

/** The folders a Discover item was added to (its copies keep its id, or its id and `.n`). */
const COPY = new Map<string, RegExp>();
const copyOf = (source: string) => { let found = COPY.get(source); if (!found) COPY.set(source, found = new RegExp(`^${source.replace(/[.]/g, "\\.")}(\\.\\d+)?$`)); return found; };
export function addedTo(source: string, s: LibraryState): string[] {
  const copy = copyOf(source);
  return Object.entries(s.added).filter(([id]) => copy.test(id)).map(([, entry]) => entry.folder);
}

/** Adds an item to a folder and says so; answers the copy's id. */
export function useAddTo() {
  const toaster = useToaster();
  const last = useRef<number | null>(null);
  return useMemo(() => (id: string, folderId: string) => {
    const source = element(id);
    if (!source || addedTo(id, getLibrary()).includes(folderId)) return;
    const copy = addToFolder(source, folderId);
    if (!copy) return;
    // One notice at a time: a second add replaces the first.
    if (last.current !== null) toaster.dismiss(last.current);
    const shown = toaster.show({
      message: `Added to ${nameOf(folderId)}`,
      duration: 6000,
      actions: <Button size="sm" variant="outline" tone="neutral" onClick={() => { if (last.current !== null) toaster.dismiss(last.current); go(locationOf(copy)); }}>Open</Button>,
    });
    last.current = shown;
  }, [toaster]);
}

/** The folder rows of an Add to list; a folder the item is already in is checked and can't be chosen. */
export function FolderRows({ id, added, onAdd }: { id: string; added: readonly string[]; onAdd: (id: string, folderId: string) => void }) {
  return <>{addTargets().map(target => {
    const done = added.includes(target);
    return <MenuItem key={target} icon={iconOfId(target)} disabled={done} trailing={done ? <CheckIcon aria-label="Added" /> : undefined}
      onClick={() => onAdd(id, target)}>{nameOf(target)}</MenuItem>;
  })}</>;
}

/* --- One card ------------------------------------------------------------------------------------------------------ */

/** ⌘-click or a middle click on a card opens it in a new tab, before the card's own click opens it here. */
function newTabFirst(event: MouseEvent<HTMLElement>) {
  if (!wantsNewTab(event)) return;
  event.preventDefault();
  event.stopPropagation();
  go(locationOf((event.currentTarget as HTMLElement).dataset.open!), { newTab: true });
}

/**
 * The draw context for one item: a photo kind's picture is the saved reference its `state.image` names. Made once per
 * item and the page's context (useMemo), so the memoised card keeps its props.
 */
function useItemDraw(id: string): DrawContext {
  const context = useDraw();
  const picture = element(id)?.state.image;
  return useMemo(() => picture === undefined ? context : { ...context, image: () => context.image(Number(picture)) }, [context, picture]);
}

const DiscoverCard = memo(function DiscoverCard({ id, onAdd, place }: { id: string; onAdd: (id: string, folderId: string) => void; place: CSSProperties }) {
  const item = useLibrary(s => itemOf(id, s));
  const added = useLibrary(s => addedTo(id, s), shallow);
  const context = useItemDraw(id);
  const open = useMemo(() => () => go(locationOf(id)), [id]);
  const [menu, setMenu] = useState<"add" | "more" | null>(null);
  const source = element(id);
  if (!item || !source) return null;
  const name = item.name;
  const ratio = (place as Record<string, number>)["--_r"];
  return (
    <div className="lib-card lib-card--flow" style={place}>
      <InView className="lib-card__hit">
        <div className="lib-feed__hit" data-open={id} onClickCapture={newTabFirst} onAuxClick={newTabFirst}>
          <ElementCard item={item} context={context} detail={source.by} onSelect={open} ratio={ratio} />
        </div>
      </InView>
      <span className="lib-feed__actions" data-open-menu={menu ? "" : undefined} data-added={added.length ? "" : undefined}>
        <Menu aria-label={`Add “${name}” to`} align="end" open={menu === "add"} onOpenChange={next => setMenu(next ? "add" : null)}
          trigger={<Button size="sm" variant="soft" tone="neutral" icon={added.length ? <CheckIcon /> : <FolderAddIcon />}>{added.length ? "Added" : "Add to"}</Button>}>
          {menu === "add" ? <FolderRows id={id} added={added} onAdd={onAdd} /> : null}
        </Menu>
        <Menu aria-label={`${name} actions`} align="end" open={menu === "more"} onOpenChange={next => setMenu(next ? "more" : null)} tooltip="More"
          trigger={<Button size="sm" variant="soft" tone="neutral" iconOnly icon={<MoreHorizontalIcon />} aria-label={`More for “${name}”`} />}>
          {menu === "more" ? <>
            <MenuItem onClick={open}>Open</MenuItem>
            <MenuItem onClick={() => go(locationOf(id), { newTab: true })}>Open in new tab</MenuItem>
            <MenuSeparator />
            <MenuSub label="Add to"><FolderRows id={id} added={added} onAdd={onAdd} /></MenuSub>
          </> : null}
        </Menu>
      </span>
    </div>
  );
});

/* --- The feed ------------------------------------------------------------------------------------------------------ */

/** Where each Library tab left Discover's scroll, for Back. */
const SCROLLED = new Map<string, number>();
/** The scroller a node scrolls in. */
function scrollerOf(node: Element | null): HTMLElement | null {
  for (let at = node?.parentElement ?? null; at; at = at.parentElement) {
    const { overflowY } = getComputedStyle(at);
    if (overflowY === "auto" || overflowY === "scroll") return at;
  }
  return null;
}

/**
 * Keeps the feed's scroll for its tab: arriving by Back or Forward returns to it; arriving by a link starts at the top.
 * The place is this history entry's (the tab and how many steps lie behind it, read as the feed mounts), saved as the
 * feed scrolls, so a move that has already changed the tab's history by the time the feed unmounts saves nothing wrong.
 * The return waits for the feed to be as tall as the place it returns to (its columns are measured after it mounts).
 */
function useKeptScroll(ref: { current: HTMLElement | null }, height: string | number) {
  const entry = useRef<{ key: string; restore: number | null } | null>(null);
  useLayoutEffect(() => {
    const scroller = scrollerOf(ref.current);
    const tab = selectCurrentTab(getLibrary());
    const key = `${tab.id}:${tab.back.length}`;
    // A step back or forward leaves history behind it on the other side; a link clears Forward.
    const kept = tab.forward.length > 0 ? SCROLLED.get(key) : undefined;
    entry.current = { key, restore: kept ?? null };
    if (!scroller) return;
    if (kept === undefined) { SCROLLED.delete(key); scroller.scrollTop = 0; }
    // Only while Discover is where the tab is: once a move has left it, a scroll is the next page's (or a reflow's).
    const save = () => {
      const at = getLibrary();
      if (entry.current?.restore === null && at.current === tab.id && selectCurrentTab(at).at.place === "discover") SCROLLED.set(key, scroller.scrollTop);
    };
    scroller.addEventListener("scroll", save, { passive: true });
    return () => scroller.removeEventListener("scroll", save);
  }, [ref]);
  useLayoutEffect(() => {
    const scroller = scrollerOf(ref.current), want = entry.current?.restore;
    if (!scroller || want === null || want === undefined) return;
    scroller.scrollTop = want;
    if (scroller.scrollTop >= want - 1 || scroller.scrollHeight - scroller.clientHeight >= want) entry.current!.restore = null;
  }, [ref, height]);
}

/** Each item's own shape, with its saved picture's ratio (the item's draw context); null until the saved pictures'
 *  sizes are read, when a photo's shape would be a guess (the gallery's Flow waits the same way, gallery.tsx
 *  `awaitsShape`), so the feed is placed once, never placed and then moved. */
function useShapes(): number[] | null {
  const context = useDraw();
  const items = useLibrary(s => DISCOVER_IDS.map(id => itemOf(id, s)), shallow);
  const waiting = context.ready === false && items.some(item => awaitsShape(item, context));
  const ratios = useMemo(() => items.map((item, index) => {
    if (!item) return 1;
    const picture = element(DISCOVER_IDS[index]!)?.state.image;
    const own = picture === undefined ? context : { ...context, image: () => context.image(Number(picture)), ratio: () => context.ratio?.(Number(picture)) };
    return shapeOf(item, own).ratio;
  }), [items, context]);
  return waiting ? null : ratios;
}

export const LibraryDiscover = memo(function LibraryDiscover() {
  const [ref, measure] = useFlowColumns("m");
  const onAdd = useAddTo();
  const ratios = useShapes();
  const placed = useMemo(() => ratios ? placeFlow(ratios, measure.cols) : null, [ratios, measure.cols]);
  useKeptScroll(ref, placed?.height ?? 0);
  return (
    <div ref={ref} className="studio-sections studio-feed lib-feed lib-gallery" data-mode="flow" data-size="m" style={{ "--_cols": measure.cols } as CSSProperties}>
      <section className="studio-section" aria-label="Work by others">
        {placed ? (
          <div className="lib-flow-box">
            <div className="lib-flow" style={{ blockSize: placed.height }}>
              {DISCOVER_IDS.map((id, index) => <DiscoverCard key={id} id={id} onAdd={onAdd} place={placed.places[index]!} />)}
            </div>
          </div>
        ) : <div className="lib-flow-box" aria-busy="true" />}
      </section>
    </div>
  );
});
