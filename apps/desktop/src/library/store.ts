/**
 * The Library's state: one external store, read through `useLibrary(selector)`, changed only by the actions below
 * (docs/research/companion-layer-2026-11-22/library-plan.md, "Store API", is this file's contract).
 *
 * A component subscribes to the slice it selects and re-renders only when that slice changes (Object.is, or the
 * `equal` it passes). Actions are plain functions, stable for ever, so they can be passed to memoised rows as is.
 *
 * The tabs, the view options, the tree's open folders and the owner's changes persist through storage.ts; the right
 * panel's "closed by the owner" is this session's only.
 */
import { useRef, useSyncExternalStore } from "react";
import { initialState, type ElementItem, type ElementState } from "../element-kit.tsx";
import type { SubId } from "../element-kinds.ts";
import type { SubEntry } from "../library-parts.tsx";
import { readStored, writeStored } from "../storage.ts";
import { AREA_ROOT, element, exists, folder as folderOf, isElement, isFolder, isWithin, pathOf, setCollections, setNames, setOverlay, type AddedElement, type Collection, type MadeFolder } from "./catalog.ts";
import type { LibraryElement, LibraryFile, Location, Status } from "./model.ts";

/* --- The state ---------------------------------------------------------------------------------------------------- */

/** How a folder shows (owner, 2026-12-01): Grid, every frame square; Waterfall, each frame at its content's shape;
 *  Explorer, every thing standalone with no frame, as a file manager shows files; List, a table. */
export type FolderMode = "grid" | "flow" | "explorer" | "list";
/** In containers (the cards) or standalone (each thing alone on the page, as large as its place allows). */
export type FolderShow = "contained" | "standalone" | "frames";
export type FolderCorner = "round" | "square";
/** How a folder's card shows what it holds: a collage of three apart, Area's folder, or a fanned stack. */
export type FolderLook = "collage" | "folder" | "stack";
/** xs (owner's container references, 2026-12-05): 48 tiles, the thing alone; s, m, l the frames' columns. */
export type FolderSize = "xs" | "s" | "m" | "l";
/** A frame's container (owner's container references, 2026-12-04): the raised surface with a faint edge, plain (its edge
 *  on hover), or the flat well. */
export type FolderContainer = "surface" | "plain" | "well";
/** Grid's frame shape: the whole frame square, or a 1:1 or 16:9 picture under the controls with the name under it. */
/** Grid's shape: the whole frame square, or its picture (the room under the controls) at 1:1, 5:4, 3:2 or 16:9. */
export type FolderShape = "auto" | "frame" | "square" | "five-four" | "three-two" | "wide";
/** A frame's controls: always along its top, or on hover over it. */
export type FolderControls = "always" | "hover";
export type ElementFace = "isolated" | "context" | "code";
export type PanelView = "design" | "files" | "chat";

/** One open tab: where it is and its own history. */
export interface LibraryTab { id: string; at: Location; back: Location[]; forward: Location[] }

export interface LibraryState {
  tabs: readonly LibraryTab[];
  /** The current tab's id. */
  current: string;
  /** The tree's open folders. */
  expanded: readonly string[];
  folderView: { mode: FolderMode; size: FolderSize; grouped: boolean; show: FolderShow; corner: FolderCorner; folders: FolderLook; container: FolderContainer; shape: FolderShape; controls: FolderControls };
  /** `fit`: the stage fits what it shows to its width, never past true size (a screen starts fitted, a button at 100%);
   *  `zoom` applies while `fit` is false. */
  elementView: { face: ElementFace; zoom: number; fit: boolean; full: boolean; sub: SubId; shown: string | null };
  /** `open`: opened by the owner (the toggle, Chat) until the location changes. `closedByOwner`: this session only. */
  panel: { open: boolean; view: PanelView; closedByOwner: boolean };
  /** Property changes not yet kept (the Keep bar shows while an element has one). */
  changes: Readonly<Record<string, ElementState>>;
  /** What Keep and Make current made an element's own state, over the catalog's. */
  kept: Readonly<Record<string, ElementState>>;
  /** Alternates the owner made, oldest first (after the catalog's). */
  alternates: Readonly<Record<string, readonly SubEntry[]>>;
  /** Versions the owner made, newest first (before the catalog's past). */
  versions: Readonly<Record<string, readonly SubEntry[]>>;
  /** Files the owner added to an element or a folder. */
  files: Readonly<Record<string, readonly LibraryFile[]>>;
  /** Element id → the name the owner gave it (Rename). */
  renamed: Readonly<Record<string, string>>;
  /** Element id → the folder it was moved to. */
  moved: Readonly<Record<string, string>>;
  /** Element id → the element and the folder it was added to. */
  added: Readonly<Record<string, AddedElement>>;
  /** Folder id → a folder the owner made (Add › New folder): its name and the folder holding it, in the order made. */
  made: Readonly<Record<string, MadeFolder>>;
  /** Elements, and folders the owner made, taken out of the tree (`remove`), oldest first; `restore` puts one back. */
  removed: readonly string[];
  /** Folders and elements opened, newest first, at most 24. */
  recent: readonly string[];
  /** Bumped whenever `moved` or `added` change the tree's shape (catalog.ts). */
  catalogVersion: number;
}

