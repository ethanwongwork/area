/**
 * Every kind of element a Library can hold (owner, 2026-11-23: "come up with a list of all the different elements there
 * can possibly be … components, logos, icons, typography, color, etc should all have their own container style … i dont
 * want there to be too many custom sizes/container variations"). One list, read by Labs › Elements (every container) and
 * Labs › Library (the file manager); docs/research/companion-layer-2026-11-22/elements.md states the rules.
 *
 * Each kind is drawn in one card, which has a single anatomy: a frame, and under it the name with one fact. Kinds differ
 * in two ways only:
 *   size      cell (a 64 square in a sheet, nameless until hovered: icons, glyphs, emoji),
 *             card (square, every kind not listed under the other two sizes),
 *             wide (16:9: anything laid out as a window, a page or a timeline).
 *   contents  what fills the frame, one of nine (CONTENTS), each a rule the Design card or Asset card already places.
 *
 * Every element holds the same three sub-elements, Variants, Alternates and Versions, and the same kinds of file. A
 * kind only says what its variants usually are.
 *
 * Pure data: no React, so a check or a doc can read it.
 */

export type ElementSize = "cell" | "card" | "wide";

/** What fills a card's frame. Each is one placement rule (Design card's kinds, Asset card's media and mosaic). */
export type ElementContents = "paint" | "part" | "mark" | "steps" | "sample" | "media" | "group" | "screen" | "page";

export const CONTENTS: ReadonlyArray<{ id: ElementContents; name: string; rule: string; placed: string }> = [
  { id: "paint", name: "Paint", rule: "The frame is the color, a gradient or a texture's tile: no margin.", placed: "Design card, color" },
  { id: "part", name: "Part", rule: "Live UI at its true size, centred in a tenth's margin; held at 50% and cropped when it is larger.", placed: "Design card, part" },
  { id: "mark", name: "Mark", rule: "One vector mark at a whole multiple of its size (1× to 4×), centred.", placed: "Design card, icon" },
  { id: "steps", name: "Steps", rule: "A scale's steps in one row, each the same width, at true size.", placed: "Design card, part" },
  { id: "sample", name: "Sample", rule: "Words set in the type itself, from the start, cropped at the end.", placed: "Design card, part (start)" },
  { id: "media", name: "Media", rule: "A picture or a video covering the frame; a poster or a logo sheet kept whole.", placed: "Asset card, cover or contain" },
  { id: "group", name: "Group", rule: "What it holds: its first four members two by two, or a folder with its count.", placed: "Asset card, mosaic" },
  { id: "screen", name: "Screen", rule: "A window, a page or a phone at true size, always whole, in a twentieth's margin.", placed: "Design card, screen or phone" },
  { id: "page", name: "Page", rule: "A document's first lines, its real words, at reading size from the top.", placed: "Design card, part (top)" },
];

export type ElementGroup = "color" | "type" | "foundations" | "marks" | "imagery" | "components" | "screens" | "marketing" | "words" | "files" | "folders";

export const GROUPS: ReadonlyArray<{ id: ElementGroup; name: string }> = [
  { id: "color", name: "Color" },
  { id: "type", name: "Type" },
  { id: "foundations", name: "Foundations" },
  { id: "marks", name: "Icons and logos" },
  { id: "imagery", name: "Imagery" },
  { id: "components", name: "Components" },
  { id: "screens", name: "Screens" },
  { id: "marketing", name: "Marketing" },
  { id: "words", name: "Words" },
  { id: "files", name: "Files" },
  { id: "folders", name: "Folders" },
];

/** How an element is kept, so it stays a live vector or code item: what an agent edits. */
export type ElementSource = "token" | "font" | "svg" | "react" | "image" | "video" | "markdown" | "data" | "code" | "folder";

export const SOURCES: Record<ElementSource, string> = {
  token: "Tokens (JSON, CSS variables)",
  font: "Font files and a type scale",
  svg: "SVG",
  react: "React and CSS",
  image: "Image",
  video: "Video",
  markdown: "Markdown",
  data: "CSV or JSON",
  code: "Code file",
  folder: "Folder",
};

export interface ElementKind {
  id: string;
  /** Singular, as a card's kind ("Component"). */
  name: string;
  /** A section's title ("Components"). */
  plural: string;
  group: ElementGroup;
  size: ElementSize;
  contents: ElementContents;
  source: ElementSource;
  /** What its Variants usually are: the forms it ships in. Empty: it has none, only alternates and versions. */
  variants: readonly string[];
}

