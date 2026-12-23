// The Library's Area folder (src/library/area-build.ts, built by catalog-area.ts): all of Area as one catalog, read from
// the app's real sources. The builder runs here in node with the inputs catalog-area.ts reads from the app's pages given
// from the repository instead (file lists from the folders, the Components page's groups from the documentation files).
// The pages' own lists (Patterns, kits, Illustrations) are .tsx and are given small stand-ins; they are checked in the
// app. tokens.ts imports its JSON without an import attribute, as the bundler allows, so a resolve hook adds it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

registerHooks({
  resolve(specifier, context, next) {
    const resolved = next(specifier, context);
    return resolved.url.endsWith(".json") ? { ...resolved, importAttributes: { ...context.importAttributes, type: "json" } } : resolved;
  },
});

const repo = fileURLToPath(new URL("../../../", import.meta.url));
const list = (dir: string, ext: string) => readdirSync(repo + dir).filter(name => name.endsWith(ext));
const { buildArea, AREA_FAMILIES, documentationGroup, SYSTEM_DOCUMENTS } = await import("../src/library/area-build.ts");
const { KIND } = await import("../src/element-kinds.ts");
const { icons: ICONS, categories: CATEGORIES } = await import("@area/icons/meta");
// @ts-expect-error — plain ES module without types.
const { COMPONENT_PAGES } = await import("../src/content/pages.mjs");
const { PROJECT, CAMPAIGN, REFERENCES, CONTEXT } = await import("../src/library/catalog-sample.ts").catch(() => ({} as Record<string, undefined>));
const { DISCOVER } = await import("../src/library/catalog-discover.ts").catch(() => ({} as Record<string, undefined>));

const AREA = buildArea({
  files: { specs: list("docs/specs", ".md"), css: list("packages/styles/src/components", ".css"), react: list("packages/react/src/components", ".tsx"), screens: list("apps/desktop/src/content/examples", ".tsx") },
  kindOf: family => documentationGroup(family.slug) ?? "other",
  kindOrder: ["actions", "fields", "pickers", "navigation", "status", "content", "conversation", "other"],
  patterns: [{ id: "analytics", label: "Analytics dashboard", description: "", families: [] }, { id: "mobile", label: "Mobile Today", description: "", families: [], bare: true }],
  screens: [{ id: "workspace", label: "Workspace" }],
  kits: [{ id: "chat-kit", name: "Chat kit", file: "apps/desktop/src/chat-kit.tsx", parts: ["Conversation"] }],
  read: () => undefined,
});
const folders = new Map(AREA.folders.map(folder => [folder.id, folder]));
const elements = new Map(AREA.elements.map(element => [element.id, element]));

test("ids are unique, lower case and safe in a hash, across Area, the sample catalogs and Discover", () => {
  const ids = [...AREA.folders.map(folder => folder.id), ...AREA.elements.map(element => element.id)];
  for (const catalog of [PROJECT, CAMPAIGN, REFERENCES, CONTEXT, DISCOVER]) if (catalog) ids.push(...catalog.folders.map(folder => folder.id), ...catalog.elements.map(element => element.id));
  const files = AREA.elements.flatMap(element => element.files.map(file => file.id)).concat(AREA.folders.flatMap(folder => folder.files.map(file => file.id)));
  assert.equal(new Set(ids).size, ids.length, `duplicate ids: ${ids.filter((id, index) => ids.indexOf(id) !== index).slice(0, 5)}`);
  assert.equal(new Set(files).size, files.length, "duplicate file ids");
  for (const id of [...ids, ...files]) assert.match(id, /^[a-z0-9._:-]+$/, id);
});

test("the root is Area, every child exists and every folder but the root has one parent", () => {
  assert.equal(AREA.root, "area");
  assert.equal(folders.get("area")?.kind, "system");
  const parents = new Map<string, number>();
  for (const folder of AREA.folders) {
    for (const child of folder.folders) { assert.ok(folders.has(child), `${folder.id} › ${child}`); parents.set(child, (parents.get(child) ?? 0) + 1); }
    for (const child of folder.elements) { assert.ok(elements.has(child), `${folder.id} › ${child}`); parents.set(child, (parents.get(child) ?? 0) + 1); }
  }
  for (const id of [...folders.keys()].filter(id => id !== "area")) assert.equal(parents.get(id), 1, id);
  for (const id of elements.keys()) assert.equal(parents.get(id), 1, id);
  assert.deepEqual(folders.get("area")!.folders, ["area-color", "area-type", "area-foundations", "area-icons", "area-components", "area-patterns", "area-imagery", "area-guidelines"]);
});