const HOME: Location = { place: "home" };
const RECENT_MAX = 24;
const HISTORY_MAX = 100;
const ZOOM_MIN = 0.25, ZOOM_MAX = 4;

let tabCount = 0;
const newId = () => `t${Date.now().toString(36)}${(tabCount++).toString(36)}`;
const homeTab = (): LibraryTab => ({ id: newId(), at: HOME, back: [], forward: [] });

/* --- Storage ------------------------------------------------------------------------------------------------------ */

/** The storage.ts names this store reads and writes. */
export const STORAGE_KEYS = { tabs: "libraryTabs", view: "libraryView", expanded: "libraryExpanded", changes: "libraryChanges" } as const;

const MODES: readonly FolderMode[] = ["grid", "flow", "explorer", "list"];
const SHOWS: readonly FolderShow[] = ["contained", "standalone", "frames"];
const CORNERS: readonly FolderCorner[] = ["round", "square"];
const LOOKS: readonly FolderLook[] = ["collage", "folder", "stack"];
const SIZES: readonly FolderSize[] = ["xs", "s", "m", "l"];
const CONTAINERS: readonly FolderContainer[] = ["surface", "plain", "well"];
const SHAPES: readonly FolderShape[] = ["auto", "frame", "square", "five-four", "three-two", "wide"];
const CONTROLS: readonly FolderControls[] = ["always", "hover"];
const FACES: readonly ElementFace[] = ["isolated", "context", "code"];
const PANEL_VIEWS: readonly PanelView[] = ["design", "files", "chat"];
const SUB_IDS: readonly SubId[] = ["variants", "alternates", "versions"];
const pick = <T,>(value: unknown, options: readonly T[], fallback: T): T => options.includes(value as T) ? value as T : fallback;
const record = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const isLocation = (value: unknown): value is Location => {
  const at = record(value);
  return at.place === "home" || at.place === "discover" || ((at.place === "folder" || at.place === "element") && typeof at.id === "string");
};
/** A stored location that still names something, else Home. */
const guard = (value: unknown): Location => isLocation(value) && exists(value) ? value : HOME;
const guardList = (value: unknown): Location[] => Array.isArray(value) ? value.filter(isLocation).filter(exists).slice(-HISTORY_MAX) : [];
/** Keeps a record's entries whose key `keep` accepts. */
const only = <T,>(value: unknown, keep: (key: string, entry: unknown) => boolean): Record<string, T> =>
  Object.fromEntries(Object.entries(record(value)).filter(([key, entry]) => keep(key, entry))) as Record<string, T>;