export const KINDS: readonly ElementKind[] = [
  // Color
  { id: "color", name: "Color", plural: "Colors", group: "color", size: "card", contents: "paint", source: "token", variants: ["Light", "Dark"] },
  { id: "ramp", name: "Color ramp", plural: "Color ramps", group: "color", size: "card", contents: "steps", source: "token", variants: ["Light", "Dark"] },
  { id: "palette", name: "Palette", plural: "Palettes", group: "color", size: "card", contents: "steps", source: "token", variants: ["Light", "Dark"] },
  { id: "gradient", name: "Gradient", plural: "Gradients", group: "color", size: "card", contents: "paint", source: "token", variants: ["Linear", "Radial"] },
  // Type
  { id: "typeface", name: "Typeface", plural: "Typefaces", group: "type", size: "card", contents: "sample", source: "font", variants: ["Regular", "Medium", "Bold", "Italic"] },
  { id: "type-style", name: "Type style", plural: "Type styles", group: "type", size: "card", contents: "sample", source: "token", variants: ["Type 12", "Type 13", "Type 16"] },
  { id: "type-ramp", name: "Type ramp", plural: "Type ramps", group: "type", size: "card", contents: "steps", source: "token", variants: ["Compact", "Comfortable"] },
  { id: "glyph", name: "Glyph", plural: "Glyphs", group: "type", size: "cell", contents: "sample", source: "font", variants: ["Regular", "Bold"] },
  // Foundations
  { id: "spacing", name: "Spacing", plural: "Spacing", group: "foundations", size: "card", contents: "steps", source: "token", variants: ["Compact", "Comfortable"] },
  { id: "corner", name: "Corner", plural: "Corners", group: "foundations", size: "card", contents: "steps", source: "token", variants: [] },
  { id: "elevation", name: "Elevation", plural: "Elevation", group: "foundations", size: "card", contents: "steps", source: "token", variants: ["Light", "Dark"] },
  { id: "stroke", name: "Stroke", plural: "Strokes", group: "foundations", size: "card", contents: "steps", source: "token", variants: ["Light", "Dark"] },
  { id: "motion", name: "Motion", plural: "Motion", group: "foundations", size: "card", contents: "part", source: "token", variants: ["Reduced"] },
  { id: "grid", name: "Grid", plural: "Grids", group: "foundations", size: "card", contents: "part", source: "token", variants: ["Phone", "Tablet", "Desktop"] },
  { id: "material", name: "Material", plural: "Materials", group: "foundations", size: "card", contents: "part", source: "token", variants: ["Light", "Dark"] },
  // Icons and logos
  { id: "icon", name: "Icon", plural: "Icons", group: "marks", size: "cell", contents: "mark", source: "svg", variants: ["Outline", "Filled", "16", "20", "24"] },
  { id: "icon-set", name: "Icon set", plural: "Icon sets", group: "marks", size: "card", contents: "group", source: "svg", variants: ["Outline", "Filled"] },
  { id: "emoji", name: "Emoji", plural: "Emoji", group: "marks", size: "cell", contents: "mark", source: "svg", variants: [] },
  { id: "logo", name: "Logo", plural: "Logos", group: "marks", size: "card", contents: "mark", source: "svg", variants: ["Mark", "Wordmark", "Lockup", "On dark", "One color"] },
  { id: "app-icon", name: "App icon", plural: "App icons", group: "marks", size: "card", contents: "mark", source: "svg", variants: ["Light", "Dark", "Tinted"] },
  { id: "texture", name: "Texture", plural: "Textures", group: "marks", size: "card", contents: "paint", source: "svg", variants: ["Light", "Dark"] },
  // Imagery
  { id: "illustration", name: "Illustration", plural: "Illustrations", group: "imagery", size: "card", contents: "media", source: "svg", variants: ["Light", "Dark"] },
  { id: "illustration-style", name: "Illustration style", plural: "Illustration styles", group: "imagery", size: "card", contents: "group", source: "markdown", variants: [] },
  { id: "photo", name: "Photo", plural: "Photos", group: "imagery", size: "card", contents: "media", source: "image", variants: ["Square", "Wide", "Tall"] },
  { id: "photo-style", name: "Photography style", plural: "Photography styles", group: "imagery", size: "card", contents: "group", source: "markdown", variants: [] },
  { id: "render", name: "3D render", plural: "3D renders", group: "imagery", size: "card", contents: "media", source: "image", variants: ["Light", "Dark"] },
  { id: "video", name: "Video", plural: "Videos", group: "imagery", size: "wide", contents: "media", source: "video", variants: ["Wide", "Square", "Tall"] },
  // Components
  { id: "component", name: "Component", plural: "Components", group: "components", size: "card", contents: "part", source: "react", variants: ["Small", "Medium", "Large"] },
  { id: "pattern", name: "Pattern", plural: "Patterns", group: "components", size: "card", contents: "part", source: "react", variants: ["Compact", "Comfortable"] },
  { id: "chart", name: "Chart", plural: "Charts", group: "components", size: "card", contents: "part", source: "react", variants: ["Light", "Dark"] },
  // Screens
  { id: "screen", name: "Screen", plural: "Screens", group: "screens", size: "wide", contents: "screen", source: "react", variants: ["Desktop", "Tablet", "Phone"] },
  { id: "phone", name: "Phone screen", plural: "Phone screens", group: "screens", size: "card", contents: "screen", source: "react", variants: ["Light", "Dark"] },
  { id: "page", name: "Web page", plural: "Web pages", group: "screens", size: "wide", contents: "screen", source: "react", variants: ["Desktop", "Phone"] },
  { id: "template", name: "Template", plural: "Templates", group: "screens", size: "wide", contents: "screen", source: "react", variants: [] },
  { id: "flow", name: "Flow", plural: "Flows", group: "screens", size: "wide", contents: "part", source: "react", variants: [] },
  { id: "slide", name: "Slide", plural: "Slides", group: "screens", size: "wide", contents: "screen", source: "react", variants: ["Light", "Dark"] },
  { id: "email", name: "Email", plural: "Emails", group: "screens", size: "card", contents: "page", source: "react", variants: ["Light", "Dark"] },
  // Marketing
  { id: "poster", name: "Poster", plural: "Posters", group: "marketing", size: "card", contents: "media", source: "image", variants: ["A3", "Square"] },
  { id: "social", name: "Social post", plural: "Social posts", group: "marketing", size: "card", contents: "media", source: "image", variants: ["Square", "Story", "Wide"] },
  { id: "ad", name: "Banner", plural: "Banners", group: "marketing", size: "wide", contents: "media", source: "image", variants: ["Wide", "Square", "Tall"] },
  { id: "mockup", name: "Mockup", plural: "Mockups", group: "marketing", size: "card", contents: "media", source: "image", variants: [] },
  { id: "print", name: "Print", plural: "Print", group: "marketing", size: "card", contents: "part", source: "react", variants: ["Front", "Back"] },
  // Words
  { id: "voice", name: "Voice", plural: "Voice", group: "words", size: "card", contents: "page", source: "markdown", variants: [] },
  { id: "copy", name: "Copy", plural: "Copy", group: "words", size: "card", contents: "part", source: "data", variants: ["English", "French"] },
  // Files: what an element or a folder carries, and what an agent reads
  { id: "guideline", name: "Guideline", plural: "Guidelines", group: "files", size: "card", contents: "page", source: "markdown", variants: [] },
  { id: "research", name: "Research", plural: "Research", group: "files", size: "card", contents: "page", source: "markdown", variants: [] },
  { id: "data", name: "Data", plural: "Data", group: "files", size: "card", contents: "page", source: "data", variants: [] },
  { id: "code", name: "Code", plural: "Code", group: "files", size: "card", contents: "page", source: "code", variants: [] },
  { id: "instructions", name: "Agent instructions", plural: "Agent instructions", group: "files", size: "card", contents: "page", source: "markdown", variants: [] },
  { id: "brief", name: "Brief", plural: "Briefs", group: "files", size: "card", contents: "page", source: "markdown", variants: [] },
  { id: "link", name: "Link", plural: "Links", group: "files", size: "card", contents: "media", source: "image", variants: [] },
  // Folders
  { id: "system", name: "System", plural: "Systems", group: "folders", size: "card", contents: "group", source: "folder", variants: [] },
  { id: "project", name: "Project", plural: "Projects", group: "folders", size: "card", contents: "group", source: "folder", variants: [] },
  { id: "campaign", name: "Campaign", plural: "Campaigns", group: "folders", size: "card", contents: "group", source: "folder", variants: [] },
  { id: "board", name: "Board", plural: "Boards", group: "folders", size: "card", contents: "group", source: "folder", variants: [] },
];

export const KIND = new Map(KINDS.map(kind => [kind.id, kind]));

/** The three sub-elements every element holds, in this order. */
export const SUBS = [
  { id: "variants", name: "Variants", rule: "The forms it ships in, all current." },
  { id: "alternates", name: "Alternates", rule: "Designs being tried. One can be made current." },
  { id: "versions", name: "Versions", rule: "Its past, newest first. One can be brought back." },
] as const;
export type SubId = (typeof SUBS)[number]["id"];

/** The files any element or folder can carry, by kind, so an agent knows what it is reading. */
export const FILE_KINDS = ["guideline", "research", "data", "code", "instructions", "brief", "link"] as const;
