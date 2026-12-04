/**
 * Examples (owner, 2026-12-01: "a new project that's a peer to area called examples, which shows an example of every
 * type of visual item in these new frames"): one top folder beside Area holding one element of every kind
 * (element-kinds.ts) and a run of small things (icons, letters, symbols) for the small frames, all in the folder itself, so
 * the folder's view groups them by kind in the kinds' own order. Each element draws its kind's own example (element-kit.tsx `initial`), so the folder is
 * a specimen of every card the Library can show.
 *
 * Ids are prefixed `ex.` so they never meet another catalog's.
 */
import { GROUPS, KINDS } from "../element-kinds.ts";
import { ICON_NAMES } from "../element-kit.tsx";
import type { Catalog, LibraryElement, LibraryFolder } from "./model.ts";

const root: LibraryFolder = { id: "examples", name: "Examples", kind: "project", folders: [], elements: [], files: [] };
const folders: LibraryFolder[] = [root];
const elements: LibraryElement[] = [];

for (const group of GROUPS) {
  const kinds = KINDS.filter(kind => kind.group === group.id);
  if (!kinds.length) continue;
  for (const kind of kinds) {
    const id = `ex.${kind.id}`;
    elements.push({ id, kind: kind.id, name: kind.name, state: {}, files: [] });
    root.elements.push(id);
  }
}

/* Small things, for the small frames: a run of icons, a face's letters and a few symbols. */
const add = (id: string, kind: string, name: string, state: Record<string, string>) => { elements.push({ id, kind, name, state, files: [] }); root.elements.push(id); };
for (const icon of ICON_NAMES.slice(0, 32)) add(`ex.icon.${icon}`, "icon", icon[0]!.toUpperCase() + icon.slice(1).replace(/-/g, " "), { icon });
for (const char of "AaBbGgQqRr&?!@") add(`ex.glyph.${char.codePointAt(0)}`, "glyph", char, { char });
for (const char of "✦★✓→♥☀") add(`ex.emoji.${char.codePointAt(0)}`, "emoji", char, { char });

/* Folders, to show covers (owner, 2026-12-01: "show folders and custom thumbnail covers either 1:1 AR or 16:9 AR"): two
   with a 16:9 cover, one square, one with none (Area's folder figure). */
const sub = (id: string, name: string, cover: LibraryFolder["cover"], items: Array<[string, string, string, Record<string, string>]>) => {
  const entry: LibraryFolder = { id, name, kind: "folder", folders: [], elements: [], files: [], ...(cover ? { cover } : {}) };
  for (const [child, kind, label, state] of items) { elements.push({ id: child, kind, name: label, state, files: [] }); entry.elements.push(child); }
  folders.push(entry);
  root.folders.push(id);
};
sub("ex.f.photos", "Photography", { element: "ex.f.photos.1", ratio: "wide" }, [
  ["ex.f.photos.1", "photo", "Studio", { image: "3" }], ["ex.f.photos.2", "photo", "Field", { image: "7" }],
  ["ex.f.photos.3", "photo", "Detail", { image: "11" }], ["ex.f.photos.4", "photo", "Portrait", { image: "19" }],
]);
sub("ex.f.screens", "Screens", { element: "ex.f.screens.1", ratio: "wide" }, [
  ["ex.f.screens.1", "screen", "Home", {}], ["ex.f.screens.2", "phone", "Home, phone", {}], ["ex.f.screens.3", "page", "Pricing", {}],
]);
sub("ex.f.brand", "Brand", { element: "ex.f.brand.1", ratio: "square" }, [
  ["ex.f.brand.1", "app-icon", "App icon", {}], ["ex.f.brand.2", "logo", "Logo", {}], ["ex.f.brand.3", "color", "Brand blue", {}],
]);
sub("ex.f.drafts", "Drafts", undefined, [
  ["ex.f.drafts.1", "poster", "Poster", { image: "14" }], ["ex.f.drafts.2", "social", "Social post", { image: "15" }],
]);

export const EXAMPLES: Catalog = { root: "examples", folders, elements };