function load(): LibraryState {
  const changes = record(readStored<unknown>(STORAGE_KEYS.changes, {}));
  // Made folders are laid first: a stored move or addition may name one. Kept only while their holder is a folder.
  const made: Record<string, MadeFolder> = {};
  for (const [key, entry] of Object.entries(record(changes.made))) {
    const value = record(entry);
    if (typeof value.name === "string" && typeof value.parent === "string") made[key] = { name: value.name, parent: value.parent };
  }
  setOverlay({}, {}, made);
  const madeKept = only<MadeFolder>(made, key => isFolder(key));
  // Additions first: the overlay they make is what the other stored ids are checked against.
  const added = only<AddedElement>(changes.added, (key, entry) => {
    const value = record(entry);
    const item = record(value.element);
    return typeof value.folder === "string" && isFolder(value.folder) && item.id === key && typeof item.kind === "string" && typeof item.name === "string" && !isElement(key);
  });
  const moved = only<string>(changes.moved, (key, to) => typeof to === "string" && isFolder(to) && (isElement(key) || key in added));
  setOverlay(moved, added, madeKept);
  // Removals last: each names something the tree has with the moves and additions laid over it.
  const removed = Array.isArray(changes.removed) ? [...new Set(changes.removed.filter((id): id is string => typeof id === "string" && (isElement(id) || isFolder(id))))] : [];
  setOverlay(moved, added, madeKept, removed);
  const known = (key: string) => isElement(key) || isFolder(key);
  const states = (value: unknown) => only<ElementState>(value, (key, entry) => isElement(key) && typeof entry === "object" && entry !== null);
  const subs = (value: unknown) => only<SubEntry[]>(value, (key, entry) => isElement(key) && Array.isArray(entry));

  const stored = record(readStored<unknown>(STORAGE_KEYS.tabs, {}));
  const tabs: LibraryTab[] = (Array.isArray(stored.tabs) ? stored.tabs : []).map(entry => record(entry)).filter(entry => typeof entry.id === "string")
    .map(entry => ({ id: entry.id as string, at: guard(entry.at), back: guardList(entry.back), forward: guardList(entry.forward) }));
  const list = tabs.length ? tabs : [homeTab()];
  const view = record(readStored<unknown>(STORAGE_KEYS.view, {}));
  const folderView = record(view.folder), elementView = record(view.element);
  const zoom = Number(elementView.zoom);
  const expanded = readStored<unknown>(STORAGE_KEYS.expanded, null);
  return {
    tabs: list,
    current: list.some(tab => tab.id === stored.current) ? stored.current as string : list[0]!.id,
    expanded: Array.isArray(expanded) ? expanded.filter((id): id is string => typeof id === "string" && isFolder(id)) : [],
    // The Plain view became Standalone, a setting of every view (2026-11-29): a stored Plain opens as Grid, standalone.
    folderView: {
      mode: folderView.mode === "plain" ? "explorer" : pick(folderView.mode, MODES, "grid"), size: pick(folderView.size, SIZES, "m"), grouped: folderView.grouped !== false,
      show: folderView.mode === "plain" ? "standalone" : pick(folderView.show, SHOWS, "frames"), corner: pick(folderView.corner, CORNERS, "round"), folders: pick(folderView.folders, LOOKS, "collage"),
      container: pick(folderView.container, CONTAINERS, "surface"), shape: pick(folderView.shape, SHAPES, "auto") /* owner, 2026-12-04: the room 5:4 for elements, 16:9 for a view of folders */, controls: folderView.revealed === 2 ? pick(folderView.controls, CONTROLS, "always") : "always" /* owner's container references, 2026-12-05: every frame shows its controls along its head (it was on hover, audit A2); a choice kept before them starts at Always once */,
    },
    elementView: { face: pick(elementView.face, FACES, "isolated"), zoom: Number.isFinite(zoom) && zoom >= ZOOM_MIN && zoom <= ZOOM_MAX ? zoom : 1, fit: elementView.fit !== false, full: false /* audit A5, 2026-12-05: Full view is never kept between visits */, sub: pick(elementView.sub, SUB_IDS, "variants"), shown: null },
    panel: { open: false, view: pick(view.panel, PANEL_VIEWS, "design"), closedByOwner: false },
    changes: states(changes.changes),
    kept: states(changes.kept),
    alternates: subs(changes.alternates),
    versions: subs(changes.versions),
    files: only<LibraryFile[]>(changes.files, (key, entry) => known(key) && Array.isArray(entry)),
    renamed: only<string>(changes.renamed, (key, name) => isElement(key) && typeof name === "string" && name.trim() !== ""),
    moved,
    added,
    made: madeKept,
    removed,
    recent: Array.isArray(changes.recent) ? changes.recent.filter((id): id is string => typeof id === "string" && known(id)).slice(0, RECENT_MAX) : [],
    catalogVersion: 0,
  };
}

/** Writes what changed, a moment after the last change (storage.ts rewrites its whole entry). */
let pending: ReturnType<typeof setTimeout> | null = null;
let written: LibraryState | null = null;
function persist() {
  if (pending) return;
  pending = setTimeout(write, 250);
}
// A reload or a closed window inside the wait (or while a long render holds the timer back) keeps the last change.
if (typeof addEventListener === "function") addEventListener("pagehide", () => { if (pending) write(); });
/** Writes what changed since the last write. */
function write() {
  if (pending) clearTimeout(pending);
  pending = null;
  const now = state, last = written;
  written = now;
  if (!last || now.tabs !== last.tabs || now.current !== last.current) writeStored(STORAGE_KEYS.tabs, { tabs: now.tabs, current: now.current });
  if (!last || now.folderView !== last.folderView || now.elementView !== last.elementView || now.panel.view !== last.panel.view) {
    const { shown: _shown, full: _full, ...element } = now.elementView;
    writeStored(STORAGE_KEYS.view, { folder: { ...now.folderView, revealed: 2 }, element, panel: now.panel.view });
  }
  if (!last || now.expanded !== last.expanded) writeStored(STORAGE_KEYS.expanded, now.expanded);
  if (!last || now.changes !== last.changes || now.kept !== last.kept || now.alternates !== last.alternates || now.versions !== last.versions
    || now.files !== last.files || now.renamed !== last.renamed || now.moved !== last.moved || now.added !== last.added || now.made !== last.made || now.removed !== last.removed || now.recent !== last.recent) {
    writeStored(STORAGE_KEYS.changes, { changes: now.changes, kept: now.kept, alternates: now.alternates, versions: now.versions, files: now.files, renamed: now.renamed, moved: now.moved, added: now.added, made: now.made, removed: now.removed, recent: now.recent });
  }
}

