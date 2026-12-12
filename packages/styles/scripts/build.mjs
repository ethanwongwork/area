/**
 * Bundles the stylesheet.
 *
 * Resolves @import itself rather than reaching for postcss-import, which historically
 * does not honour package `exports` and would need a custom resolver anyway. Inlining
 * matters: an @import left in a published stylesheet is a request waterfall, and worse,
 * a layer-order hazard, because several bundlers hoist imports above the @layer
 * statement that orders them.
 */
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { transform } from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const require = createRequire(import.meta.url);

const IMPORT = /^@import\s+["']([^"']+)["'];\s*$/gm;

function resolveImport(specifier, fromFile) {
  if (specifier.startsWith(".")) return resolve(dirname(fromFile), specifier);
  // Bare specifier: go through Node resolution so package `exports` is honoured.
  return require.resolve(specifier, { paths: [dirname(fromFile)] });
}

const seen = new Set();

function inline(file) {
  if (seen.has(file)) return "";
  seen.add(file);

  const source = readFileSync(file, "utf8");
  return source.replace(IMPORT, (_match, specifier) => {
    const target = resolveImport(specifier, file);
    return `\n/* ${specifier} */\n${inline(target)}`;
  });
}

const entry = join(root, "src", "index.css");
const css = inline(entry);
// Parsing must precede publishing: selector parity cannot detect a stray brace that
// makes the browser discard the next component's layer.
const parsed = await transform(css, { loader: "css", logLevel: "silent" });
if (parsed.warnings.length) throw new Error(parsed.warnings.map(w => w.text).join("\n"));

if (/^@import/m.test(css)) {
  throw new Error("An @import survived bundling; every import must be inlined.");
}

mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist", "area.css"), css, "utf8");

// The minified copy (audit C7.2, 2026-12-11): the same rules, whitespace and comments gone. No target is given, so
// esbuild lowers nothing: @layer, @scope, @property, nesting, light-dark() and text-box pass through as written.
const min = await transform(css, { loader: "css", minify: true, logLevel: "silent" });
if (min.warnings.length) throw new Error(min.warnings.map(w => w.text).join("\n"));
writeFileSync(join(root, "dist", "area.min.css"), min.code, "utf8");

// Geist ships in the package (audit S2, 2026-12-11): fonts.css names these files relative to dist/area.css, so the
// stylesheet makes no third-party request. Only the two variable faces, and the OFL licence that travels with them.
// `geist` exports no package.json; its root is one up from the entry (dist/font.js).
const geist = resolve(dirname(require.resolve("geist/font")), "..");
const fonts = join(root, "dist", "fonts", "geist");
mkdirSync(fonts, { recursive: true });
copyFileSync(join(geist, "dist/fonts/geist-sans/Geist-Variable.woff2"), join(fonts, "Geist-Variable.woff2"));
copyFileSync(join(geist, "dist/fonts/geist-mono/GeistMono-Variable.woff2"), join(fonts, "GeistMono-Variable.woff2"));
copyFileSync(join(geist, "LICENSE.txt"), join(fonts, "LICENSE.txt"));
if (/url\(\s*["']?https?:/i.test(css)) throw new Error("A remote url() reached dist/area.css; ship the file in the package.");

const size = text => {
  const bytes = Buffer.from(text, "utf8");
  return `${(bytes.length / 1024).toFixed(1).padStart(10)} kB  ${(gzipSync(bytes).length / 1024).toFixed(1).padStart(8)} kB gzip`;
};
console.log(`\n  @area/styles\n\n  dist/area.css     ${size(css)}   (${seen.size} files)\n  dist/area.min.css ${size(min.code)}\n`);
