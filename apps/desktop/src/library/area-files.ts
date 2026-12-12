/**
 * Reads the Area folder's files when one is opened (library/model.ts `LibraryFile.load`). The app is one bundle, built by
 * scripts/renderer.mjs, and the only repository files it carries are the ones its build already reads for a family's
 * tabs (virtual:component-sources: the specs, the styles' and React components, the Patterns' screens) and the usage
 * documentation (content/documentation.mjs). Those open from here; nothing is fetched or copied.
 *
 * The system's documents (docs/*.md) are carried too (scripts/sources.mjs `docs`). AGENTS.md, README.md, docs/research and
 * the icons' SVG files are not in the bundle, so `readerOf` answers undefined for them and the Library shows their path
 * (an icon's SVG is drawn from the icon itself, library-parts.tsx `FileReader`).
 */
import SOURCES from "virtual:component-sources";
// @ts-expect-error — the documentation is authored in JavaScript.
import { DOCUMENTATION } from "../content/documentation.mjs";

type Entry = {
  instead?: Array<[string, string[], string]>; practices?: Array<[string, string]>; parts?: Record<string, string>;
  states?: Record<string, string>; keyboard?: Array<[string, string]>; aria?: Array<[string, string]>;
};

/** A family's usage entry as Markdown, in the Documentation tab's order. */
function usageMarkdown(slug: string, entry: Entry): string {
  const out: string[] = [`# ${slug}`];
  if (entry.instead?.length) out.push("## Use something else", ...entry.instead.map(([when, families, why]) => `- ${when}: ${families.join(", ")}. ${why}`));
  if (entry.practices?.length) out.push("## Do and don't", ...entry.practices.map(([kind, text]) => `- ${kind}: ${text}`));
  if (entry.parts) out.push("## Parts", ...Object.entries(entry.parts).map(([part, text]) => `- ${part}: ${text}`));
  if (entry.states) out.push("## States", ...Object.entries(entry.states).map(([state, text]) => `- ${state}: ${text}`));
  if (entry.keyboard?.length) out.push("## Keyboard", ...entry.keyboard.map(([keys, text]) => `- ${keys}: ${text}`));
  if (entry.aria?.length) out.push("## ARIA", ...entry.aria.map(([attribute, text]) => `- ${attribute}: ${text}`));
  return out.join("\n\n");
}

/** The system's documents (docs/*.md), carried since 2026-11-25 (scripts/sources.mjs `docs`); a bundle built before that
 *  has none, so the reader falls back to the path. */
const DOCS = (SOURCES as typeof SOURCES & { docs?: Record<string, string> }).docs ?? {};
const BY_DIR: Array<[string, Record<string, string>]> = [
  ["docs/specs/", SOURCES.specs],
  ["docs/", DOCS],
  ["packages/styles/src/components/", SOURCES.css],
  ["packages/react/src/components/", SOURCES.react],
  ["apps/desktop/src/content/examples/", SOURCES.screens],
];

/** The text of a repository file the bundle holds, or undefined. */
export function textOf(path: string): string | undefined {
  const usage = path.match(/^apps\/desktop\/src\/content\/documentation\/\w+\.mjs#(.+)$/);
  if (usage) { const entry = (DOCUMENTATION as Record<string, Entry>)[usage[1]!]; return entry ? usageMarkdown(usage[1]!, entry) : undefined; }
  for (const [dir, files] of BY_DIR) if (path.startsWith(dir)) return files[path.slice(dir.length)];
  return undefined;
}

/** A `load` for a file the bundle holds; undefined for one it does not. */
export function readerOf(path: string): (() => Promise<string>) | undefined {
  // Whether it is held is decided once, from the file lists; the text is only looked up when it is opened.
  if (!held(path)) return undefined;
  return () => Promise.resolve(textOf(path) ?? "");
}
function held(path: string) {
  if (/^apps\/desktop\/src\/content\/documentation\/\w+\.mjs#/.test(path)) return true;
  return BY_DIR.some(([dir, files]) => path.startsWith(dir) && path.slice(dir.length) in files);
}

/** The file names the bundle holds a list of, for the builder (area-build.ts `AreaInput.files`). */
export const HELD_FILES = {
  specs: Object.keys(SOURCES.specs), css: Object.keys(SOURCES.css), react: Object.keys(SOURCES.react), screens: Object.keys(SOURCES.screens),
  docs: Object.keys(DOCS),
};
