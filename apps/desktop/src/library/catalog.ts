/**
 * The Library's one tree (docs/research/companion-layer-2026-11-22/library-plan.md, Store API): Area's folder
 * (catalog-area.ts) and the sample folders (catalog-sample.ts) under one root, "library", with the owner's changes on top
 * (an element moved to another folder, an element added from Discover).
 *
 * The base indexes are built once at import. The owner's changes are an overlay: `setOverlay` (called by the store
 * whenever they change) rebuilds only what they touch, and every lookup reads the current tree. A component that draws
 * the tree's shape subscribes to `catalogVersion` (store.ts `useCatalogVersion`) so it redraws when the overlay changes.
 *
 * No React and no store import: the store imports this, never the other way round.
 */
import { KIND } from "../element-kinds.ts";
import { AREA } from "./catalog-area.ts";
import { SAMPLES } from "./catalog-sample.ts";
import { EXAMPLES } from "./catalog-examples.ts";
import { DISCOVER, DISCOVER_ROOT } from "./catalog-discover.ts";
import type { Catalog, LibraryElement, LibraryFolder, Location } from "./model.ts";

/** The Library's root folder: its children are the top folders (Area, Project one, Campaign one, References, Context). */
export const ROOT = "library";
/** Area's folder: everything under it is In system (plan decision 9). */
export const AREA_ROOT = AREA.root;

/* --- The base: built once ----------------------------------------------------------------------------------------- */

const CATALOGS: readonly Catalog[] = [AREA, EXAMPLES, ...SAMPLES];
/**
 * The top folders the tree shows (owner, 2026-12-07: "keep the content so far very simple, using only what i have provided
 * from pinterest boards plus the current area design system"): Area and References. The sample folders (Examples, Project
 * one, Campaign one, Context) stay in the catalog, so a kept link to one still opens, but no list shows them.
 */
const SHOWN_ROOTS: ReadonlySet<string> = new Set([AREA.root, "references"]);
/**
 * Home's feed (owner's mock, 2026-12-07: one gallery under "Area"): Area's folders, then the saved boards, as one folder
 * no folder holds. It lists its members without becoming their parent: each stays in Area or References in the tree.
 */
export const FEED = "feed";
/**
 * Catalogs outside the tree (Discover's work by others, catalog-discover.ts): their items open as element pages and
 * their root is a folder no folder holds, so the Sidebar's tree never lists them. Their root opens its own place.
 */
const OUTSIDE: readonly Catalog[] = [DISCOVER];
const BASE_FOLDERS = new Map<string, LibraryFolder>();
const BASE_ELEMENTS = new Map<string, LibraryElement>();
BASE_FOLDERS.set(ROOT, { id: ROOT, name: "Library", kind: "folder", folders: CATALOGS.map(catalog => catalog.root).filter(root => SHOWN_ROOTS.has(root)), elements: [], files: [] });
for (const catalog of [...CATALOGS, ...OUTSIDE]) {
  for (const folder of catalog.folders) {
    if (BASE_FOLDERS.has(folder.id) || BASE_ELEMENTS.has(folder.id)) { console.warn(`[library] duplicate id ${folder.id} (folder in ${catalog.root})`); continue; }
    BASE_FOLDERS.set(folder.id, folder);
  }
  for (const element of catalog.elements) {
    if (BASE_FOLDERS.has(element.id) || BASE_ELEMENTS.has(element.id)) { console.warn(`[library] duplicate id ${element.id} (element in ${catalog.root})`); continue; }
    if (!KIND.has(element.kind)) { console.warn(`[library] ${element.id} has no kind ${element.kind}`); continue; }
    BASE_ELEMENTS.set(element.id, element);
  }
}
// A folder lists only what exists: a child another catalog already claimed, or a missing one, is dropped.
for (const [id, folder] of BASE_FOLDERS) {
  const folders = folder.folders.filter(child => BASE_FOLDERS.has(child) && child !== id);
  const elements = folder.elements.filter(child => BASE_ELEMENTS.has(child));
  if (folders.length !== folder.folders.length || elements.length !== folder.elements.length) BASE_FOLDERS.set(id, { ...folder, folders, elements });
}

/** Sets the feed from what Area and References hold now. Last in the map, so it is never read as a member's parent. */
function setFeed() {
  BASE_FOLDERS.delete(FEED);
  const members = [...SHOWN_ROOTS].flatMap(root => BASE_FOLDERS.get(root)?.folders ?? []);
  BASE_FOLDERS.set(FEED, { id: FEED, name: "Area", kind: "folder", folders: members, elements: [], files: [] });
}
setFeed();

/* --- The tree with the overlay ------------------------------------------------------------------------------------ */

