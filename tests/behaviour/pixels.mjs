// Reading what the browser drew: a page's pixels, the contrast of every label over them, a part's edge. For the material
// suites (materials.test.mjs, materials-glass.test.mjs), where a computed style can't say what the eye gets.
const luminance = c => { const [r, g, b] = c.map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

export async function set(page, theme, material) {
  await page.eval((theme, material) => { const h = document.documentElement; h.dataset.areaTheme = theme; if (material) h.dataset.areaMaterial = material; else delete h.dataset.areaMaterial; }, theme, material);
  await page.frames();
}
/** A part of the page (all of it unless named) as pixels: { at(x, y) } in the page's CSS px. Decoded in the page, which has the PNG decoder. */
export async function pixels(page, box = { x: 0, y: 0, width: 1200, height: 800 }) {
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
/** Every label's lowest contrast against what is painted behind its letters: Map of name → { ratio, off, ink }. A label is a
 *  `data-text` host, named by it; with `data-words` each of its texts is one, and a name used twice keeps the lower. */
export async function labels(page) {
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
        out.push({ name: `${host.dataset.text}${"words" in host.dataset || host.dataset.text === "segmented" ? " " + n.data : ""}`, off: "off" in host.dataset, ink: [red, green, blue], alpha: alpha / 255 * opacity, x: r.x, y: r.y + r.height * 0.22, w: r.width, h: r.height * 0.56 });
      }
    }
    // A placeholder on the part itself has no text node.
    for (const el of document.querySelectorAll("[data-words] .area-command-palette__input")) {
      const r = el.getBoundingClientRect(); cv.clearRect(0, 0, 1, 1); cv.fillStyle = getComputedStyle(el, "::placeholder").color; cv.fillRect(0, 0, 1, 1);
      const [red, green, blue, alpha] = cv.getImageData(0, 0, 1, 1).data;
      out.push({ name: `${el.closest("[data-text]").dataset.text} ${el.placeholder}`, off: false, ink: [red, green, blue], alpha: alpha / 255, x: r.x + 2, y: r.y + r.height / 2 - 6, w: 40, h: 12 });
    }
    const style = document.createElement("style"); style.id = "no-ink"; style.textContent = "*, ::placeholder { -webkit-text-fill-color: transparent !important; }"; document.head.append(style);
    return out;
  });
  await page.frames();
  const image = await pixels(page);
  await page.eval(() => document.getElementById("no-ink").remove());
  return new Map(list.map(({ name, off, ink, alpha, x, y, w, h }) => {
    let ratio = Infinity;
    for (let py = y; py < y + h; py += 1) for (let px = x; px < x + w; px += 2) { const under = image.at(px, py); ratio = Math.min(ratio, contrast(ink.map((v, i) => v * alpha + under[i] * (1 - alpha)), under)); }
    return [name, { ratio, off, ink }];
  }).sort((a, b) => b[1].ratio - a[1].ratio));
}
/** Holds a pseudo-class state on every Button and Chip at once, without a pointer. */
export async function force(page, states) {
  await page.send("DOM.enable"); await page.send("CSS.enable");
  const { root } = await page.send("DOM.getDocument", { depth: 0 });
  const { nodeIds } = await page.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "[data-force]" });
  for (const nodeId of nodeIds) await page.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: states });
  await page.frames();
}
/** The strongest step across an element's edge at one side, from 4 outside to 4 inside. */
export async function edge(page, selector, side = "top") {
  const r = await page.rect(selector), image = await pixels(page, { x: Math.round(r.x) - 8, y: Math.round(r.y) - 8, width: Math.ceil(r.width) + 16, height: Math.ceil(r.height) + 16 });
  const at = side === "top" ? i => image.at(r.x + r.width * 0.4, Math.round(r.y) - 4 + i) : i => image.at(Math.round(r.x) - 4 + i, r.y + r.height * 0.6);
  return Math.max(...Array.from({ length: 9 }, (_, i) => contrast(at(0), at(i))));
}
