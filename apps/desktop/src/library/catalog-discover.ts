/**
 * Discover's work by others (library-plan.md, decision 10): one catalog whose root, "discover", sits in no folder of the
 * tree. catalog.ts registers it outside the tree, so a Discover item opens as an element page like any other (its path
 * is Discover › its name) while the Sidebar's tree never lists it. Add to copies one into the owner's folders
 * (store.ts `addToFolder`).
 *
 * Every item is drawn by the element kit (element-kit.tsx `DRAWINGS`): the real drawing where its kind has one (a screen,
 * a figure of the Illustrations page, a typeface, an icon, a palette) and a picture of the saved references
 * (pages/imagery.tsx) for a photo kind, named by `state.image`.
 *
 * People are teams (DESIGN_SYSTEM.md, "Example copy"); names say what a thing is, never a product or a brand.
 *
 * Each card mounts in a frame of its own (final pass, 2026-11-25): the feed holds no drawing that costs much more than
 * 50 ms to show in the app's window, so its scroll never stalls. The full product screens (an editor, an assistant, a
 * chat: 500 to 1,000 live parts each, 90 to 170 ms) and the style samplers (drawn by tracing a live sampler, 350 ms and
 * more) and the workspace (700 ms) went; screens stay as the lighter settings, document and phone screens, a screen's figure,
 * the phones' figures, sheets and close-ups.
 */
import type { ElementState } from "../element-kit.tsx";
import type { Catalog, LibraryElement } from "./model.ts";

/** Discover's root: no folder holds it. */
export const DISCOVER_ROOT = "discover";

const item = (slug: string, kind: string, name: string, by: string, state: ElementState = {}, keywords: string[] = []): LibraryElement =>
  ({ id: `dsc.${slug}`, kind, name, state, files: [], by, keywords: [by, ...keywords] });