/** An element added to a folder (from Discover, or a copy). */
export interface AddedElement { element: LibraryElement; folder: string }
/** A folder the owner made (Add › New folder): its name and the folder holding it. */
export interface MadeFolder { name: string; parent: string }
const EMPTY_MADE: Readonly<Record<string, MadeFolder>> = {};

interface Tree {
  folders: ReadonlyMap<string, LibraryFolder>;
  elements: ReadonlyMap<string, LibraryElement>;
  parent: ReadonlyMap<string, string>;
  /** allIn, memoised per folder for this tree. */
  all: Map<string, readonly string[]>;
}

const EMPTY_REMOVED: readonly string[] = [];

function build(moved: Readonly<Record<string, string>>, added: Readonly<Record<string, AddedElement>>, made: Readonly<Record<string, MadeFolder>> = EMPTY_MADE, removed: readonly string[] = EMPTY_REMOVED): Tree {
  const folders = new Map(BASE_FOLDERS);
  const elements = new Map(BASE_ELEMENTS);
  const parent = new Map<string, string>();
  for (const folder of BASE_FOLDERS.values()) for (const child of [...folder.folders, ...folder.elements]) if (!parent.has(child)) parent.set(child, folder.id);
  const edit = (id: string) => { const folder = folders.get(id)!; const copy = { ...folder, folders: [...folder.folders], elements: [...folder.elements] }; folders.set(id, copy); return copy; };
  const edited = new Set<string>();
  const writable = (id: string) => { if (!edited.has(id)) { edited.add(id); return edit(id); } return folders.get(id)!; };
  // Made folders first, in the order they were made (one may hold another), so elements can be added or moved into them.
  for (const [id, { name, parent: holder }] of Object.entries(made)) {
    if (!folders.has(holder) || folders.has(id) || elements.has(id)) continue;
    folders.set(id, { id, name, kind: "folder", folders: [], elements: [], files: [] });
    edited.add(id);
    writable(holder).folders.push(id);
    parent.set(id, holder);
  }
  for (const { element, folder } of Object.values(added)) {
    if (!folders.has(folder) || elements.has(element.id) || folders.has(element.id) || !KIND.has(element.kind)) continue;
    elements.set(element.id, element);
    writable(folder).elements.push(element.id);
    parent.set(element.id, folder);
  }
  for (const [id, to] of Object.entries(moved)) {
    const from = parent.get(id);
    if (!elements.has(id) || !folders.has(to) || !from || from === to) continue;
    const old = writable(from);
    old.elements.splice(old.elements.indexOf(id), 1);
    writable(to).elements.push(id);
    parent.set(id, to);
  }
  // Removed (store.ts `remove`): an element, or a folder with all it holds, leaves its folder and the tree. The Library's
  // root and its top folders stay.
  const drop = (id: string) => {
    const folder = folders.get(id);
    if (folder) { for (const child of [...folder.folders, ...folder.elements]) drop(child); folders.delete(id); } else elements.delete(id);
    parent.delete(id);
  };
  for (const id of removed) {
    const from = parent.get(id);
    if (!from || from === ROOT || (!elements.has(id) && !folders.has(id))) continue;
    const holder = writable(from);
    if (elements.has(id)) holder.elements.splice(holder.elements.indexOf(id), 1); else holder.folders.splice(holder.folders.indexOf(id), 1);
    drop(id);
  }
  return { folders, elements, parent, all: new Map() };
}

const EMPTY_MOVED: Readonly<Record<string, string>> = {};
const EMPTY_ADDED: Readonly<Record<string, AddedElement>> = {};
let overlay = { moved: EMPTY_MOVED, added: EMPTY_ADDED, made: EMPTY_MADE, removed: EMPTY_REMOVED };
let tree = build(EMPTY_MOVED, EMPTY_ADDED);

/** Lays the owner's moves, additions, made folders and removals over the base. Cheap when nothing changed (the same objects). */
export function setOverlay(moved: Readonly<Record<string, string>>, added: Readonly<Record<string, AddedElement>>, made: Readonly<Record<string, MadeFolder>> = overlay.made, removed: readonly string[] = overlay.removed) {
  if (moved === overlay.moved && added === overlay.added && made === overlay.made && removed === overlay.removed) return;
  overlay = { moved, added, made, removed };
  tree = build(moved, added, made, removed);
}

/* --- The saved collections ------------------------------------------------------------------------------------- */

/** One saved collection (the Pinterest board's sections, pages/imagery.tsx `library.json`): its pins, each a picture by
 *  its index in the imagery library. */
export interface Collection { id: string; name: string; pins: readonly { id: string; index: number; name: string; keywords: string[] }[] }
/** Where the collections go: References, before its sample boards; its sample photographs give way to them. */
const COLLECTIONS_IN = "references";
let collected = false;

