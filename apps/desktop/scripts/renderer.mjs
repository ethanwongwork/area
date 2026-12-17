/**
 * The renderer build shared by build.mjs and dev.mjs: src/main.tsx bundled to dist/app.js (a
 * classic script, since Chromium will not load module scripts from file://), with the page, the
 * app's stylesheet, the theme restore script, Area's stylesheet and the demos' images copied beside it.
 * Demos name images relative to the page ("images/david-tee.jpg"): Electron loads it from file://, where
 * "/images" is the disk's root.
 */
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { demoFiles, extractSnippets } from "./snippets.mjs";
import { readSources, sourceFiles } from "./sources.mjs";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const repo = resolve(root, "..", "..");
export const dist = join(root, "dist");
export const areaCss = join(repo, "packages/styles/dist/area.css");
const figureCss = join(repo, ".claude/skills/area-illustration/engine/abstract.css");
const figureScreensCss = join(repo, ".claude/skills/area-illustration/figures/screens.css");
const STATIC = ["index.html", "studio.css", "theme.js"];
// The demos' sample images (David Tee's photo, the chip images). They still sit in the archived site's public folder.
const images = join(repo, "apps/docs/public/images");

/** The workspace packages the app imports are built (their dist/ exists). */
export const packagesBuilt = () => [areaCss, join(repo, "packages/react/dist/modules/index.js"), join(repo, "packages/tokens/dist/tokens.json")].every(existsSync);

export function copyStatic() {
  mkdirSync(dist, { recursive: true });
  for (const file of STATIC) copyFileSync(join(root, "src", file), join(dist, file));
  // studio.css imports its parts from src/styles (cursor-audit-2026-10-22.md item 11).
  cpSync(join(root, "src/styles"), join(dist, "styles"), { recursive: true });
  // The figure engine (Bars, Shapes, held states) is the area-illustration skill's, shared, not forked: Setup's stage
  // draws its product screen with it (src/setup-screen.tsx).
  copyFileSync(figureCss, join(dist, "styles/figures.css"));
  // The figures' screen layouts (arrangement only), for the Illustrations page (src/pages/illustrations.tsx).
  copyFileSync(figureScreensCss, join(dist, "styles/figure-screens.css"));
  copyFileSync(areaCss, join(dist, "area.css"));
  // area.css names Geist beside it (./fonts/geist/, audit S2): the package ships the two variable faces.
  cpSync(join(dirname(areaCss), "fonts"), join(dist, "fonts"), { recursive: true });
  cpSync(images, join(dist, "images"), { recursive: true });
  copyFonts();
}

/**
 * The development build's done-marker (2026-11-25): dev.mjs writes `dist/.built` last, once a build has finished writing a
 * whole, error-free bundle (or a page or stylesheet copy has finished), and the Electron window (electron/main.cjs) reloads
 * only when it changes. A reload on the raw change events under dist/ could load a half-written app.js (60 MB with its
 * source map), and a failed build (esbuild removes app.js) left a blank window. Its content is a count, so every write
 * differs from the last.
 */
export const BUILT_MARKER = ".built";
let builds = 0;
export function markBuilt() {
  mkdirSync(dist, { recursive: true });
  writeFileSync(join(dist, BUILT_MARKER), `${Date.now()} ${++builds}\n`);
}

/** The typeface library's font files (src/content/typefaces/generated/files.json, scripts/typefaces.mjs) into dist/fonts,
 *  where styles/typefaces.css points. Copied once: a file already there is the same file. */
const missing = new Set();
let warned = false;
function copyFonts() {
  const list = join(root, "src/content/typefaces/generated/files.json");
  if (!existsSync(list)) return;
  for (const { from, to } of JSON.parse(readFileSync(list, "utf8"))) {
    const target = join(dist, to);
    if (existsSync(target)) continue;
    // A font whose package is not installed (a worktree with older node_modules) is left out, said once per build: it
    // stopped the dev server on every stylesheet change (2026-12-07), and the face falls back as CSS says.
    const source = join(repo, from);
    if (!existsSync(source)) { missing.add(from); continue; }
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(source, target);
  }
  if (missing.size && !warned) { warned = true; console.warn(`Fonts not installed, left out (run npm install): ${[...missing].slice(0, 3).join(", ")}${missing.size > 3 ? ` and ${missing.size - 3} more` : ""}`); }
}

export const options = ({ production }) => ({
  entryPoints: [join(root, "src/main.tsx")],
  outfile: join(dist, "app.js"),
  bundle: true,
  format: "iife",
  platform: "browser",
  target: "chrome130",
  jsx: "automatic",
  // A design document is a Markdown file (src/docs/doc-parse.ts); the app reads its samples as text.
  loader: { ".md": "text" },
  // AREA_PROFILE=1 keeps names in a production build, so a profile of it can be read.
  minify: production && !process.env.AREA_PROFILE,
  sourcemap: production ? false : "inline",
  define: { "process.env.NODE_ENV": JSON.stringify(production ? "production" : "development") },
  logLevel: "warning",
  plugins: [
    { name: "static", setup(build) { build.onEnd(result => { if (!result.errors.length) copyStatic(); }); } },
    // `virtual:demo-snippets`: every demo's code from its source file (scripts/snippets.mjs), rebuilt
    // when a demo file changes.
    { name: "snippets", setup(build) {
      build.onResolve({ filter: /^virtual:demo-snippets$/ }, () => ({ path: "demo-snippets", namespace: "snippets" }));
      build.onLoad({ filter: /.*/, namespace: "snippets" }, () => {
        const files = demoFiles(join(root, "src/content/demos"));
        return { contents: JSON.stringify(extractSnippets(files)), loader: "json", watchFiles: files };
      });
    } },
    // `virtual:component-sources`: every component's spec, stylesheet, React source and prop docs (scripts/sources.mjs),
    // for a family's API, Code and Spec tabs; rebuilt when any of them changes.
    { name: "sources", setup(build) {
      build.onResolve({ filter: /^virtual:component-sources$/ }, () => ({ path: "component-sources", namespace: "sources" }));
      build.onLoad({ filter: /.*/, namespace: "sources" }, () => ({ contents: JSON.stringify(readSources(repo)), loader: "json", watchFiles: sourceFiles(repo) }));
    } },
  ],
});
