/**
 * The Library's tree (plan decision 3), in the app's Sidebar since 2026-12-05 (the Library joined to the app; on Home under
 * Projects, and as the Library tab's list): every folder, the elements in it and an element's variants as its layers. A row opens in the current tab; ⌘-click, a middle
 * click or the context menu's Open in new tab opens a new tab; the chevron alone folds and unfolds.
 *
 * Reads the store narrowly: the current place, the current row (an element, or the variant on its stage), the open
 * folders and the catalog's version. The tree's nodes are built once per catalog version (plain objects; each icon is
 * one shared element, kind-icons.tsx); Tree view draws only open branches' rows and re-renders only rows whose state
 * changed. A hover renders nothing: the plate is CSS, and a cut name's full text is set on the row as it is pointed at.
 */
import { Fragment, memo, useEffect, useMemo, useRef, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { Button, ContextMenu, MenuItem, MenuSeparator, MenuSub, TreeView, useToaster, type ToasterApi, type TreeViewNode } from "@area/react";
import { MoreHorizontalIcon, MoveIcon, OpenIcon } from "@area/icons";
import { KIND } from "../element-kinds.ts";
import { ROOT, element, folder, isElement, locationOf, nameOf, parentOf, pathOf, topFolders } from "./catalog.ts";
import { iconOfId } from "./kind-icons.tsx";
import { wantsNewTab } from "./route.ts";
import { go, moveTo, selectLocation, setElementView, setExpanded, useCatalogVersion, useLibrary, type LibraryState } from "./store.ts";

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

/**
 * A row's menu button (owner, 2026-12-07: "add some controls on the right side of the layer tree rows, like a 3 dot
 * menu"): one shared element for every row, as the icons are. It opens the row's own context menu under itself, so a
 * tree of thousands of rows holds one menu, not one each.
 */
function openRowMenu(event: MouseEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.closest('[role="treeitem"]')?.dispatchEvent(new globalThis.MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: box.left, clientY: box.bottom }));
}
const ROW_MENU = <Button size="sm" variant="ghost" tone="neutral" iconOnly icon={<MoreHorizontalIcon />} aria-label="Row actions" aria-haspopup="menu" tabIndex={-1} onClick={openRowMenu} />;

function treeOf(id: string): TreeViewNode {
  const entry = folder(id)!;
  return {
    // No counts (owner, 2026-12-07: "no need to show the counts for the layers panel"): a row is its icon and its name.
    id, label: entry.name, icon: iconOfId(id), actions: ROW_MENU,
    children: [
      ...entry.folders.map(treeOf),
      ...entry.elements.map(child => { const icon = iconOfId(child); return { id: child, label: nameOf(child), icon, actions: ROW_MENU, children: variantRows(child, icon) }; }),
    ],
  };
}

/**
 * What a row opens in the Library, for a list outside it (the app's Home): a variant row puts its variant on its element's
 * stage and names the element; any other row names itself.
 */
export function libraryItemOfRow(id: string): string {
  const owner = variantOwner.get(id);
  if (owner) setElementView({ sub: "variants", shown: id });
  return owner ?? id;
}