/**
 * Puts the saved collections in References (owner, 2026-12-04: "use the content from the pinterest collections"), once,
 * when the imagery library has been read: a board per collection, each pin a photo. They are read from the app's own
 * data folder, never the repository, so they join the base after it is built and the tree is rebuilt with the overlay.
 */
export function setCollections(collections: readonly Collection[]): boolean {
  const holder = BASE_FOLDERS.get(COLLECTIONS_IN);
  if (collected || !holder || !collections.length) return false;
  collected = true;
  const ids: string[] = [];
  for (const collection of collections) {
    const id = `col.${collection.id}`;
    if (BASE_FOLDERS.has(id) || BASE_ELEMENTS.has(id)) continue;
    const elements: string[] = [];
    for (const pin of collection.pins) {
      const pinId = `pin.${pin.id}`;
      if (BASE_FOLDERS.has(pinId) || BASE_ELEMENTS.has(pinId)) continue;
      BASE_ELEMENTS.set(pinId, { id: pinId, kind: "photo", name: pin.name, state: { image: String(pin.index) }, files: [], keywords: pin.keywords });
      elements.push(pinId);
    }
    BASE_FOLDERS.set(id, { id, name: collection.name, kind: "board", folders: [], elements, files: [] });
    ids.push(id);
  }
  // The owner's boards alone (2026-12-07): the sample boards made up beside them are left out.
  BASE_FOLDERS.set(COLLECTIONS_IN, { ...holder, folders: ids, elements: [] });
  setFeed();
  tree = build(overlay.moved, overlay.added, overlay.made, overlay.removed);
  return true;
}

/* --- Lookups ------------------------------------------------------------------------------------------------------ */

export const folder = (id: string): LibraryFolder | undefined => tree.folders.get(id);
export const element = (id: string): LibraryElement | undefined => tree.elements.get(id);
export const isFolder = (id: string) => tree.folders.has(id);
export const isElement = (id: string) => tree.elements.has(id);
/** A folder's or an element's name; the id when it names neither. */
/** Names the owner gave elements (Rename, store.ts `renamed`), over the catalog's. */
let names: Readonly<Record<string, string>> = {};
export function setNames(next: Readonly<Record<string, string>>) { names = next; }
export const nameOf = (id: string): string => tree.folders.get(id)?.name ?? names[id] ?? tree.elements.get(id)?.name ?? id;
/** The folder holding a folder or an element; undefined for the root and for unknown ids. */
export const parentOf = (id: string): string | undefined => tree.parent.get(id);
/** The ids from the root to `id`, both included: ["library", "area", "area.components", "button"]. Empty for unknown ids. */
export function pathOf(id: string): string[] {
  if (!tree.folders.has(id) && !tree.elements.has(id)) return [];
  const path = [id];
  for (let at = tree.parent.get(id); at; at = tree.parent.get(at)) path.unshift(at);
  return path;
}
/** A folder's folders, then its elements: one level. */
export const childrenOf = (id: string): string[] => { const entry = tree.folders.get(id); return entry ? [...entry.folders, ...entry.elements] : []; };
/** Every element a folder holds, its folders' too, in tree order. Memoised per folder until the overlay changes. */
export function allIn(id: string): readonly string[] {
  const cached = tree.all.get(id);
  if (cached) return cached;
  const entry = tree.folders.get(id);
  const list = entry ? [...entry.elements, ...entry.folders.flatMap(child => allIn(child))] : [];
  tree.all.set(id, list);
  return list;
}
/** The top folders, in the tree's order. */
export const topFolders = (): readonly string[] => tree.folders.get(ROOT)!.folders;
/** Whether `id` is inside `ancestor` (or is it). */
export function isWithin(id: string, ancestor: string): boolean {
  for (let at: string | undefined = id; at; at = tree.parent.get(at)) if (at === ancestor) return true;
  return false;
}
/** Where an id opens: its folder or its element page; Home for an id the Library doesn't have. */
export const locationOf = (id: string): Location =>
  id === DISCOVER_ROOT ? { place: "discover" } : tree.folders.has(id) ? { place: "folder", id } : tree.elements.has(id) ? { place: "element", id } : { place: "home" };
/** Whether a location still names something (a stored tab after the catalog changed). */
export const exists = (location: Location): boolean =>
  location.place === "home" || location.place === "discover" || (location.place === "folder" ? tree.folders.has(location.id) : tree.elements.has(location.id));
/** A location's name: Home, Discover, or its folder's or element's. */
export const nameOfLocation = (at: Location): string => at.place === "home" ? "Home" : at.place === "discover" ? "Discover" : nameOf(at.id);
