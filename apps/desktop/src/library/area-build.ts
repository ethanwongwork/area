/**
 * Builds the Area folder (catalog-area.ts) from the app's real sources: the color scales, semantic roles and series in
 * @area/tokens, the typeface catalogue and type roles, the foundation tokens (token-catalog.ts), the material bundles,
 * every icon in @area/icons/meta by its category, every component family in content/pages.mjs with its gallery tiles
 * (specimens.mjs, named as the Components page names them), the Patterns' screens, the kits, the Illustrations page's
 * sections and the system's documents. Nothing here is retyped: a list either comes from a module or, where only a page
 * (.tsx) holds it, from the `AreaInput` that catalog-area.ts reads from that page.
 *
 * Plain data only, so it runs in node (tests/library-catalog.test.ts) and costs nothing at import: no React element is
 * made, no document is read, no demo is rendered. An element's state names what to draw (`{ family, tile }`,
 * `{ icon }`, `{ hue, level }`, `{ token }`), and its kind's drawing (element-kit.tsx `DRAWINGS`) resolves it when a card
 * renders. A file's `load` is called only when someone opens it.
 *
 * Ids are lower case and safe in a URL hash (`[a-z0-9._:-]`), and every one is prefixed (`area-…` folders, `color-…`,
 * `c-…`, `icon-…`, `type-style-…`) so none meets an id in the sample catalogs (`p1.`, `c1.`, `ref.`, `ctx.`).
 */
// @ts-expect-error — the gallery's page content is authored in JavaScript.
import { COMPONENT_PAGES } from "../content/pages.mjs";
// @ts-expect-error — as above.
import { componentSpecimens } from "../content/specimens.mjs";
// @ts-expect-error — as above.
import { SPECIMEN_GROUPS, specimenGroup, specimenName, specimenValue } from "../content/specimen-names.mjs";
// @ts-expect-error — as above.
import { DOCUMENTATION_GROUPS } from "../content/documentation.mjs";
// @ts-expect-error — as above.
import { componentStatus } from "../content/component-status.mjs";
// @ts-expect-error — as above.
import { TYPEFACES } from "../content/typefaces/catalogue.mjs";
import { categories as ICON_CATEGORIES, icons as ICON_META } from "@area/icons/meta";
import { MATERIAL_BUNDLES } from "@area/tokens/config";
import { SERIES } from "../../../../packages/tokens/src/color/series.ts";
import TOKENS from "@area/tokens/tokens.json" with { type: "json" };
import { SCALES, TYPE_ROLES } from "../tokens.ts";
import { TOKEN_LIST, type Token } from "../token-catalog.ts";
import { sentenceName } from "../names.ts";
import type { ElementState } from "../element-kit.tsx";
import type { Catalog, FolderKind, LibraryElement, LibraryFile, LibraryFolder, SubSeed } from "./model.ts";

/* --- What only a page (.tsx) holds, handed in by catalog-area.ts ---------------------------------------------------- */

export interface AreaInput {
  /** The files the build reads for each family (virtual:component-sources): file names in docs/specs, the styles'
   *  components, the React components and the Patterns' screens. */
  files: { specs: readonly string[]; css: readonly string[]; react: readonly string[]; screens: readonly string[] };
  /** A family's group, as the Components page groups them (pages/components.tsx `kindOf`), and the groups' order. */
  kindOf: (family: Family) => string;
  kindOrder: readonly string[];
  /** The Patterns page's screens (pages/examples.tsx `PATTERNS`). */
  patterns: ReadonlyArray<{ id: string; label: string; description: string; families: readonly string[]; width?: number; bare?: boolean }>;
  /** The product screens the visuals draw (setup-screen.tsx `SCREENS`). */
  screens: ReadonlyArray<{ id: string; label: string }>;
  /** The kits' parts that draw on their own (no props): chat-kit.tsx, activity-kit.tsx. */
  kits: ReadonlyArray<{ id: string; name: string; file: string; parts: readonly string[] }>;
  /** The Illustrations page's sections and their items (pages/illustrations.tsx `SECTIONS`). */
  illustrations: ReadonlyArray<{ id: string; name: string; items: ReadonlyArray<{ id: string; name: string; frame: string; from: string }> }>;
  /** Reads a repository file's text when it is opened; undefined where the app cannot read that file. */
  read: (path: string) => (() => Promise<string>) | undefined;
}

/* --- The families and their tiles, as the Components page has them --------------------------------------------------- */

