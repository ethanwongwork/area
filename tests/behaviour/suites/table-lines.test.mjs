// A table row is one line (system review 2026-12-22, SF-19; review of Phase 2, PR-03, PR-06). Fixture:
// fixtures/table-lines.jsx. Whatever control a cell holds, its words stand on the baseline of the row's words, a control
// with no words centres on their capitals, and none makes the row taller than words do.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

// The ink of each row, read from its picture at 3 to 1: the foot of the row's first word and of the control's, or the
// middle of a glyph or box against the middle of the first word's capital. A native value has no box to ask for.
const SCALE = 3;
const ROWS = () => [...document.querySelectorAll("tr[data-row]")].map(row => {
  const [first, cell] = row.children, name = row.dataset.row, at = row.closest("[data-case]").dataset.case, box = row.getBoundingClientRect();
  const x = el => el.getBoundingClientRect().left - box.left, control = cell.querySelector(".area-date-picker__trigger, .area-custom-select__trigger, .area-choice-label__title, .area-switch__label, .area-button__label, .area-time-field__segment, input:not([type=checkbox], [type=radio]), select");
  const mark = control ? null : cell.querySelector(".area-button__icon, input");
  const s = getComputedStyle(first), cv = document.createElement("canvas").getContext("2d"); cv.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  const words = control?.querySelector(".area-custom-select__value, .area-date-picker__value") ?? control ?? cell;
  const pad = parseFloat(getComputedStyle(words).paddingLeft) + parseFloat(getComputedStyle(words).borderLeftWidth);
  const m = mark?.getBoundingClientRect();
  return { at, name, top: box.top + scrollY, left: box.left + scrollX, width: box.width, height: box.height, first: x(first) + parseFloat(getComputedStyle(first).paddingLeft), words: x(words) + pad, cap: cv.measureText("T").actualBoundingBoxAscent, mark: m ? m.top + m.height / 2 - box.top : null };
});
// The lowest row of pixels in a 5 wide strip that differs from the strip's own first column of ground.
const FOOT = async (data, strips) => {
  const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob()), c = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height }).getContext("2d", { willReadFrequently: true });
  c.drawImage(image, 0, 0);
  return strips.map(({ x, w, y, h, m }) => {
    const d = c.getImageData(Math.round(x), Math.round(y), Math.round(w), Math.round(h)), px = (i, j) => d.data[(j * d.width + i) * 4], mid = Math.floor(m);
    // Down from the first line's middle: every word here starts on a stem (T, F, 1), which crosses it, and its foot is where the column turns to ground.
    let foot = -1;
    for (let i = 0; i < d.width; i++) { let j = mid; const ground = px(0, mid), ink = Math.abs(px(i, j) - ground) > 90; if (!ink) continue; while (j < d.height - 1 && Math.abs(px(i, j + 1) - ground) > 90) j++; foot = Math.max(foot, j + 1); }
    return foot < 0 ? null : (Math.round(y) + foot);
  });
};
let read;
const measure = page => read ??= (async () => {
  const out = {}, cases = Map.groupBy(await page.eval(ROWS), r => r.at);
  for (const [at, rows] of cases) {
    const from = rows[0], end = rows.at(-1), height = end.top + end.height - from.top;
    const { data } = await page.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: from.left, y: from.top, width: from.width, height, scale: SCALE } });
    const line = rows.find(r => r.name === "words").height; // the first line's middle, in every row
    const strips = rows.flatMap(r => [r.first, r.words].map(x => ({ x: (x - 0.5) * SCALE, w: 9 * SCALE, y: (r.top - from.top) * SCALE, h: r.height * SCALE, m: line * SCALE / 2 })));
    const feet = (await page.eval(FOOT, data, strips)).map((v, i) => v === null ? NaN : (v - Math.round(strips[i].y)) / SCALE);
    out[at] = Object.fromEntries(rows.map((r, i) => [r.name, { off: +(r.mark === null ? feet[2 * i + 1] - feet[2 * i] : r.mark - (feet[2 * i] - r.cap / 2)).toFixed(2), height: r.height }]));
  }
  return out;
})();

behaviour("table-lines", ({ it }) => {
  it("every control stands on its row's line, within half a pixel", async page => {
    const off = [];
    for (const [at, rows] of Object.entries(await measure(page))) for (const [name, r] of Object.entries(rows)) if (!(Math.abs(r.off) <= 0.5)) off.push(`${at} ${name} ${r.off}`);
    assert.deepEqual(off, []);
  }, { timeout: 120000 });
  it("no control makes its row taller than words do", async page => {
    const tall = [];
    for (const [at, rows] of Object.entries(await measure(page))) for (const [name, r] of Object.entries(rows)) if (!["first", "last", "checkbox described"].includes(name) && r.height > rows.words.height + 0.01) tall.push(`${at} ${name} ${r.height} (words ${rows.words.height})`);
    assert.deepEqual(tall, []);
  }, { timeout: 120000 });
});
