// Every material, light and dark, measured in rendered pixels (audit C7B-01, -02, -05, -06). Fixture: fixtures/materials.jsx.
// material.test.ts models the paint of a label on a solid; this reads what the browser drew, so a state rule that takes
// a fill, an edge or a lift away fails here, whichever property did it.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

const MATERIALS = ["none", "glass", "tactile", "jelly", "soft", "aero", "glow"];
const STATES = { rest: [], hover: ["hover"], press: ["hover", "active"], focus: ["focus", "focus-visible"] };
const TOOLBAR = "[data-edge=toolbar] > *";

const luminance = c => { const [r, g, b] = c.map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

async function set(page, theme, material) {
  await page.eval((theme, material) => { const h = document.documentElement; h.dataset.areaTheme = theme; if (material) h.dataset.areaMaterial = material; else delete h.dataset.areaMaterial; }, theme, material);
  await page.frames();
}
/** A part of the page (all of it unless named) as pixels: { at(x, y) } in the page's CSS px. Decoded in the page, which has the PNG decoder. */
async function pixels(page, box = { x: 0, y: 0, width: 1200, height: 800 }) {
  const { data } = await page.send("Page.captureScreenshot", { format: "png", clip: { ...box, scale: 1 } });
  const { w, s, bytes } = await page.eval(async (data, width) => {
    const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))])), cv = new OffscreenCanvas(bitmap.width, bitmap.height), c = cv.getContext("2d");
    c.drawImage(bitmap, 0, 0);
    const d = c.getImageData(0, 0, bitmap.width, bitmap.height).data; let bytes = "";
    for (let i = 0; i < d.length; i += 32768) bytes += String.fromCharCode(...d.subarray(i, i + 32768));
    return { w: bitmap.width, s: bitmap.width / width, bytes: btoa(bytes) };
  }, data, box.width);
  const d = Buffer.from(bytes, "base64");
  return { at: (x, y) => { const i = (Math.floor((y - box.y) * s) * w + Math.floor((x - box.x) * s)) * 4; return [d[i], d[i + 1], d[i + 2]]; } };
}
/** Every label's lowest contrast against what is painted behind its letters: Map of name → { ratio, off }. */
async function labels(page) {
  const list = await page.eval(() => {
    const cv = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true }), out = [];
    for (const host of document.querySelectorAll("[data-text]")) {
      const walk = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) {
        const el = n.parentElement, range = document.createRange(); range.selectNodeContents(n);
        const r = range.getBoundingClientRect(); if (r.width < 4) continue;
        let opacity = 1; for (let a = el; a; a = a.parentElement) opacity *= +getComputedStyle(a).opacity;
        cv.clearRect(0, 0, 1, 1); cv.fillStyle = getComputedStyle(el).color; cv.fillRect(0, 0, 1, 1);
        const [red, green, blue, alpha] = cv.getImageData(0, 0, 1, 1).data;
        out.push({ name: `${host.dataset.text}${host.dataset.text === "segmented" ? " " + n.data : ""}`, off: "off" in host.dataset, ink: [red, green, blue], alpha: alpha / 255 * opacity, x: r.x, y: r.y + r.height * 0.22, w: r.width, h: r.height * 0.56 });
      }
    }
    const style = document.createElement("style"); style.id = "no-ink"; style.textContent = "* { -webkit-text-fill-color: transparent !important; }"; document.head.append(style);
    return out;
  });
  await page.frames();
  const image = await pixels(page);
  await page.eval(() => document.getElementById("no-ink").remove());
  return new Map(list.map(({ name, off, ink, alpha, x, y, w, h }) => {
    let ratio = Infinity;
    for (let py = y; py < y + h; py += 1) for (let px = x; px < x + w; px += 2) { const under = image.at(px, py); ratio = Math.min(ratio, contrast(ink.map((v, i) => v * alpha + under[i] * (1 - alpha)), under)); }
    return [name, { ratio, off }];
  }));
}
/** Holds a pseudo-class state on every Button and Chip at once, without a pointer. */
async function force(page, states) {
  await page.send("DOM.enable"); await page.send("CSS.enable");
  const { root } = await page.send("DOM.getDocument", { depth: 0 });
  const { nodeIds } = await page.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "[data-force]" });
  for (const nodeId of nodeIds) await page.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: states });
  await page.frames();
}
/** The strongest step across an element's edge at one side, from 4 outside to 4 inside. */
async function edge(page, selector, side = "top") {
  const r = await page.rect(selector), image = await pixels(page, { x: Math.round(r.x) - 8, y: Math.round(r.y) - 8, width: Math.ceil(r.width) + 16, height: Math.ceil(r.height) + 16 });
  const at = side === "top" ? i => image.at(r.x + r.width * 0.4, Math.round(r.y) - 4 + i) : i => image.at(Math.round(r.x) - 4 + i, r.y + r.height * 0.6);
  return Math.max(...Array.from({ length: 9 }, (_, i) => contrast(at(0), at(i))));
}

