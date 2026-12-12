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

/*
 * The owner's container references (2026-12-05, "use the exact content that is in them"): one element of each container
 * the references draw, first in the folder, with the references' own values (the colour, the palette's five, the icons,
 * the changelog, the slider, the wordmark) and the references' pictures from the owner's saved board (`image`, an index
 * of it). Two have no picture on the board and stand in with one of its own: the illustration and the cover.
 */
const CONTAINERS: Array<[string, string, string, Record<string, string>]> = [
  ["ex.c.component", "component", "Slider", { family: "slider", tile: "end-labels", demo: "SliderEndLabelsBar", "prop.label": "Density" }],
  ["ex.c.color", "color", "Steel blue", { hex: "#5C97B9" }],
  ["ex.c.doc", "guideline", "Changelog", { title: "0.83", notes: [
    "- Fix buffer over-read for Zip64 extra fields",
    "- Support sync flushes (Z_SYNC_FLUSH in zlib)",
    "  - Allows for immediate decompression of all pushed bytes",
    "  - Enables DEFLATE stream concatenation",
    "- Fix zip/zipSync when using cross-realm Uint8Array",
    "- Improve Zip64 support for streamed or undersized archives",
  ].join("\n") }],
  ["ex.c.glyphs", "typeface", "Area Serif", { face: "area-serif" }],
  ["ex.c.icons", "icon-set", "Everyday", { icons: "signature,move,gamepad,leaf,car,wallet,usb,save,megaphone" }],
  ["ex.c.illustration", "illustration", "Classroom", { image: "26" }],
  ["ex.c.image", "photo", "Hand", { image: "107" }],
  ["ex.c.misc", "logo", "Wordmark", { text: "area™", face: "area-serif", ink: "#003e8f", weight: "600" }],
  ["ex.c.palette", "palette", "Harbour", { colors: "#5C97B9,#E3DFDE,#F54C48,#59B7F6,#AFECB7" }],
  ["ex.c.ui", "screen", "Workspace", {}],
];
for (const [id, kind, name, state] of CONTAINERS) { elements.push({ id, kind, name, state, files: [] }); root.elements.push(id); }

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
/* The references' project (a collage of its four pictures) and thumbnail cover (a picture of its own over its room). */
sub("ex.c.project", "Project", undefined, [
  ["ex.c.project.1", "photo", "Wave", { image: "10" }], ["ex.c.project.2", "photo", "Gummo", { image: "184" }],
  ["ex.c.project.3", "photo", "Umbrellas", { image: "47" }], ["ex.c.project.4", "photo", "Card", { image: "97" }],
]);
sub("ex.c.cover", "Cover", { element: "ex.c.cover.1", ratio: "wide" }, [
  ["ex.c.cover.1", "photo", "Arches", { image: "575" }], ["ex.c.cover.2", "photo", "Wave", { image: "10" }],
  ["ex.c.cover.3", "photo", "Hand", { image: "107" }],
]);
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