/** In the feed's order: kinds and shapes mixed, so the columns stay uneven and no two neighbours are alike. */
const ITEMS: LibraryElement[] = [
  item("photo-light", "photo", "Morning light", "Photo team", { image: "64" }, ["photo"]),
  item("finance", "illustration", "Finance home", "Product team", { section: "phones", item: "finance" }, ["phone", "mobile"]),
  item("serif", "typeface", "Display serif", "Type team", { face: "instrument-serif", sample: "Aa" }, ["type", "serif", "specimen"]),
  item("dusk", "gradient", "Dusk", "Brand team", { from: "violet", to: "blue", angle: "160" }, ["color"]),
  item("poster-type", "poster", "Type poster", "Studio team", { image: "71" }, ["print"]),
  item("app-icon-green", "app-icon", "App icon, green", "Brand team", { hue: "green", corner: "30" }, ["logo", "mark"]),
  item("today", "screen", "Mobile today", "Product team", { pattern: "mobile" }, ["screen", "mobile", "journal"]),
  item("spring", "motion", "Spring", "Motion team", { easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }, ["easing", "animation"]),
  item("icons-filled", "icon-set", "Filled icons", "Design team", { style: "filled" }, ["icons"]),
  item("photo-street", "photo", "Street", "Photo team", { image: "83" }, ["photo"]),
  item("music", "illustration", "Music card", "Design team", { section: "vignettes", item: "music" }, ["component"]),
  item("wordmark", "logo", "Wordmark", "Brand team", { layout: "wordmark", tone: "ink" }, ["logo"]),
  item("warm", "palette", "Warm palette", "Brand team", {}, ["color", "palette"]),
  item("plan", "illustration", "Plan picker", "Growth team", { section: "phones", item: "plan" }, ["phone", "mobile", "pricing"]),
  item("clip", "video", "Product clip", "Motion team", { image: "95" }, ["video", "motion"]),
  item("headline", "type-style", "Headline style", "Type team", { text: "Make room for the work" }, ["type"]),
  item("docs", "screen", "Document workspace", "Product team", { pattern: "product-docs" }, ["screen", "desktop", "editor"]),
  item("compass", "icon", "Compass", "Design team", { icon: "compass" }, ["icon"]),
  item("render", "render", "Glass render", "Studio team", { image: "102" }, ["3d"]),
  item("teal", "ramp", "Teal ramp", "Platform team", { hue: "teal" }, ["color", "scale"]),
  item("calendar", "component", "Calendar", "Platform team", { family: "calendar" }, ["component", "date"]),
  item("poster-photo", "poster", "Photo poster", "Marketing team", { image: "117" }, ["print"]),
  item("team", "illustration", "Team home", "Product team", { section: "phones", item: "team" }, ["phone", "mobile"]),
  item("grotesk", "typeface", "Grotesk specimen", "Type team", { face: "space-grotesk", sample: "Ag" }, ["type", "sans", "specimen"]),
  item("mark", "logo", "Mark", "Brand team", { layout: "mark", tone: "action" }, ["logo"]),
  item("chat", "illustration", "Chat on a phone", "Design team", { section: "phones", item: "chat" }, ["phone", "mobile", "chat"]),
  item("photo-studio", "photo", "Studio portrait", "Photo team", { image: "129" }, ["photo", "portrait"]),
  item("chart", "chart", "Weekly chart", "Research team", { hue: "green" }, ["data", "chart"]),
  item("sunset", "gradient", "Sunset", "Brand team", { from: "orange", to: "pink", angle: "45" }, ["color"]),
  item("marks-sheet", "illustration", "Marks sheet", "Illustration team", { section: "sheets", item: "marks" }, ["illustration", "sheet"]),
  item("social", "social", "Launch post", "Marketing team", { image: "140" }, ["social"]),
  item("slider", "component", "Slider", "Platform team", { family: "slider" }, ["component"]),
  item("ampersand", "glyph", "Ampersand", "Type team", { char: "&", face: "fraunces" }, ["type", "glyph"]),
  item("settings", "screen", "Appearance settings", "Product team", { pattern: "settings" }, ["screen", "desktop", "settings"]),
  item("app-icon-orange", "app-icon", "App icon, orange", "Studio team", { hue: "orange", corner: "12" }, ["logo", "mark"]),
  item("type-ramp", "type-ramp", "Type ramp", "Type team", {}, ["type", "scale"]),
  item("mockup", "mockup", "Phone mockup", "Studio team", { image: "152" }, ["mockup"]),
  item("series", "palette", "Chart colors", "Research team", { set: "series" }, ["color", "data"]),
  item("plan-card", "illustration", "Plan card", "Design team", { section: "vignettes", item: "plan" }, ["component", "pricing"]),
  item("texture", "texture", "Dot texture", "Illustration team", { hue: "orange" }, ["pattern"]),
  item("photo-plant", "photo", "Leaves", "Photo team", { image: "166" }, ["photo", "nature"]),
  item("detail", "illustration", "Product detail", "Growth team", { section: "phones", item: "detail" }, ["phone", "mobile", "shop"]),
  item("violet", "color", "Violet 400", "Brand team", { hue: "violet", level: "400" }, ["color"]),
  item("ease", "motion", "Ease out", "Motion team", { easing: "cubic-bezier(0.2, 0, 0, 1)" }, ["easing", "animation"]),
  item("app-icon-violet", "app-icon", "App icon, violet", "Brand team", { hue: "violet", corner: "48" }, ["logo", "mark"]),
  item("analytics", "page", "Analytics page", "Research team", { screen: "analytics" }, ["screen", "dashboard"]),
  item("banner", "ad", "Web banner", "Marketing team", { image: "178" }, ["banner"]),
  item("sparkle", "icon", "Sparkle", "Design team", { icon: "sparkle" }, ["icon"]),
  item("sliders", "illustration", "Sliders, close up", "Illustration team", { section: "vignettes", item: "sliders" }, ["illustration", "component"]),
  item("poster-color", "poster", "Color poster", "Studio team", { image: "191" }, ["print"]),
  item("listing", "illustration", "Listing page", "Platform team", { section: "screens", item: "listing" }, ["screen", "desktop"]),
];

export const DISCOVER: Catalog = {
  root: DISCOVER_ROOT,
  folders: [{ id: DISCOVER_ROOT, name: "Discover", kind: "board", folders: [], elements: ITEMS.map(entry => entry.id), files: [] }],
  elements: ITEMS,
};

/** Discover's items, in the feed's order. */
export const DISCOVER_IDS: readonly string[] = DISCOVER.folders[0]!.elements;