/* --- The store ---------------------------------------------------------------------------------------------------- */

let state: LibraryState = load();
setNames(state.renamed);
written = state;
const listeners = new Set<() => void>();

/** The state now, outside React (an action's handler, a test). */
export const getLibrary = (): LibraryState => state;
export function subscribeLibrary(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function set(next: LibraryState) {
  if (next === state) return;
  if (next.moved !== state.moved || next.added !== state.added || next.made !== state.made || next.removed !== state.removed) {
    setOverlay(next.moved, next.added, next.made, next.removed);
    next = pruned({ ...next, catalogVersion: state.catalogVersion + 1 });
  }
  state = next;
  persist();
  for (const listener of [...listeners]) listener();
}
const update = (change: (current: LibraryState) => LibraryState) => set(change(state));
/** After the tree changes: a tab at something no longer there goes Home, its history and `recent` drop what is gone. */
function pruned(s: LibraryState): LibraryState {
  let changed = false;
  const tabs = s.tabs.map(tab => {
    const at = exists(tab.at) ? tab.at : HOME, back = tab.back.filter(exists), forward = tab.forward.filter(exists);
    if (at === tab.at && back.length === tab.back.length && forward.length === tab.forward.length) return tab;
    changed = true;
    return { ...tab, at, back, forward };
  });
  const recent = s.recent.filter(id => isElement(id) || isFolder(id));
  if (!changed && recent.length === s.recent.length) return s;
  return { ...s, tabs: changed ? tabs : s.tabs, recent: recent.length === s.recent.length ? s.recent : recent };
}

/**
 * The slice `selector` picks, re-rendering only when it changes. `equal` decides "changed" (Object.is by default;
 * `shallow` for a fresh array or object of stable parts).
 */
export function useLibrary<T>(selector: (state: LibraryState) => T, equal: (a: T, b: T) => boolean = Object.is): T {
  const memo = useRef<{ state: LibraryState; selector: (state: LibraryState) => T; value: T } | null>(null);
  const get = () => {
    const last = memo.current;
    if (last && last.state === state && last.selector === selector) return last.value;
    const value = selector(state);
    const kept = last && equal(last.value, value) ? last.value : value;
    memo.current = { state, selector, value: kept };
    return kept;
  };
  return useSyncExternalStore(subscribeLibrary, get, get);
}

/** Equal when both are arrays (or plain objects) with the same entries by Object.is. */
export function shallow<T>(a: T, b: T): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  const left = Object.entries(a), right = Object.entries(b);
  return left.length === right.length && left.every(([key, value]) => Object.is(value, (b as Record<string, unknown>)[key]));
}

/* --- Selectors ---------------------------------------------------------------------------------------------------- */

export const sameLocation = (a: Location, b: Location) => a.place === b.place && (a as { id?: string }).id === (b as { id?: string }).id;
export const selectCurrentTab = (s: LibraryState): LibraryTab => s.tabs.find(tab => tab.id === s.current) ?? s.tabs[0]!;
export const selectLocation = (s: LibraryState): Location => selectCurrentTab(s).at;
export const selectCanBack = (s: LibraryState) => selectCurrentTab(s).back.length > 0;
export const selectCanForward = (s: LibraryState) => selectCurrentTab(s).forward.length > 0;

/** The current tab's location. */
export const useLocation = () => useLibrary(selectLocation);
/** Bumps when an element is moved or added: redraw what shows the tree's shape. */
export const useCatalogVersion = () => useLibrary(s => s.catalogVersion);

// Per-id results are cached on the identity of what they are made from, so a selector returns the same object until it
// changes, and a memoised card keeps its props.
const stateCache = new Map<string, { base: LibraryElement | undefined; kept: ElementState | undefined; change: ElementState | undefined; value: ElementState }>();
/** An element's state as drawn now: its kind's initial state, the catalog's, what was kept, then unkept changes. */
export function stateOf(id: string, s: LibraryState = state): ElementState {
  const base = element(id), kept = s.kept[id], change = s.changes[id];
  const cached = stateCache.get(id);
  if (cached && cached.base === base && cached.kept === kept && cached.change === change) return cached.value;
  const value = { ...initialState(base?.kind ?? ""), ...base?.state, ...kept, ...change };
  stateCache.set(id, { base, kept, change, value });
  return value;
}
/** The state before unkept changes (what Reset returns to). */
const keptStateOf = (id: string, s: LibraryState): ElementState => { const base = element(id); return { ...initialState(base?.kind ?? ""), ...base?.state, ...s.kept[id] }; };