export interface Family { slug: string; name: string; docsOnly?: boolean; imports?: string; exportName?: string; manifest?: string; examples: Array<{ id: string; title: string; demo: string; note?: string; group?: string }> }
export interface FamilyTile { id: string; name: string; group: string; value: string; label: string; demo: string }

/** Every family the app documents (docsOnly pages, Icon pilot, are not families). */
export const AREA_FAMILIES = (COMPONENT_PAGES as Family[]).filter(family => !family.docsOnly).sort((a, b) => a.name.localeCompare(b.name));
export const familyOf = (slug: string) => AREA_FAMILIES.find(family => family.slug === slug);

/**
 * A family's tiles labelled group / value and in group order: pages/components.tsx `tilesOf`, step for step, so a tile id
 * here is the Components page's. `hasDemo` only picks the demo a family without a specimen table falls back to; its tile
 * id ("default") and name are the same either way.
 */
export function familyTiles(family: Family, hasDemo: (name: string) => boolean = () => false): FamilyTile[] {
  const specimens = componentSpecimens(family, hasDemo) as Family["examples"];
  const hasDefault = specimens.some(example => specimenName(example, family.slug) === "default");
  return specimens.map((example, index) => {
    const name = specimenName(example, family.slug) as string;
    const group: string = !hasDefault && index === 0 ? "Default" : (example.group ?? specimenGroup(name, family.slug));
    const value: string = specimenValue(example, name, group, hasDefault);
    return { order: (SPECIMEN_GROUPS as string[]).indexOf(group), tile: { id: example.id, name, group, value, label: group === "Default" ? value : `${group} / ${value}`, demo: example.demo } };
  }).sort((a, b) => a.order - b.order).map(entry => entry.tile);
}

/** The Documentation file a family's usage entry is in (content/documentation/<group>.mjs). */
export const documentationGroup = (slug: string) =>
  Object.keys(DOCUMENTATION_GROUPS as Record<string, object>).find(group => slug in (DOCUMENTATION_GROUPS as Record<string, Record<string, unknown>>)[group]!);

/* --- Helpers ------------------------------------------------------------------------------------------------------- */

/** An id part: lower case, only [a-z0-9.-]. */
export const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "");
const title = (id: string) => id.split("-").map(word => word ? word[0]!.toUpperCase() + word.slice(1) : word).join(" ");
const sentence = sentenceName;
const short = (token: string) => token.replace(/^--area-/, "");
const pascal = (name: string) => name.split("-").map(word => word[0]!.toUpperCase() + word.slice(1)).join("");

/** The system's documents (docs/*.md), each a guideline; tests/library-catalog.test.ts checks this list is the folder's. */
export const SYSTEM_DOCUMENTS = [
  ["PRINCIPLES.md", "Principles"], ["DESIGN_SYSTEM.md", "Design system"], ["GOVERNANCE.md", "Governance"], ["ARCHITECTURE.md", "Architecture"],
  ["THEMING.md", "Theming"], ["CONTRAST.md", "Contrast"], ["CONTRAST_PAIRINGS.md", "Contrast pairings"], ["MOTION.md", "Motion"],
  ["WRITING.md", "Writing"], ["PRODUCT_UI.md", "Product UI"], ["COMPONENTS.md", "Components"], ["COMPONENT_ADAPTATION.md", "Component adaptation"],
  ["DESIGN_REFERENCES.md", "Design references"], ["DEVELOPMENT.md", "Development"], ["BRIEF.md", "Brief"],
] as const;

/* --- The builder --------------------------------------------------------------------------------------------------- */