/** Opens a row: a folder or an element, or an element with one of its variants on the stage. */
function open(id: string, newTab = false) {
  const owner = variantOwner.get(id);
  go(locationOf(owner ?? id), { newTab });
  if (owner) setElementView({ sub: "variants", shown: id });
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
function moveElement(id: string, to: string, row: HTMLElement, toaster: ToasterApi, onOpen: (id: string) => void) {
  const tree = row.closest<HTMLElement>('[role="tree"]');
  moveTo(id, to);
  requestAnimationFrame(() => tree?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]')?.focus());
  const shown = toaster.show({
    // The folder's path, not its name alone: Project one and References each hold a Screens. Gone after 6 s, as the
    // Library's other notices (it stayed until closed: final pass, 2026-11-25).
    message: `Moved to ${pathOf(to).filter(entry => entry !== ROOT).map(nameOf).join(" › ")}`,
    duration: 6000,
    actions: <Button size="sm" variant="outline" tone="neutral" onClick={() => { toaster.dismiss(shown); onOpen(id); }}>Open</Button>,
  });
}

/** The context menu of the row it opened on: Open in new tab, and for an element, Move to. */
function rowMenu(row: HTMLElement, toaster: ToasterApi, onOpen: (id: string, newTab?: boolean) => void = open): ReactNode {
  const id = row.dataset.treeId!;
  const movable = isElement(id);
  return <>
    <MenuItem icon={<OpenIcon />} onClick={() => onOpen(id, true)}>Open in new tab</MenuItem>
    {movable ? (
      <MenuSub icon={<MoveIcon />} label="Move to">
        {folderGroups().map((group, index) => (
          <Fragment key={group[0]}>
            {index ? <MenuSeparator /> : null}
            {group.map(choice => (
              <MenuItem key={choice} icon={iconOfId(choice)} disabled={parentOf(id) === choice} onClick={() => moveElement(id, choice, row, toaster, onOpen)}>{nameOf(choice)}</MenuItem>
            ))}
          </Fragment>
        ))}
      </MenuSub>
    ) : null}
  </>;
}

/**
 * The Library's tree alone, without a scroller: the Library's own Sidebar holds it in one, and the app's Home lists it under
 * Projects (owner, 2026-12-05: the mock's folders are the Library's tree), in the Sidebar's one scroll. `onOpen` is where a
 * row goes; the Library's own opens it in its tabs. Folded and unfolded rows are the Library's, so both show the same tree.
 */
/** The rows whose name holds `query`, with the folders above them; every kept folder open. */
function filtered(nodes: readonly TreeViewNode[], query: string, open: string[]): TreeViewNode[] {
  const kept: TreeViewNode[] = [];
  for (const node of nodes) {
    const hit = String(node.label).toLowerCase().includes(query);
    const children = node.children ? filtered(node.children, query, open) : undefined;
    if (children?.length) { open.push(node.id); kept.push({ ...node, children }); }
    else if (hit) kept.push({ ...node, children: undefined });
  }
  return kept;
}

export const LibraryTree = memo(function LibraryTree({ onOpen = open, label = "Library", query = "" }: {
  onOpen?: (id: string, newTab?: boolean) => void; label?: string;
  /** Shows only the rows whose name holds it, and the folders above them (the list head's filter). */
  query?: string;
}) {
  const version = useCatalogVersion();
  const toaster = useToaster();
  const currentRow = useLibrary(selectCurrentRow);
  const expanded = useLibrary(selectExpanded);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const all = useMemo(() => topFolders().map(treeOf), [version]);
  const needle = query.trim().toLowerCase();
  const found = useMemo(() => { if (!needle) return null; const open: string[] = []; return { items: filtered(all, needle, open), open }; }, [all, needle]);
  const items = found?.items ?? all;
  // Away from the Library (Home), no row is current: the Library's open place isn't what the Canvas shows.
  const inLibrary = onOpen === open;
  const current = inLibrary ? currentRow : "";
  const selected = useMemo(() => current ? [current] : [], [current]);
  const area = useRef<HTMLDivElement>(null);
  // The current row is brought into view when it changes (its folders are opened by the move itself, store `arrive`):
  // in the frame after the tree draws it, and only when it is out of view or under the pinned folders.
  useEffect(() => {
    if (!current) return;
    const frame = requestAnimationFrame(() => {
      const row = area.current?.querySelector<HTMLElement>(`[role="treeitem"][data-tree-id="${CSS.escape(current)}"]`);
      const viewport = area.current?.closest<HTMLElement>(".area-scroll-area__viewport") ?? area.current?.parentElement;
      if (!row || !viewport) return;
      const pins = area.current!.querySelector(".area-tree-view__pinned")?.childElementCount ?? 0;
      const box = row.getBoundingClientRect(), view = viewport.getBoundingClientRect();
      if (box.top < view.top + pins * box.height || box.bottom > view.bottom) row.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [current]);
  // ⌘-click or a middle click on a row opens it in a new tab, before the tree's own click opens it here.
  const onNewTabClick = (event: MouseEvent<HTMLElement>) => {
    if (!wantsNewTab(event)) return;
    const row = (event.target as Element).closest<HTMLElement>("[data-tree-id]");
    if (!row || (event.target as Element).closest(".area-tree-view__chevron")) return;
    event.preventDefault();
    event.stopPropagation();
    onOpen(row.dataset.treeId!, true);
  };
  return (
    <ContextMenu menuLabel="Row actions" itemSelector='[role="treeitem"]' menu={item => rowMenu(item as HTMLElement, toaster, onOpen)}>
      <div ref={area} onClickCapture={onNewTabClick} onAuxClick={onNewTabClick} onPointerOver={onTreePointerOver}>
        <TreeView aria-label={label} className="studio-sidebar__tree" stickyBranches items={items} currentId={current || undefined} selectedIds={selected}
          expandedIds={found?.open ?? expanded} onExpandedChange={found ? undefined : setExpanded} onActivate={id => onOpen(id)} />
      </div>
    </ContextMenu>
  );
});