const itemCache = new Map<string, { base: LibraryElement; state: ElementState; value: ElementItem }>();
/** An element as the card draws it: id, kind, name and its current state. Undefined for an id that is no element. */
export function itemOf(id: string, s: LibraryState = state): ElementItem | undefined {
  const base = element(id);
  if (!base) return undefined;
  const current = stateOf(id, s);
  const cached = itemCache.get(id);
  const name = s.renamed[id] ?? base.name;
  if (cached && cached.base === base && cached.state === current && cached.value.name === name) return cached.value;
  const value: ElementItem = { id, kind: base.kind, name, state: current };
  itemCache.set(id, { base, state: current, value });
  return value;
}

const seededCache = new Map<string, { base: LibraryElement | undefined; alternates: readonly SubEntry[]; past: readonly SubEntry[] }>();
const seeded = (id: string) => {
  const base = element(id);
  const cached = seededCache.get(id);
  if (cached && cached.base === base) return cached;
  const start = { ...initialState(base?.kind ?? ""), ...base?.state };
  const value = {
    base,
    alternates: (base?.alternates ?? []).map((alt, index) => ({ id: `${id}:alt:${index}`, name: alt.name, state: { ...start, ...alt.state } })),
    past: (base?.past ?? []).map((past, index) => ({ id: `${id}:ver:${index}`, name: past.name, state: { ...start, ...past.state } })),
  };
  seededCache.set(id, value);
  return value;
};
const altCache = new Map<string, { seed: readonly SubEntry[]; own: readonly SubEntry[] | undefined; value: readonly SubEntry[] }>();
/** An element's alternates: the catalog's, then the owner's. */
export function alternatesOf(id: string, s: LibraryState = state): readonly SubEntry[] {
  const seed = seeded(id).alternates, own = s.alternates[id];
  const cached = altCache.get(id);
  if (cached && cached.seed === seed && cached.own === own) return cached.value;
  const value = own?.length ? [...seed, ...own] : seed;
  altCache.set(id, { seed, own, value });
  return value;
}
const verCache = new Map<string, { seed: readonly SubEntry[]; own: readonly SubEntry[] | undefined; value: readonly SubEntry[] }>();
/** An element's earlier versions, newest first: the owner's, then the catalog's past. */
export function versionsOf(id: string, s: LibraryState = state): readonly SubEntry[] {
  const seed = seeded(id).past, own = s.versions[id];
  const cached = verCache.get(id);
  if (cached && cached.seed === seed && cached.own === own) return cached.value;
  const value = own?.length ? [...own, ...seed] : seed;
  verCache.set(id, { seed, own, value });
  return value;
}
const NO_FILES: readonly LibraryFile[] = [];
const fileCache = new Map<string, { base: readonly LibraryFile[] | undefined; own: readonly LibraryFile[] | undefined; value: readonly LibraryFile[] }>();
/** An element's or a folder's files: the catalog's, then those the owner added. */
export function filesOf(id: string, s: LibraryState = state): readonly LibraryFile[] {
  const base = element(id)?.files ?? (isFolder(id) ? folderFiles(id) : undefined), own = s.files[id];
  const cached = fileCache.get(id);
  if (cached && cached.base === base && cached.own === own) return cached.value;
  const value = own?.length ? [...(base ?? []), ...own] : base ?? NO_FILES;
  fileCache.set(id, { base, own, value });
  return value;
}
const folderFiles = (id: string) => folderOf(id)?.files;

/** Whether an element has property changes not yet kept (the Keep bar). */
export const isChanged = (id: string, s: LibraryState = state) => id in s.changes;
/** In system (inside Area's folder) or In progress (anything else, and any alternate). */
export function statusOf(id: string): Status {
  if (id.includes(":alt:")) return "progress";
  return isWithin(id, AREA_ROOT) ? "system" : "progress";
}

/* --- Actions: tabs and history ------------------------------------------------------------------------------------ */