behaviour("materials", ({ it }) => {
  for (const theme of ["light", "dark"]) for (const [state, pseudo] of Object.entries(STATES)) it(`${theme}, ${state}: every filled part keeps its fill and its label on every material (C7B-01)`, async page => {
    await page.move(1, 1);
    await force(page, pseudo);
    await set(page, theme, null);
    const plain = await labels(page);
    assert.ok(plain.size > 90, `${plain.size} labels`);
    for (const material of MATERIALS) await page.step(material, async () => {
      await set(page, theme, material);
      const low = [];
      // A disabled or inactive label is exempt from 4.5:1 and keeps what it has with no material, but for the page's glow under it.
      for (const [name, { ratio, off }] of await labels(page)) if (off ? ratio < plain.get(name).ratio - 0.25 : ratio < 4.5) low.push(`${name} ${ratio.toFixed(2)} (no material ${plain.get(name).ratio.toFixed(2)})`);
      assert.deepEqual(low, []);
    });
    await force(page, []);
  }, { timeout: 90000 });

  for (const theme of ["light", "dark"]) it(`${theme}: a ticked box, a dot, a switch that is on, Progress and Slider keep their fill (C7B-01)`, async page => {
    for (const material of MATERIALS) {
      await set(page, theme, material);
      const ground = (await pixels(page, { x: 0, y: 0, width: 8, height: 8 })).at(4, 4);
      for (const state of ["rest", "hover", "press"]) for (const [name, selector, dx] of [["checkbox", ".area-checkbox__control", 3], ["radio", ".area-radio__control", 3], ["switch", ".area-switch__track", 6], ["progress", ".area-progress", 20], ["slider", ".area-slider__fill", 20]]) {
        const r = await page.rect(selector), pressed = state === "press" && name !== "progress";
        await page.move(1, 1);
        if (state !== "rest") await page.move(r.x + dx, r.cy);
        if (pressed) await page.down();
        await page.frames();
        const image = await pixels(page, { x: Math.floor(r.x), y: Math.floor(r.y), width: 24, height: Math.ceil(r.height) + 1 });
        // A press on the Slider brings its knob to the pointer, so its fill is read before it.
        const ratio = contrast(image.at(r.x + (name === "slider" ? 6 : dx), r.cy), ground);
        if (pressed) { await page.up(); if (name === "checkbox" || name === "switch") await page.click({ x: r.x + dx, y: r.cy }); } // back on
        assert.ok(ratio >= 3, `${name} on ${material}, ${state}: ${ratio.toFixed(2)} to the page`);
      }
    }
  }, { timeout: 90000 });

  for (const theme of ["light", "dark"]) it(`${theme}: the surface Toolbar keeps its floating edge and lift on every material (C7B-02)`, async page => {
    await set(page, theme, null);
    const plain = await edge(page, TOOLBAR), own = (await page.style(TOOLBAR, "box-shadow")).split(/,(?![^(]*\))/).map(s => s.trim());
    for (const material of MATERIALS) {
      await set(page, theme, material);
      const read = await edge(page, TOOLBAR), shadow = await page.style(TOOLBAR, "box-shadow");
      assert.ok(read >= plain - 0.05, `${material}: edge ${read.toFixed(2)}, ${plain.toFixed(2)} with no material`);
      for (const layer of own) assert.ok(shadow.includes(layer), `${material}: the bar's own ${layer} is gone`);
    }
  });

  it("dark Glow: every bordered overlay has the one edge, a list opened from a field too (C7B-05)", async page => {
    await set(page, "dark", "glow");
    const menu = await edge(page, "[data-edge=menu] > *"), read = { drawer: await edge(page, ".area-drawer", "start") };
    for (const name of ["popover", "dialog", "palette"]) read[name] = await edge(page, `[data-edge=${name}] > *`);
    // A panel that opens over another part would be read against that part's ground.
    await page.eval(() => document.querySelectorAll("[data-edge], [data-text]").forEach(at => { at.style.visibility = "hidden"; }));
    for (const [name, trigger, surface] of [["select", ".area-custom-select__trigger", ".area-custom-select__listbox"], ["date", ".area-date-picker__trigger", ".area-date-picker__panel"]]) {
      await page.click(trigger); await page.settle();
      read[name] = await edge(page, surface);
      await page.press("Escape"); await page.settle();
    }
    assert.ok(menu > 2, `menu ${menu.toFixed(2)}`);
    for (const [name, value] of Object.entries(read)) assert.ok(Math.abs(value - menu) < 0.1, `${name} ${value.toFixed(2)}, menu ${menu.toFixed(2)}`);
  });

  it("dark Glass: the first row of a menu shows its hover, and its press past it (C7B-06)", async page => {
    await set(page, "dark", "glass");
    const row = await page.rect("[data-item=one]"), at = async () => { await page.frames(); return (await pixels(page, { x: row.x, y: row.y, width: row.width, height: row.height })).at(row.x + row.width - 8, row.cy); };
    await page.move(1, 1); const rest = await at();
    await page.move(row.cx, row.cy); const hover = await at();
    await page.down(); const press = await at(); await page.up();
    assert.ok(contrast(rest, hover) >= 1.15, `hover ${contrast(rest, hover).toFixed(3)}`);
    assert.ok(contrast(hover, press) >= 1.15, `press ${contrast(hover, press).toFixed(3)}`);
  });
});
