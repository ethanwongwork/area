/**
 * The Library's Sidebar (plan decision 3): the permanent nav (Home, Discover), the rule, then the file tree of every
 * folder, the elements in it and an element's variants as its layers. A row opens in the current tab; ⌘-click, a middle
 * click or the context menu's Open in new tab opens a new tab; the chevron alone folds and unfolds.
 *
 * Reads the store narrowly: the current place, the current row (an element, or the variant on its stage), the open
 * folders and the catalog's version. The tree's nodes are built once per catalog version (plain objects; each icon is
 * one shared element, kind-icons.tsx); Tree view draws only open branches' rows and re-renders only rows whose state
 * changed. A hover renders nothing: the plate is CSS, and a cut name's full text is set on the row as it is pointed at.
 */
import { Fragment, memo, useEffect, useMemo, useRef, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { Button, ContextMenu, Count, MenuItem, MenuSeparator, MenuSub, Nav, NavGroup, NavItem, ScrollArea, TreeView, useToaster, type ToasterApi, type TreeViewNode } from "@area/react";
import { CompassIcon, HomeIcon, MoveIcon, OpenIcon } from "@area/icons";
import { KIND } from "../element-kinds.ts";
import { SidebarList } from "../studio.tsx";
import { ROOT, allIn, element, folder, isElement, locationOf, nameOf, parentOf, pathOf, topFolders } from "./catalog.ts";
import { iconOfId } from "./kind-icons.tsx";
import { linkProps, wantsNewTab } from "./route.ts";
import { go, moveTo, selectLocation, setElementView, setExpanded, useCatalogVersion, useLibrary, type LibraryState } from "./store.ts";

const HOME = { place: "home" } as const, DISCOVER = { place: "discover" } as const;
const selectPlace = (s: LibraryState) => selectLocation(s).place;
/** The tree's current row: the variant on the stage when one is shown, else the open folder or element. */
const selectCurrentRow = (s: LibraryState) => {
  const at = selectLocation(s);
  if (at.place !== "folder" && at.place !== "element") return "";
  const shown = s.elementView.shown;
  return at.place === "element" && shown && variantOwner.get(shown) === at.id ? shown : at.id;
};
const selectExpanded = (s: LibraryState) => s.expanded as string[];

const THEMES = new Set(["Light", "Dark"]);
/** Kinds whose rows have no variant rows under them. */
const LEAF_KINDS = new Set(["icon"]);
/** A variant row's id → its element's id (the ids element-view.tsx `variantsOf` gives, so the stage finds it). */
const variantOwner = new Map<string, string>();

/**
 * An element's variants as child rows: the catalog's own when it lists them, else its kind's variant names less Light
 * and Dark, which are the system's setting, never variants (AGENTS.md), so a color or an illustration is a leaf; an icon is
 * always a leaf.
 */
function variantRows(id: string, icon: ReactNode): TreeViewNode[] | undefined {
  const base = element(id);
  // An icon is a leaf: its Outline, Filled and sizes are on its page, and 820 chevrons in a folder of icons read as noise
  // (2026-11-25).
  if (!base || LEAF_KINDS.has(base.kind)) return undefined;
  const rows = base.variants?.length
    ? base.variants.flatMap((seed, index) => THEMES.has(seed.name) ? [] : [{ id: `${id}:variant:${index}`, label: seed.name, icon }])
    : (KIND.get(base.kind)?.variants ?? []).filter(name => !THEMES.has(name)).map(name => ({ id: `${id}:variant:${name}`, label: name, icon }));
  for (const row of rows) variantOwner.set(row.id, id);
  return rows.length ? rows : undefined;
}

function treeOf(id: string): TreeViewNode {
  const entry = folder(id)!;
  return {
    id, label: entry.name, icon: iconOfId(id), trailing: <Count size="sm" count={allIn(id).length} max={9999} />,
    children: [
      ...entry.folders.map(treeOf),
      ...entry.elements.map(child => { const icon = iconOfId(child); return { id: child, label: nameOf(child), icon, children: variantRows(child, icon) }; }),
    ],
  };
}

/** Opens a row: a folder or an element, or an element with one of its variants on the stage. */
function open(id: string, newTab = false) {
  const owner = variantOwner.get(id);
  go(locationOf(owner ?? id), { newTab });
  if (owner) setElementView({ sub: "variants", shown: id });
}
const activate = (id: string) => open(id);

/** ⌘-click or a middle click on a tree row opens it in a new tab, before the tree's own click opens it here. */
function onTreeClick(event: MouseEvent<HTMLElement>) {
  if (!wantsNewTab(event)) return;
  const row = (event.target as Element).closest<HTMLElement>("[data-tree-id]");
  if (!row || (event.target as Element).closest(".area-tree-view__chevron")) return;
  event.preventDefault();
  event.stopPropagation();
  open(row.dataset.treeId!, true);
}

/** A row whose name is cut gets its full name as it is pointed at; one that fits has none. DOM only: no render. */
function onTreePointerOver(event: PointerEvent<HTMLElement>) {
  const row = (event.target as Element).closest<HTMLElement>('[role="treeitem"]');
  const label = row?.querySelector<HTMLElement>(".area-tree-view__label");
  if (!row || !label) return;
  if (label.scrollWidth > label.clientWidth + 1) { if (row.title !== label.textContent) row.title = label.textContent ?? ""; }
  else if (row.hasAttribute("title")) row.removeAttribute("title");
}

/**
 * The folders an element can move to, as two levels: each top folder, then its own folders, a group a top folder. A
 * deeper folder (a hue's ramp, an icon category) is reached by moving into its parent and on from there in the Canvas;
 * all 120 of Area's folders in one menu read as a wall (2026-11-25).
 */
function folderGroups(): string[][] {
  const groups: string[][] = [];
  for (const id of topFolders()) {
    const group = [id, ...(folder(id)?.folders ?? [])];
    const last = groups.at(-1);
    // Top folders with no folders of their own share one group.
    if (group.length === 1 && last && last.every(entry => topFolders().includes(entry))) last.push(id); else groups.push(group);
  }
  return groups;
}

/**
 * Moves an element and says where, with Open (as Add to system and Add to do). The row leaves its folder, so focus goes to
 * the tree's own Tab stop (the current row) rather than to the page.
 */
function moveElement(id: string, to: string, row: HTMLElement, toaster: ToasterApi) {
  const tree = row.closest<HTMLElement>('[role="tree"]');
  moveTo(id, to);
  requestAnimationFrame(() => tree?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]')?.focus());
  const shown = toaster.show({
    // The folder's path, not its name alone: Project one and References each hold a Screens. Gone after 6 s, as the
    // Library's other notices (it stayed until closed: final pass, 2026-11-25).
    message: `Moved to ${pathOf(to).filter(entry => entry !== ROOT).map(nameOf).join(" › ")}`,
    duration: 6000,
    actions: <Button size="sm" variant="outline" tone="neutral" onClick={() => { toaster.dismiss(shown); go(locationOf(id)); }}>Open</Button>,
  });
}

/** The context menu of the row it opened on: Open in new tab, and for an element, Move to. */
function rowMenu(row: HTMLElement, toaster: ToasterApi): ReactNode {
  const id = row.dataset.treeId!;
  const movable = isElement(id);
  return <>
    <MenuItem icon={<OpenIcon />} onClick={() => open(id, true)}>Open in new tab</MenuItem>
    {movable ? (
      <MenuSub icon={<MoveIcon />} label="Move to">
        {folderGroups().map((group, index) => (
          <Fragment key={group[0]}>
            {index ? <MenuSeparator /> : null}
            {group.map(choice => (
              <MenuItem key={choice} icon={iconOfId(choice)} disabled={parentOf(id) === choice} onClick={() => moveElement(id, choice, row, toaster)}>{nameOf(choice)}</MenuItem>
            ))}
          </Fragment>
        ))}
      </MenuSub>
    ) : null}
  </>;
}

const PlacesNav = memo(function PlacesNav() {
  const place = useLibrary(selectPlace);
  return (
    <SidebarList>
      <Nav aria-label="Library places">
        <NavGroup>
          <NavItem {...linkProps(HOME)} icon={<HomeIcon />} current={place === "home"}>Home</NavItem>
          <NavItem {...linkProps(DISCOVER)} icon={<CompassIcon />} current={place === "discover"}>Discover</NavItem>
        </NavGroup>
      </Nav>
    </SidebarList>
  );
});

const NO_TAB_STOP = { tabIndex: -1 } as const;

const FileTree = memo(function FileTree() {
  const version = useCatalogVersion();
  const toaster = useToaster();
  const currentRow = useLibrary(selectCurrentRow);
  const expanded = useLibrary(selectExpanded);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const items = useMemo(() => topFolders().map(treeOf), [version]);
  const selected = useMemo(() => currentRow ? [currentRow] : [], [currentRow]);
  const area = useRef<HTMLDivElement>(null);
  // The current row is brought into view when it changes (its folders are opened by the move itself, store `arrive`):
  // in the frame after the tree draws it, and only when it is out of view or under the pinned folders.
  useEffect(() => {
    if (!currentRow) return;
    const frame = requestAnimationFrame(() => {
      const row = area.current?.querySelector<HTMLElement>(`[role="treeitem"][data-tree-id="${CSS.escape(currentRow)}"]`);
      const viewport = area.current?.closest<HTMLElement>(".area-scroll-area__viewport") ?? area.current?.parentElement;
      if (!row || !viewport) return;
      const pins = area.current!.querySelector(".area-tree-view__pinned")?.childElementCount ?? 0;
      const box = row.getBoundingClientRect(), view = viewport.getBoundingClientRect();
      if (box.top < view.top + pins * box.height || box.bottom > view.bottom) row.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [currentRow]);
  return (
    // The tree is its own Tab stop (one, at its current row) and scrolls with the arrows, so the scroller is not one more.
    <ScrollArea className="studio-sidebar__scroll" viewportProps={NO_TAB_STOP}>
      <ContextMenu menuLabel="Row actions" itemSelector='[role="treeitem"]' menu={item => rowMenu(item as HTMLElement, toaster)}>
        <div ref={area} className="studio-sidebar__list studio-sidebar__workspace" onClickCapture={onTreeClick} onAuxClick={onTreeClick} onPointerOver={onTreePointerOver}>
          <TreeView aria-label="Library" className="studio-sidebar__tree" stickyBranches items={items} currentId={currentRow || undefined} selectedIds={selected}
            expandedIds={expanded} onExpandedChange={setExpanded} onActivate={activate} />
        </div>
      </ContextMenu>
    </ScrollArea>
  );
});

export const LibrarySidebar = memo(function LibrarySidebar() {
  return (
    <div className="studio-sidebar__split lib-sidebar">
      <PlacesNav />
      <FileTree />
    </div>
  );
});