test("every element's kind is a kind, and every file's kind is a file kind with a real path", () => {
  for (const element of AREA.elements) assert.ok(KIND.has(element.kind), `${element.id}: ${element.kind}`);
  const all = [...AREA.elements.flatMap(element => element.files), ...AREA.folders.flatMap(folder => folder.files)];
  for (const file of all) {
    assert.ok(KIND.get(file.kind)?.group === "files", `${file.id}: ${file.kind}`);
    assert.ok(file.path && existsSync(repo + file.path.split("#")[0]), `${file.id}: ${file.path}`);
  }
});

test("every component family has an element, its tiles as its variants, and its spec", () => {
  const families = (COMPONENT_PAGES as Array<{ slug: string; docsOnly?: boolean }>).filter(page => !page.docsOnly);
  assert.equal(AREA_FAMILIES.length, families.length);
  for (const family of families) {
    const element = elements.get(`c-${family.slug}`);
    assert.ok(element, family.slug);
    assert.equal(element!.state.family, family.slug);
    assert.ok(element!.variants?.length, `${family.slug} has no tiles`);
    assert.equal(element!.state.tile, element!.variants![0]!.state.tile);
    assert.ok(element!.files.some(file => file.path === `docs/specs/${family.slug}.md`) || !existsSync(`${repo}docs/specs/${family.slug}.md`), `${family.slug}: spec`);
  }
});

test("every icon has an element, in its category's folder", () => {
  // An icon's earlier name (`deprecated`) is its alias, not a second icon.
  for (const icon of ICONS) assert.equal(Boolean(icon.deprecated), !elements.has(`icon-${icon.name}`), icon.name);
  for (const icon of ICONS) if (!icon.deprecated) assert.ok(elements.get(`icon-${icon.name}`)?.kind === "icon", icon.name);
  for (const category of CATEGORIES) assert.equal(folders.get(`area-icons-${category.slug}`)?.elements.length, category.icons.length, category.slug);
});

test("the system's documents are every document in docs/", () => {
  assert.deepEqual(SYSTEM_DOCUMENTS.map(([name]) => name).sort(), list("docs", ".md").sort());
});

test("the sample folders and Discover hold only real kinds, their children exist, and every document opens", async () => {
  const catalogs = [PROJECT, CAMPAIGN, REFERENCES, CONTEXT, DISCOVER].filter(Boolean) as NonNullable<typeof DISCOVER>[];
  assert.equal(catalogs.length, 5);
  for (const catalog of catalogs) {
    const own = new Set([...catalog.folders.map(folder => folder.id), ...catalog.elements.map(element => element.id)]);
    for (const folder of catalog.folders) for (const child of [...folder.folders, ...folder.elements]) assert.ok(own.has(child), `${folder.id} › ${child}`);
    for (const element of catalog.elements) assert.ok(KIND.has(element.kind), `${element.id}: ${element.kind}`);
    const files = [...catalog.folders.flatMap(folder => folder.files), ...catalog.elements.flatMap(element => element.files)];
    for (const file of files) {
      assert.ok(KIND.get(file.kind)?.group === "files", `${file.id}: ${file.kind}`);
      assert.ok(file.load, `${file.id} has no text`);
      assert.ok((await file.load!()).length > 0, `${file.id} is empty`);
    }
  }
  // Discover: at least 40 items, each by a team or David Tee, and outside every sample folder.
  assert.ok(DISCOVER!.elements.length >= 40, `${DISCOVER!.elements.length} Discover items`);
  for (const element of DISCOVER!.elements) assert.match(element.by ?? "", /^(David Tee|[A-Z][a-z]+ team)$/, element.id);
  // Project one keeps its Explorations.
  assert.deepEqual(PROJECT!.folders.find(folder => folder.id === "p1.explorations")?.elements, ["p1.button", "p1.logo", "p1.blue", "p1.app-icon", "p1.hero"]);
});
