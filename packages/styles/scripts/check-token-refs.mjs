#!/usr/bin/env node
// Every custom property the CSS reads without a fallback must be set somewhere: the public tokens (`var(--area-*)`) and
// a component's private slots (`var(--_*)`), in the component CSS, the desktop app's CSS and the values its TSX writes
// inline. A reference to a missing custom property is not an error in CSS: the declaration silently becomes invalid at
// computed-value time, so a focus ring written against a misspelt token paints in `currentColor` and nothing fails.
// Public sizing hooks are the exception, and they are always written with a fallback: `var(--area-nav-inline-size, 200px)`.
// A public token read with a fallback in the app's CSS must exist too: `var(--area-weight-medium, 500)` read as a token
// and was a hardcoded 500 (system review SF-16, 2026-12-22).
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(root, "../..");
const tokenCss = join(root, "../tokens/dist/css");
const walk = dir => !existsSync(dir) ? [] : readdirSync(dir, { withFileTypes: true })
  .flatMap(entry => entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);
const bare = text => text.replace(/\/\*[\s\S]*?\*\//g, comment => comment.replace(/[^\n]/g, " "));

const defined = new Set();
/** Set in CSS (`--x:`, `@property --x`), or from script (`"--x": …`, `["--x"]`, `setProperty("--x", …)`). */
const collect = text => {
  for (const match of text.matchAll(/(--(?:area-|_)[\w-]+)\s*:/g)) defined.add(match[1]);
  for (const match of text.matchAll(/@property\s+(--(?:area-|_)[\w-]+)/g)) defined.add(match[1]);
  for (const match of text.matchAll(/["'`](--(?:area-|_)[\w-]+)["'`]/g)) defined.add(match[1]);
};
for (const file of readdirSync(tokenCss).filter(f => f.endsWith(".css"))) collect(readFileSync(join(tokenCss, file), "utf8"));
const styles = walk(join(root, "src")).filter(f => f.endsWith(".css"));
const app = walk(join(repo, "apps/desktop/src")).filter(f => /\.(css|tsx?)$/.test(f));
const react = walk(join(root, "../react/src")).filter(f => /\.tsx?$/.test(f));
for (const file of [...styles, ...app, ...react]) collect(bare(readFileSync(file, "utf8")));

/** Never set, on purpose: `--_code-hook` reads it so that, without a host's hook, each use falls back (code-block.css). */
const UNSET = new Set(["--_code-unset"]);

const missing = [];
for (const file of [...styles, ...app, ...react]) {
  const appCss = file.includes("/apps/desktop/") && file.endsWith(".css");
  bare(readFileSync(file, "utf8")).split("\n").forEach((line, index) => {
    for (const match of line.matchAll(/var\((--(?:area-|_)[\w-]+)\s*([,)])/g)) {
      const needs = match[2] === ")" || (appCss && match[1].startsWith("--area-"));
      if (needs && !UNSET.has(match[1]) && !defined.has(match[1])) missing.push(`${relative(repo, file)}:${index + 1} ${match[1]}`);
    }
  });
}

if (missing.length) {
  console.error(`Undefined token references (a hook needs a fallback; anything else is a typo):\n  ${missing.join("\n  ")}`);
  process.exit(1);
}
console.log(`Token references: ${styles.length + app.length + react.length} files checked, all defined.`);