export function buildArea(input: AreaInput): Catalog {
  const folders: LibraryFolder[] = [];
  const elements: LibraryElement[] = [];
  const folder = (id: string, name: string, kind: FolderKind = "folder", files: LibraryFile[] = []): LibraryFolder => {
    const entry: LibraryFolder = { id, name, kind, folders: [], elements: [], files };
    folders.push(entry);
    return entry;
  };
  const sub = (parent: LibraryFolder, id: string, name: string, files: LibraryFile[] = []) => { const entry = folder(id, name, "folder", files); parent.folders.push(id); return entry; };
  const add = (into: LibraryFolder, id: string, kind: string, name: string, state: ElementState, extra: Partial<LibraryElement> = {}) => {
    elements.push({ id, kind, name, state, files: [], ...extra });
    into.elements.push(id);
  };
  /** A repository file, readable when the app can read it. */
  const file = (id: string, kind: string, name: string, meta: string, path: string, language?: string): LibraryFile => {
    const load = input.read(path);
    return { id, kind, name, meta, path, ...(language ? { language } : {}), ...(load ? { load } : {}) };
  };
  /** A system document as a file on its owner (`owner` prefixes its id: a document can sit on several owners). */
  const doc = (owner: string, name: string, label: string) => file(`${owner}:doc-${slug(name.replace(/\.md$/, ""))}`, "guideline", label, "Markdown", `docs/${name}`, "markdown");
  const docs = (owner: string, ...names: string[]) => names.map(name => doc(owner, name, SYSTEM_DOCUMENTS.find(entry => entry[0] === name)?.[1] ?? name));

  const area = folder("area", "Area", "system", [
    file("area:agents", "instructions", "Working guide", "Markdown", "AGENTS.md", "markdown"),
    file("area:readme", "guideline", "Read me", "Markdown", "README.md", "markdown"),
    ...docs("area", "BRIEF.md", "PRINCIPLES.md"),
  ]);
  const top = (id: string, name: string, files: LibraryFile[] = []) => sub(area, id, name, files);

  /* Color: a folder a scale (its ramp, then every step), the semantic roles by tone, the data series. */
  const color = top("area-color", "Color", docs("area-color", "CONTRAST.md", "CONTRAST_PAIRINGS.md"));
  for (const scale of SCALES) {
    const ramp = sub(color, `area-color-${scale.id}`, title(scale.id));
    add(ramp, `ramp-${scale.id}`, "ramp", title(scale.id), { hue: scale.id }, { keywords: [scale.id, scale.description] });
    for (const step of scale.steps) {
      // A scale's step is one value in light and dark (a role is not), so it has no Light and Dark variants.
      add(ramp, `color-${scale.id}-${step.level}`, "color", `${title(scale.id)} ${step.level}`, { hue: scale.id, level: String(step.level) },
        { keywords: [step.hex, `--area-${scale.id}-${step.level}`] });
    }
  }
  const roles = sub(color, "area-color-roles", "Roles");
  const TONES = ["accent", "danger", "warning", "caution", "success", "info", "discovery", "pink", "gray", "brown"];
  const roleTokens = TOKEN_LIST.filter(token => token.tier === "role" && token.group === "color" && semanticName(token.name));
  const toneOf = (name: string) => TONES.find(tone => new RegExp(`(^|-)${tone}(-|$)`).test(short(name))) ?? "neutral";
  for (const tone of ["neutral", ...TONES]) {
    const list = roleTokens.filter(token => toneOf(token.name) === tone);
    if (!list.length) continue;
    const group = sub(roles, `area-color-roles-${tone}`, title(tone));
    for (const token of list) {
      add(group, `color-role-${slug(short(token.name))}`, "color", sentence(short(token.name)), { token: token.name },
        { keywords: [token.name, token.usedFor], variants: [{ name: "Light", state: { __theme: "light" } }, { name: "Dark", state: { __theme: "dark" } }] });
    }
  }
  const series = sub(color, "area-color-series", "Data series");
  add(series, "palette-series", "palette", "Data series", { set: "series" }, { keywords: ["chart", "series"] });
  SERIES.forEach((entry, index) => add(series, `color-series-${index + 1}`, "color", `Series ${index + 1}`, { token: `--area-series-${index + 1}` },
    { keywords: [entry.name, `${entry.family} ${entry.step}`] }));
  add(color, "palette-area", "palette", "Every scale", { set: "scales" });

  /* Type: every face the app lists, every role of the ramp, the ramp. */
  const type = top("area-type", "Type");
  add(type, "type-ramp-area", "type-ramp", "Type ramp", {});
  const faces = sub(type, "area-type-faces", "Typefaces");
  for (const face of TYPEFACES as Array<{ id: string; name: string; kind: string; foundry: string; about: string }>) {
    add(faces, `typeface-${slug(face.id)}`, "typeface", face.name, { face: face.id }, { keywords: [face.kind, face.foundry, face.about] });
  }
  const styles = sub(type, "area-type-styles", "Type styles");
  for (const role of TYPE_ROLES) add(styles, `type-style-${slug(role.id)}`, "type-style", role.name, { role: role.id, text: role.name }, { keywords: [role.id, `--area-${role.id}-size`] });

  /* Foundations: each scale as an element, then its steps (the tokens' raw values, then the roles made from them). */
  const foundations = top("area-foundations", "Foundations", docs("area-foundations", "THEMING.md"));
  const steps = (into: LibraryFolder, kind: string, tokens: Token[]) => {
    for (const token of tokens) add(into, `${kind}-${slug(short(token.name))}`, kind, short(token.name), { token: token.name }, { keywords: [token.name, token.usedFor] });
  };
  const named = (pattern: RegExp, filter: (token: Token) => boolean = () => true) => TOKEN_LIST.filter(token => pattern.test(token.name) && filter(token));
  const spacing = sub(foundations, "area-foundations-spacing", "Spacing");
  add(spacing, "spacing-area", "spacing", "Space ramp", {});
  steps(spacing, "spacing", named(/^--area-space-\d+$/));
  steps(spacing, "spacing", named(/^--area-(gap|inset)-[\w-]+$|^--area-control-(xs|sm|md|lg|xl)$/, token => token.measure === "length"));
  const shape = sub(foundations, "area-foundations-shape", "Corners");
  add(shape, "corner-area", "corner", "Corner ramp", {});
  steps(shape, "corner", named(/^--area-radius-[\w-]+$/, token => token.measure === "length"));
  const strokes = sub(foundations, "area-foundations-strokes", "Strokes");
  add(strokes, "stroke-area", "stroke", "Edges", {});
  steps(strokes, "stroke", named(/^--area-(edge|stroke|frame|focus)-[\w-]+$|^--area-stroke-width$/, token => token.measure === "color" || token.measure === "length"));
  const elevation = sub(foundations, "area-foundations-elevation", "Elevation");
  add(elevation, "elevation-area", "elevation", "Shadows", {});
  steps(elevation, "elevation", named(/^--area-shadow-[\w-]+$/, token => token.measure === "shadow"));
  steps(elevation, "elevation", named(/^--area-z-[\w-]+$/));
  const motion = sub(foundations, "area-foundations-motion", "Motion", docs("area-foundations-motion", "MOTION.md"));
  steps(motion, "motion", named(/^--area-(duration|ease)-[\w-]+$/, token => token.measure === "duration" || token.measure === "easing"));
  const materials = sub(foundations, "area-foundations-materials", "Materials");
  for (const [id, bundle] of Object.entries(MATERIAL_BUNDLES as Record<string, { label: string; description: string }>)) {
    add(materials, `material-${slug(id)}`, "material", bundle.label, { bundle: id }, { keywords: [bundle.description] });
  }

  /* Icons: the set, the logo and app icon, then every icon in its category's folder. */
  const iconsFolder = top("area-icons", "Icons", [file("area-icons:spec", "research", "Icons", "Spec", "docs/specs/icons.md", "markdown")]);
  add(iconsFolder, "icon-set-area", "icon-set", "Area icons", {}, { variants: [{ name: "Outline", state: { style: "outline" } }, { name: "Filled", state: { style: "filled" } }] });
  add(iconsFolder, "logo-area", "logo", "Area", { layout: "lockup", tone: "ink" });
  add(iconsFolder, "app-icon-area", "app-icon", "App icon", { hue: "blue", corner: "22" });
  const META = new Map(ICON_META.map(meta => [meta.name, meta]));
  for (const category of ICON_CATEGORIES) {
    const into = sub(iconsFolder, `area-icons-${slug(category.slug)}`, category.name);
    for (const name of category.icons) {
      const meta = META.get(name);
      add(into, `icon-${slug(name)}`, "icon", sentence(name), { icon: name }, {
        keywords: [name, category.name, ...(meta?.keywords ?? []), ...Object.values(meta?.names ?? {})],
        variants: [{ name: "Outline", state: { style: "outline" } }, { name: "Filled", state: { style: "filled" } }],
        files: [file(`icon-${slug(name)}:svg`, "code", `${name}.svg`, "SVG", `packages/icons/dist/svg/16/${name}.svg`, "svg")],
      });
    }
  }

  /* Components: a folder a group, as the Components page groups them; a family each, its tiles as its variants. */
  const components = top("area-components", "Components", docs("area-components", "COMPONENTS.md", "GOVERNANCE.md", "COMPONENT_ADAPTATION.md"));
  const groups = new Map<string, LibraryFolder>();
  const has = (list: readonly string[]) => new Set(list);
  const specs = has(input.files.specs), css = has(input.files.css), react = has(input.files.react), screenFiles = has(input.files.screens);
  const ordered = [...AREA_FAMILIES].sort((a, b) => input.kindOrder.indexOf(input.kindOf(a)) - input.kindOrder.indexOf(input.kindOf(b)) || a.name.localeCompare(b.name));
  for (const family of ordered) {
    const group = input.kindOf(family);
    let into = groups.get(group);
    if (!into) { into = sub(components, `area-components-${slug(group)}`, group); groups.set(group, into); }
    const tiles = familyTiles(family);
    const id = `c-${slug(family.slug)}`;
    const files: LibraryFile[] = [];
    if (specs.has(`${family.slug}.md`)) files.push(file(`${id}:spec`, "research", "Spec", "Measured evidence and decisions", `docs/specs/${family.slug}.md`, "markdown"));
    const usage = documentationGroup(family.slug);
    if (usage) files.push(file(`${id}:usage`, "guideline", "Usage", "When to use it, do and don't, keys", `apps/desktop/src/content/documentation/${usage}.mjs#${family.slug}`, "markdown"));
    for (const name of reactNames(family)) if (react.has(`${name}.tsx`)) files.push(file(`${id}:react:${slug(name)}`, "code", `${name}.tsx`, "React", `packages/react/src/components/${name}.tsx`, "tsx"));
    if (css.has(`${family.slug}.css`)) files.push(file(`${id}:css`, "code", `${family.slug}.css`, "CSS", `packages/styles/src/components/${family.slug}.css`, "css"));
    const variants: SubSeed[] = tiles.map(tile => ({ name: tile.label, state: { family: family.slug, tile: tile.id } }));
    add(into, id, "component", family.name, { family: family.slug, tile: tiles[0]?.id ?? "default" }, {
      variants, files, keywords: [family.slug, group, componentStatus(family.slug) as string],
    });
  }

  /* Patterns: the Patterns page's screens, the product screens the visuals draw, and the kits' parts. */
  const patterns = top("area-patterns", "Patterns", docs("area-patterns", "PRODUCT_UI.md"));
  const screensFolder = sub(patterns, "area-patterns-screens", "Screens");
  for (const entry of input.patterns) {
    const kind = entry.bare ? "phone" : "screen";
    const files = screenFiles.has(`${entry.id}.tsx`) ? [file(`pattern-${slug(entry.id)}:tsx`, "code", `${entry.id}.tsx`, "React", `apps/desktop/src/content/examples/${entry.id}.tsx`, "tsx")] : [];
    add(screensFolder, `pattern-${slug(entry.id)}`, kind, entry.label, { pattern: entry.id }, { keywords: [entry.description, ...entry.families], files });
  }
  const showcase = sub(patterns, "area-patterns-showcase", "Showcase screens");
  for (const entry of input.screens) add(showcase, `screen-${slug(entry.id)}`, entry.id === "phone" ? "phone" : "screen", entry.label, { screen: entry.id });
  for (const kit of input.kits) {
    const into = sub(patterns, `area-patterns-${slug(kit.id)}`, kit.name, [file(`area-kit-${slug(kit.id)}:tsx`, "code", kit.file.split("/").pop()!, "React", kit.file, "tsx")]);
    for (const part of kit.parts) add(into, `pattern-${slug(kit.id)}-${slug(part)}`, "pattern", sentence(part.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase()), { kit: kit.id, part });
  }

  /* Imagery: the Illustrations page's sections (its styles as illustration styles), and the imagery library. */
  const imagery = top("area-imagery", "Imagery");
  for (const section of input.illustrations) {
    const into = sub(imagery, `area-imagery-${slug(section.id)}`, section.name);
    for (const item of section.items) {
      const kind = section.id === "styles" ? "illustration-style" : "illustration";
      add(into, `${kind}-${slug(section.id)}-${slug(item.id)}`, kind, item.name, { section: section.id, item: item.id }, { keywords: [item.from, item.frame] });
    }
  }
  add(imagery, "photo-style-library", "photo-style", "Imagery library", { library: "brand" });

  /* Guidelines: the system's documents. */
  const guidelines = top("area-guidelines", "Guidelines");
  for (const [name, label] of SYSTEM_DOCUMENTS) {
    add(guidelines, `guide-${slug(name.replace(/\.md$/, ""))}`, "guideline", label, { doc: `docs/${name}` }, { files: [doc(`guide-${slug(name.replace(/\.md$/, ""))}`, name, label)] });
  }

  return { root: "area", folders, elements };
}

/** The React files a family's source is in: the components it imports, else its own name. */
function reactNames(family: Family): string[] {
  const named = (family.imports ?? family.exportName ?? "").split(",").map(name => name.trim()).filter(Boolean);
  return [...new Set([pascal(family.slug), ...named.slice(0, 1)])];
}

/** Whether a token is one of the semantic roles tokens.json names (bg-page, fg-muted, accent-solid…). */
function semanticName(name: string) { return SEMANTIC_NAMES.has(short(name)); }
const SEMANTIC_NAMES = new Set(Object.keys((TOKENS as unknown as { semantics: Record<string, unknown> }).semantics));
