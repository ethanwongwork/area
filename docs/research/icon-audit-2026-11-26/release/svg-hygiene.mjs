import { readdirSync, readFileSync } from "node:fs";
const root = process.argv[2];
const out = {};
for (const size of ["12","16","20","24"]) {
  const dir = `${root}/${size}`, files = readdirSync(dir);
  const s = { files: files.length, bytes: 0, max: [], rootVariants: new Map(), ids: [], classes: [], transforms: [], styleAttr: 0, nonCurrentColor: [], longDecimals: [], elements: new Map(), masks: [], noXmlns: 0, badSize: [], viewBoxes: new Map(), floatNoise: 0, opacity: [] };
  for (const f of files) {
    const t = readFileSync(`${dir}/${f}`, "utf8"); s.bytes += t.length; s.max.push([t.length, f]);
    const r = t.match(/^<svg[^>]*>/)[0];
    const rk = r.replace(/viewBox="[^"]*"/, "VB").replace(/width="[^"]*"/, "W").replace(/height="[^"]*"/, "H");
    s.rootVariants.set(rk, (s.rootVariants.get(rk) ?? 0) + 1);
    const vb = r.match(/viewBox="([^"]*)"/)[1]; s.viewBoxes.set(vb, (s.viewBoxes.get(vb) ?? 0) + 1);
    if (!r.includes('width="' + size + '"')) s.badSize.push(f);
    if (/\sid="/.test(t)) s.ids.push(f);
    if (/\sclass="/.test(t)) s.classes.push(f);
    if (/transform[=:]/.test(t)) s.transforms.push(f);
    if (/\sstyle="/.test(t)) s.styleAttr++;
    if (/<mask|<clipPath|<defs|<use/.test(t)) s.masks.push(f);
    if (/opacity/.test(t)) s.opacity.push(f);
    for (const m of t.matchAll(/(?:fill|stroke)="([^"]*)"/g)) if (!["none","currentColor"].includes(m[1])) s.nonCurrentColor.push(f + ":" + m[1]);
    if (/\d\.\d{4,}/.test(t.replace(/style="[^"]*"/g, ""))) s.longDecimals.push(f);
    if (/\d\.\d{9,}/.test(t)) s.floatNoise++;
    for (const m of t.matchAll(/<([a-zA-Z]+)/g)) s.elements.set(m[1], (s.elements.get(m[1]) ?? 0) + 1);
  }
  s.max.sort((a, b) => b[0] - a[0]);
  out[size] = { files: s.files, bytes: s.bytes, mean: Math.round(s.bytes / s.files), top5: s.max.slice(0, 5), min: s.max.at(-1), rootVariants: [...s.rootVariants].slice(0, 6), viewBoxes: [...s.viewBoxes], badSize: s.badSize.length, ids: s.ids.length, classes: s.classes.length, transforms: s.transforms.length, transformEx: s.transforms.slice(0, 8), styleAttrFiles: s.styleAttr, defsMaskUse: s.masks.length, maskEx: s.masks.slice(0, 8), opacity: s.opacity.length, opEx: s.opacity.slice(0,5), nonCurrentColor: s.nonCurrentColor.slice(0, 8), nonCC: s.nonCurrentColor.length, longDecimalsInGeometry: s.longDecimals.length, ldEx: s.longDecimals.slice(0, 6), floatNoiseFiles: s.floatNoise, elements: [...s.elements] };
}
console.log(JSON.stringify(out, null, 1));
