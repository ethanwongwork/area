/**
 * The Library's data model (docs/research/companion-layer-2026-11-22/library-plan.md): folders hold folders, elements and
 * files; an element is one visual thing of a kind (src/element-kinds.ts) with a state its kind's drawing reads
 * (src/element-kit.tsx `DRAWINGS`); a file is a document kept beside an element or a folder.
 *
 * Pure types. A catalog is plain data, cheap to build at import: nothing here mounts or loads a drawing.
 */
import type { ElementItem, ElementState } from "../element-kit.tsx";

/** What a folder is: a system (Area), a project, a campaign, a board of references, context for agents, or a plain folder. */
export type FolderKind = "system" | "project" | "campaign" | "board" | "context" | "folder";

/**
 * A file on an element or a folder. `kind` is a file kind in src/element-kinds.ts (guideline, research, data, code,
 * instructions, brief, link). `path` is where it lives in the repository when it is a real file; `load` reads its text
 * on demand, so a catalog never carries document bodies.
 */
export interface LibraryFile {
  id: string;
  kind: string;
  name: string;
  /** One fact: "Edited today", "12 rows". */
  meta: string;
  path?: string;
  language?: string;
  load?: () => Promise<string>;
}

/** A sub-element as the catalog seeds it: a name and the state that differs from its element's. */
export interface SubSeed { name: string; state: ElementState }

/** One visual thing. Its id is unique across every catalog, stable, and safe in a URL hash (`[a-z0-9._:-]`). */
export interface LibraryElement extends ElementItem {
  files: LibraryFile[];
  /** The forms it ships in, when the source lists them (a family's tiles). Without it, the kind's variant names are used. */
  variants?: SubSeed[];
  /** Designs being tried. */
  alternates?: SubSeed[];
  /** Its past, newest first. */
  past?: SubSeed[];
  /** Words search matches beside the name. */
  keywords?: string[];
  /** Who made it, for work by others (Discover). */
  by?: string;
}

export interface LibraryFolder {
  id: string;
  name: string;
  kind: FolderKind;
  folders: string[];
  elements: string[];
  files: LibraryFile[];
  /** A custom cover (owner, 2026-12-01): one of its elements drawn as its thumbnail, square or 16:9. Without one, a folder
   *  shows Area's folder figure in Frames, or its collage, folder or stack. */
  cover?: { element: string; ratio: "square" | "wide" };
}

/** A tree of folders and the elements in them. `root` is the id of its top folder. */
export interface Catalog {
  root: string;
  folders: LibraryFolder[];
  elements: LibraryElement[];
}

/** In Area's folder, or still being worked on (anything outside it, and any alternate). */
export type Status = "system" | "progress";

/** Where a tab is. */
export type Location =
  | { place: "home" }
  | { place: "discover" }
  | { place: "folder"; id: string }
  | { place: "element"; id: string };