const withTab = (s: LibraryState, tab: LibraryTab): LibraryState => ({ ...s, tabs: s.tabs.map(entry => entry.id === tab.id ? tab : entry) });
/** What arriving at a location does besides moving: its folders open in the tree, it joins Recent, the stage clears. */
function arrive(s: LibraryState, at: Location): LibraryState {
  let next = s;
  if (at.place === "folder" || at.place === "element") {
    const ancestors = pathOf(at.id).slice(0, at.place === "folder" ? undefined : -1);
    const missing = ancestors.filter(id => !next.expanded.includes(id));
    if (missing.length) next = { ...next, expanded: [...next.expanded, ...missing] };
    if (next.recent[0] !== at.id) next = { ...next, recent: [at.id, ...next.recent.filter(id => id !== at.id)].slice(0, RECENT_MAX) };
  }
  if (next.elementView.shown !== null) next = { ...next, elementView: { ...next.elementView, shown: null } };
  // Each element opens fitted: a zoom chosen for a button is not a screen's.
  if (!next.elementView.fit) next = { ...next, elementView: { ...next.elementView, fit: true } };
  if (next.panel.open) next = { ...next, panel: { ...next.panel, open: false } };
  // Full view belongs to the element it was asked for (audit A5): anywhere else the Sidebar and the Inspector come back.
  if (next.elementView.full && at.place !== "element") next = { ...next, elementView: { ...next.elementView, full: false } };
  return next;
}

/**
 * Where a new tab opens while the Library is in the app's shell (owner, 2026-12-05: the Library joined to the app): the
 * app's own tab row (route.ts sets it), so ⌘-click opens an app tab. Unset, the Library keeps its own tabs (as before).
 */
let tabOpener: ((at: Location) => void) | null = null;
export function setTabOpener(open: ((at: Location) => void) | null) { tabOpener = open; }

/**
 * Opens a location: in the current tab as a new step of its history (the default), in place of the current step
 * (`replace`), or in a new tab after the current one (`newTab`, which becomes current).
 */
export function go(at: Location, options: { newTab?: boolean; replace?: boolean } = {}) {
  if (options.newTab && tabOpener) { tabOpener(at); return; }
  update(s => {
    const tab = selectCurrentTab(s);
    if (options.newTab) {
      const added: LibraryTab = { id: newId(), at, back: [], forward: [] };
      const index = s.tabs.indexOf(tab);
      return arrive({ ...s, tabs: [...s.tabs.slice(0, index + 1), added, ...s.tabs.slice(index + 1)], current: added.id }, at);
    }
    if (sameLocation(tab.at, at)) return s;
    const moved: LibraryTab = options.replace ? { ...tab, at } : { ...tab, at, back: [...tab.back, tab.at].slice(-HISTORY_MAX), forward: [] };
    return arrive(withTab(s, moved), at);
  });
}
/** Back one step in the current tab's history. */
export function back() {
  update(s => {
    const tab = selectCurrentTab(s);
    const to = tab.back[tab.back.length - 1];
    return to ? arrive(withTab(s, { ...tab, at: to, back: tab.back.slice(0, -1), forward: [...tab.forward, tab.at] }), to) : s;
  });
}
/** Forward one step in the current tab's history. */
export function forward() {
  update(s => {
    const tab = selectCurrentTab(s);
    const to = tab.forward[tab.forward.length - 1];
    return to ? arrive(withTab(s, { ...tab, at: to, forward: tab.forward.slice(0, -1), back: [...tab.back, tab.at] }), to) : s;
  });
}
/** Makes a tab current. */
export function selectTab(id: string) {
  update(s => s.current === id || !s.tabs.some(tab => tab.id === id) ? s : { ...s, current: id, elementView: { ...s.elementView, shown: null }, panel: { ...s.panel, open: false } });
}
/** Closes a tab; the one after it (or before it, at the end) becomes current. Closing the last leaves one tab at Home. */
export function closeTab(id: string) {
  update(s => {
    const index = s.tabs.findIndex(tab => tab.id === id);
    if (index < 0) return s;
    const tabs = s.tabs.filter(tab => tab.id !== id);
    if (!tabs.length) { const home = homeTab(); return { ...s, tabs: [home], current: home.id }; }
    return { ...s, tabs, current: s.current === id ? tabs[Math.min(index, tabs.length - 1)]!.id : s.current };
  });
}
/** Opens a new tab at Home, at the end, and makes it current. */
export function newTab() {
  update(s => { const home = homeTab(); return { ...s, tabs: [...s.tabs, home], current: home.id }; });
}

/* --- Actions: the tree and the views ------------------------------------------------------------------------------ */

