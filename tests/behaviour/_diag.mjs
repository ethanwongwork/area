import { open } from "./harness.mjs";
import { pixels, set } from "./pixels.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("diag", { recursive: true });
const part = async (name, fn) => { console.log(`\n===== ${name}`); try { await fn(); } catch (e) { console.log("FAILED", String(e.stack).slice(0, 1500)); } };
const shot = async (page, name) => writeFileSync(`diag/${name}.png`, Buffer.from((await page.send("Page.captureScreenshot", { format: "png" })).data, "base64"));
const PRECISE = "* { text-rendering: geometricPrecision !important; }";
const style = (page, css) => page.eval(css => { const s = document.createElement("style"); s.textContent = css; document.head.append(s); }, css).then(() => page.frames());

await part("marks", async () => {
  const page = await open("data-display");
  const widths = () => page.eval(() => { const host = document.querySelector(".area-table td"); return [11, 12, 13, 14, 15, 16].map(size => { const w = (t, css = "") => { const e = document.createElement("span"); e.textContent = t; e.style.cssText = `font-size:${size}px;position:absolute;${css}`; host.append(e); const r = e.getBoundingClientRect(); const out = `${(+r.width.toFixed(3))}x${+r.height.toFixed(3)}`; e.remove(); return out; }; return `${size}: 0=${w("0")} D=${w("D")} 1240=${w("1240", "font-variant-numeric:tabular-nums")} ch=${w("", "display:inline-block;width:1ch;height:1cap")}`; }).join("\n"); });
  const marks = () => page.eval(() => [...document.querySelectorAll("[data-case$=' md']")].map(at => at.dataset.case + " " + ["words", "count", "kbd", "badge md", "badge sm", "tag md", "citation", "spinner", "switch", "avatar xs"].map(n => {
    const row = at.querySelector(`tr[data-row="${n}"]`), [first, cell] = row.children, top = row.getBoundingClientRect().top;
    const cap = el => { const i = Object.assign(document.createElement("span"), { style: "display:inline-block;inline-size:0;block-size:1cap;vertical-align:baseline" }); el.prepend(i); const r = i.getBoundingClientRect(); i.remove(); return r; };
    const c = cap(first), c2 = cap(cell), m = (cell.querySelector(".area-switch__track") ?? cell.firstElementChild ?? cell).getBoundingClientRect(), mark = cell.firstElementChild, mc = mark ? cap(mark) : c2;
    return `${n}: mid ${(m.top + m.height / 2 - c.top - c.height / 2).toFixed(2)} cap ${c.height.toFixed(2)} base ${(c.bottom - top).toFixed(2)} cellbase ${(c2.bottom - top).toFixed(2)} markbase ${(mc.bottom - top).toFixed(2)} top ${(m.top - top).toFixed(2)} h ${m.height.toFixed(2)} row ${row.getBoundingClientRect().height.toFixed(2)}`;
  }).join("\n    ")).join("\n"));
  console.log(await widths()); console.log(await marks());
  await style(page, PRECISE); console.log("--- geometricPrecision"); console.log(await widths()); console.log(await marks());
  await page.close();
});
await part("chat-design", async () => {
  const page = await open("chat-design");
  const read = () => page.eval(() => JSON.stringify({ labels: [...document.querySelectorAll("#pictured .area-approval__label")].map(label => { const s = getComputedStyle(label), b = label.getBoundingClientRect(), w = document.createRange(), k = label.parentElement.querySelector(".area-approval__key").getBoundingClientRect(); w.selectNodeContents(label); return { line: s.lineHeight, pad: s.paddingTop, top: b.top, h: b.height, rects: [...w.getClientRects()].map(r => [r.top - b.top, r.height]), key: k.top + k.height / 2 - b.top, font: s.fontSize }; }),
    box: [...document.querySelectorAll("[data-box^='16'],[data-box^='15']")].map(b => [b.dataset.box, b.getBoundingClientRect().width, b.parentElement.clientWidth, [...b.querySelectorAll(".area-box-model__value")].map(v => v.textContent + "=" + v.getBoundingClientRect().width).join(" ")]) }, null, 1));
  console.log(await read()); await style(page, PRECISE); console.log("--- geometricPrecision"); console.log(await read());
  await page.close();
});
await part("color-stack", async () => {
  const page = await open("color-stack");
  const read = () => page.eval(() => [...document.querySelectorAll("[data-case]")].map(i => { const g = i.closest(".area-input-group"), o = g.querySelector(".area-color-field__opacity"); return `${i.dataset.case}: cut ${i.scrollWidth - i.clientWidth} of ${i.clientWidth} control ${i.getBoundingClientRect().width} group ${g.getBoundingClientRect().width} stacked ${o.getBoundingClientRect().top > i.getBoundingClientRect().top + 4}`; }).join("\n"));
  for (const q of ["?type=15&density=28", "?type=16&density=36"]) { await page.reload(q); console.log(q); console.log(await read()); await style(page, PRECISE); console.log("--- geometricPrecision"); console.log(await read()); }
  await page.close();
});
await part("materials", async () => {
  const page = await open("materials");
  const dump = async (sel, w = 20) => { const r = await page.rect(sel); const im = await pixels(page, { x: Math.floor(r.x), y: Math.floor(r.y), width: w, height: Math.ceil(r.height) + 1 }); console.log(sel, JSON.stringify(r), "scroll", await page.eval(() => scrollY)); for (let y = Math.floor(r.y); y < r.y + r.height; y++) console.log(Array.from({ length: w }, (_, i) => im.at(Math.floor(r.x) + i, y).map(v => v.toString(16).padStart(2, "0")).join("")).join(" ")); };
  await page.move(1, 1); await set(page, "light", "none"); await dump(".area-checkbox__control"); await page.settle(); await dump(".area-checkbox__control"); await shot(page, "materials");
  const boxes = await page.eval(() => [...document.querySelectorAll("[data-over]")].slice(0, 1).map(at => { const r = at.getBoundingClientRect(); return { x: Math.ceil(r.x), y: Math.ceil(r.y), width: Math.floor(r.right) - Math.ceil(r.x), height: Math.floor(r.bottom) - Math.ceil(r.y) }; }));
  const all = async () => { const im = await pixels(page, boxes[0]), o = []; for (let y = 0; y < boxes[0].height; y++) for (let x = 0; x < boxes[0].width; x++) o.push(im.at(boxes[0].x + x, boxes[0].y + y)); return o; };
  await set(page, "light", null); await page.settle(); const a = await all(); await set(page, "light", "glass"); await page.settle(); const b = await all();
  const w = boxes[0].width; console.log(JSON.stringify(boxes)); for (let y = 0; y < boxes[0].height; y++) console.log(Array.from({ length: w }, (_, x) => a[y * w + x].some((v, k) => Math.abs(v - b[y * w + x][k]) > 1) ? "#" : ".").join(""));
  const d = a.map((c, i) => [c, b[i], i]).filter(([c, e]) => c.some((v, k) => Math.abs(v - e[k]) > 1)).slice(0, 12); console.log(JSON.stringify(d));
  await page.close();
});
await part("submenu", async () => {
  const page = await open("environments");
  await page.click("#rtl-menu"); const state = () => page.eval(() => JSON.stringify({ scroll: scrollY, active: document.activeElement?.id, btn: document.querySelector("#rtl-menu").getBoundingClientRect(), menus: [...document.querySelectorAll(".area-menu")].map(m => [m.matches(":popover-open"), m.textContent, m.getBoundingClientRect().top]), pop: document.querySelectorAll("[popover]").length }));
  console.log(await state()); await page.settle(); console.log(await state()); await shot(page, "submenu"); console.log(page.console.join("\n"));
  await page.close();
});
await part("crumbs", async () => {
  for (const q of ["?part=crumbs&ring=hug&theme=light"]) {
    const page = await open("focus"); await page.reload(q);
    console.log(await page.eval(() => [...document.querySelectorAll("[id^=crumb]")].map(a => { const b = a.getBoundingClientRect(), p = getComputedStyle(a, "::before"), t = (a.querySelector(".area-breadcrumb__text") ?? a); return `${a.id} ${JSON.stringify(b)} before ${p.inset} ${p.width}x${p.height} text ${t.scrollWidth}/${t.clientWidth} parent ${a.parentElement.getBoundingClientRect().width}`; }).join("\n")));
    await page.press("Tab"); await page.settle(); await shot(page, "crumb1"); await page.press("Tab"); await page.settle(); await shot(page, "crumb2"); await page.press("Tab"); await page.settle(); await shot(page, "crumb3");
    await page.close();
  }
});
process.exit(0);