/** The tree's open folders, as TreeView reports them. */
export function setExpanded(ids: readonly string[]) { update(s => shallow(s.expanded, ids) ? s : { ...s, expanded: [...ids] }); }
/** Opens or closes one folder in the tree. */
export function toggleExpanded(id: string, open = !state.expanded.includes(id)) {
  update(s => open === s.expanded.includes(id) ? s : { ...s, expanded: open ? [...s.expanded, id] : s.expanded.filter(entry => entry !== id) });
}
/** A folder's view options: mode, size, grouped by kind. */
export function setFolderView(change: Partial<LibraryState["folderView"]>) {
  update(s => shallow({ ...s.folderView, ...change }, s.folderView) ? s : { ...s, folderView: { ...s.folderView, ...change } });
}
/** An element's view options: face, zoom (clamped to 0.25–4), full view, the sub-element tab and the one shown on the stage. */
export function setElementView(change: Partial<LibraryState["elementView"]>) {
  update(s => {
    const next = { ...s.elementView, ...change };
    // A zoom chosen is a zoom shown: it leaves Fit unless the change says otherwise.
    if ("zoom" in change && !("fit" in change)) next.fit = false;
    next.zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next.zoom));
    // Another sub-element tab shows none of its cards on the stage.
    if (change.sub && change.sub !== s.elementView.sub && !("shown" in change)) next.shown = null;
    return shallow(next, s.elementView) ? s : { ...s, elementView: next };
  });
}

/* --- Actions: the right panel ------------------------------------------------------------------------------------- */

/** Opens the right panel (the header's toggle, a Chat action), on `view` if given. Clears "closed by the owner". */
export function openPanel(view?: PanelView) {
  update(s => ({ ...s, panel: { open: true, view: view ?? s.panel.view, closedByOwner: false } }));
}
/** The owner closed the right panel: it stays closed, even for elements with properties, for the rest of the session. */
export function closePanel() {
  update(s => !s.panel.open && s.panel.closedByOwner ? s : { ...s, panel: { ...s.panel, open: false, closedByOwner: true } });
}
/** The right panel's view. */
export function setPanelView(view: PanelView) { update(s => s.panel.view === view ? s : { ...s, panel: { ...s.panel, view } }); }

/* --- Actions: the owner's changes --------------------------------------------------------------------------------- */

const stamp = () => Date.now().toString(36);
const without = <T,>(all: Readonly<Record<string, T>>, id: string): Record<string, T> => { const next = { ...all }; delete next[id]; return next; };

/** Changes one property of an element (unkept until Keep, Keep as alternate or Reset). */
export function change(id: string, key: string, value: string) {
  update(s => s.changes[id]?.[key] === value ? s : { ...s, changes: { ...s.changes, [id]: { ...s.changes[id], [key]: value } } });
}
/** A property's key in words: `iconOnly` → "icon only". */
const words = (key: string) => key.replace(/^prop\./, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[-_.]+/g, " ").toLowerCase();
/** "a", "a and b", "a, b and c". */
const listed = (items: readonly string[]) => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
/** A version's name by what replaced it ("Before size change", "Before Alternate 2"), numbered when one is taken
 *  ("Before size change 2"), as Duplicate numbers its copies (docs/WRITING.md: plain words, the design's own). */
function versionName(id: string, s: LibraryState, what: string): string {
  const taken = new Set(versionsOf(id, s).map(entry => entry.name));
  const name = `Before ${what}`;
  let n = 2, named = name;
  while (taken.has(named)) named = `${name} ${n++}`;
  return named;
}
/** Keep: the current state becomes the element's own; the state before it is pushed onto its versions. */
export function keep(id: string) {
  update(s => {
    if (!s.changes[id]) return s;
    const changed = Object.keys(s.changes[id]!).map(words);
    const before: SubEntry = { id: `${id}:ver:${stamp()}`, name: versionName(id, s, changed.length ? `${listed(changed)} change` : "change"), state: keptStateOf(id, s) };
    return { ...s, kept: { ...s.kept, [id]: { ...s.kept[id], ...s.changes[id] } }, changes: without(s.changes, id), versions: { ...s.versions, [id]: [before, ...(s.versions[id] ?? [])] } };
  });
}
/** Keeps the current state as a new alternate ("Alternate n"), and drops the unkept changes. */
export function keepAsAlternate(id: string) {
  update(s => {
    const count = alternatesOf(id, s).length;
    const entry: SubEntry = { id: `${id}:alt:${stamp()}`, name: `Alternate ${count + 1}`, state: stateOf(id, s) };
    return { ...s, alternates: { ...s.alternates, [id]: [...(s.alternates[id] ?? []), entry] }, changes: without(s.changes, id) };
  });
}
/** Makes a sub-element (an alternate, a version) the element's state; the state before it is pushed onto its versions. */
export function makeCurrent(id: string, entry: SubEntry) {
  update(s => {
    // Named by what replaced it: an alternate by its name ("Before Alternate 2"), a version brought back by what it was
    // ("Before bringing back variant change"), never "Before Before …".
    const what = entry.name.startsWith("Before ") ? `bringing back ${entry.name.slice("Before ".length)}` : entry.name;
    const before: SubEntry = { id: `${id}:ver:${stamp()}`, name: versionName(id, s, what), state: stateOf(id, s) };
    return { ...s, kept: { ...s.kept, [id]: { ...entry.state } }, changes: without(s.changes, id), versions: { ...s.versions, [id]: [before, ...(s.versions[id] ?? [])] }, elementView: { ...s.elementView, shown: null } };
  });
}
/** Drops an element's unkept changes. */
export function reset(id: string) { update(s => s.changes[id] ? { ...s, changes: without(s.changes, id) } : s); }
/** Adds a file to an element or a folder (an untitled guideline when none is given); answers its id. */
export function addFile(id: string, file?: Omit<LibraryFile, "id">): string {
  const made: LibraryFile = { id: `${id}:file:${stamp()}${(fileCount++).toString(36)}`, ...(file ?? { kind: "guideline", name: "Untitled", meta: "Edited now" }) };
  update(s => ({ ...s, files: { ...s.files, [id]: [...(s.files[id] ?? []), made] } }));
  return made.id;
}
let fileCount = 0;
/** Renames a file the owner added to an element or a folder (a catalog's files keep their names). */
export function renameFile(ownerId: string, fileId: string, name: string) {
  const named = name.trim();
  update(s => {
    const list = s.files[ownerId];
    if (!named || !list?.some(file => file.id === fileId && file.name !== named)) return s;
    return { ...s, files: { ...s.files, [ownerId]: list.map(file => file.id === fileId ? { ...file, name: named } : file) } };
  });
}
/** Moves an element into a folder (Add to system moves it into one of Area's). */
/** Gives an element a name of its own (Rename); an empty name or the catalog's own goes back to the catalog's. */
/** The saved collections join References once the imagery library is read (catalog.ts `setCollections`). */
export function addCollections(collections: readonly Collection[]) {
  if (setCollections(collections)) update(s => ({ ...s, catalogVersion: s.catalogVersion + 1 }));
}

export function renameElement(elementId: string, name: string) {
  if (!isElement(elementId)) return;
  const next = name.trim();
  update(s => {
    const { [elementId]: _was, ...rest } = s.renamed;
    const renamed = !next || next === element(elementId)?.name ? rest : { ...rest, [elementId]: next };
    setNames(renamed);
    return { ...s, renamed, catalogVersion: s.catalogVersion + 1 };
  });
}
export function moveTo(elementId: string, folderId: string) {
  if (!isElement(elementId) || !isFolder(folderId)) return;
  update(s => s.moved[elementId] === folderId ? s : { ...s, moved: { ...s.moved, [elementId]: folderId } });
}
/**
 * Takes an element, or a folder the owner made with what it holds, out of the tree (Remove, Content 2026-11-25). No
 * question first: the caller shows a notice with Undo (`restore`). A tab at it goes Home; `recent` drops it. Removing
 * what is not there, a catalog's folder or a top folder does nothing.
 */
export function remove(id: string) {
  if (!(isElement(id) || (isFolder(id) && id in state.made))) return;
  update(s => s.removed.includes(id) ? s : { ...s, removed: [...s.removed, id] });
}
/** Puts a removed element or folder back where it was (Undo). */
export function restore(id: string) {
  update(s => s.removed.includes(id) ? { ...s, removed: s.removed.filter(entry => entry !== id) } : s);
}
/**
 * Makes a folder inside `parentId` (Add › New folder): "New folder", or "New folder 2", 3… when the name is taken there.
 * It opens in the tree; the location stays. Answers the new folder's id, or undefined when `parentId` is no folder.
 */
export function newFolder(parentId: string, name = "New folder"): string | undefined {
  const holder = folderOf(parentId);
  if (!holder) return undefined;
  const taken = new Set(holder.folders.map(id => folderOf(id)?.name));
  let named = name;
  for (let n = 2; taken.has(named); n++) named = `${name} ${n}`;
  let id = `${parentId}.folder-${stamp()}`;
  for (let n = 2; isFolder(id) || isElement(id); n++) id = `${parentId}.folder-${stamp()}-${n}`;
  update(s => ({ ...s, made: { ...s.made, [id]: { name: named, parent: parentId } }, expanded: s.expanded.includes(parentId) ? s.expanded : [...s.expanded, parentId] }));
  return id;
}
/**
 * Adds an element (from Discover) to a folder. It keeps its id unless the Library has that id, then gets a fresh one.
 * Answers the id it has in the Library.
 */
export function addToFolder(item: LibraryElement, folderId: string): string | undefined {
  if (!isFolder(folderId)) return undefined;
  let id = item.id;
  for (let n = 2; isElement(id) || isFolder(id) || id in state.added; n++) id = `${item.id}.${n}`;
  update(s => ({ ...s, added: { ...s.added, [id]: { element: { ...item, id }, folder: folderId } } }));
  return id;
}
