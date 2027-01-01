// Every material, light and dark, measured in rendered pixels (audit C7B-01, -02, -05, -06; owner, 2026-12-30, C7B-04, C7B-07,
// RV3-01, RV3-02, GLOW-STROKE). Fixture: fixtures/materials.jsx.
// material.test.ts models the paint of a label on a solid; this reads what the browser drew, so a state rule that takes
// a fill, an edge or a lift away fails here, whichever property did it.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";
import { contrast, edge, force, labels, pixels, set } from "../pixels.mjs";

const MATERIALS = ["none", "glass", "tactile", "jelly", "soft", "aero", "glow"];
const STATES = { rest: [], hover: ["hover"], press: ["hover", "active"], focus: ["focus", "focus-visible"] };
const TOOLBAR = "[data-edge=toolbar] > *";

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
      for (const state of ["rest", "hover", "press"]) for (const [name, selector, dx, up = 0] of [["checkbox", ".area-checkbox__control", 3, 3], ["radio", ".area-radio__control", 3], ["switch", ".area-switch__track", 6], ["progress", ".area-progress", 20], ["slider", ".area-slider__fill", 20]]) {
        const r = await page.rect(selector), pressed = state === "press" && name !== "progress";
        await page.move(1, 1);
        if (state !== "rest") await page.move(r.x + dx, r.cy);
        if (pressed) await page.down();
        await page.frames();
        const image = await pixels(page, { x: Math.floor(r.x), y: Math.floor(r.y), width: 24, height: Math.ceil(r.height) + 1 });
        // A press on the Slider brings its knob to the pointer, so its fill is read before it. The box is read above its
        // tick, whose end is at this height: a box on a whole pixel gave the tick's own white.
        const ratio = contrast(image.at(r.x + (name === "slider" ? 6 : dx), r.cy - up), ground);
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
    assert.ok(contrast(rest, hover) >= 1.13, `hover ${contrast(rest, hover).toFixed(3)}`); // 1.133 at the owner's #242424 (RV3-02); a level darker reads 1.12
    assert.ok(contrast(hover, press) >= 1.15, `press ${contrast(hover, press).toFixed(3)}`);
  });

  it("dark Glass: a hovered row at the top of a menu stays apart from a selected one (RV3-02)", async page => {
    await set(page, "dark", "glass");
    const row = await page.rect("[data-item=one]"), chosen = await page.rect("[data-item=four]");
    const at = async r => { await page.frames(); return (await pixels(page, { x: r.x, y: r.y, width: r.width, height: r.height })).at(r.x + r.width - 8, r.cy); };
    await page.eval(() => document.querySelector("[data-item=four]").setAttribute("data-selected", ""));
    await page.move(row.cx, row.cy);
    const apart = contrast(await at(row), await at(chosen));
    assert.ok(apart >= 1.06, `${apart.toFixed(3)} from the selected row`);
  });

  it("light Glow: an overlay's edge is as strong as with no material, over any page (RV3-01)", async page => {
    for (const ground of ["", "#808080"]) {
      await page.eval(ground => { document.body.style.background = ground; }, ground);
      const at = async name => { const r = await page.rect(`[data-edge=${name}] > *`), image = await pixels(page, { x: Math.round(r.x), y: Math.round(r.y), width: 80, height: 4 }); return image.at(Math.round(r.x) + 60, Math.round(r.y)); };
      for (const name of ["menu", "popover", "palette"]) {
        await set(page, "light", null); const plain = await at(name);
        await set(page, "light", "glow"); const read = await at(name);
        assert.ok(contrast(plain, read) < 1.02, `${name} on ${ground || "the page"}: ${read}, ${plain} with no material`);
      }
    }
  });

  for (const theme of ["light", "dark"]) it(`${theme} Glow: a Button's edge goes from light to shade, and none of it shows inside a clear one (GLOW-STROKE)`, async page => {
    await set(page, theme, "glow");
    for (const variant of ["solid", "outline", "soft"]) {
      const r = await page.rect(`[data-text="${variant} neutral"]`), image = await pixels(page, { x: Math.round(r.x), y: Math.round(r.y), width: Math.ceil(r.width), height: Math.ceil(r.height) }), x = r.x + 12;
      const top = image.at(x, r.y), foot = image.at(x, r.y + r.height - 1), light = c => c[0] + c[1] + c[2];
      assert.ok(light(top) - light(foot) >= 30, `${variant}: ${top} to ${foot}`);
      if (variant === "outline") { const inside = [2, 5, r.height - 5, r.height - 3].map(y => image.at(x, r.y + y)); assert.ok(Math.max(...inside.map(light)) - Math.min(...inside.map(light)) <= 6, `inside ${inside.join(" / ")}`); }
    }
  });

  for (const theme of ["light", "dark"]) it(`${theme} Aero: a colored Button's hover shows, and its press is darker (C7B-07)`, async page => {
    await page.move(1, 1); await set(page, theme, "aero");
    // Read under the label, where the band ends: the mean of its channels, at rest, hovered and pressed.
    const read = async states => {
      await force(page, states);
      const out = new Map();
      for (const tone of ["info", "success", "danger", "discovery"]) { const r = await page.rect(`[data-text="solid ${tone}"]`), c = (await pixels(page, { x: Math.floor(r.x), y: Math.floor(r.y), width: 12, height: Math.ceil(r.height) + 1 })).at(r.x + 6, r.y + r.height * 0.6); out.set(tone, (c[0] + c[1] + c[2]) / 3); }
      return out;
    };
    const rest = await read([]), hover = await read(["hover"]), press = await read(["hover", "active"]);
    await force(page, []);
    for (const [tone, value] of rest) {
      assert.ok((value - hover.get(tone)) / value >= 0.09, `${tone}: ${value.toFixed(1)} to ${hover.get(tone).toFixed(1)} hovered`);
      assert.ok(press.get(tone) < hover.get(tone), `${tone}: ${hover.get(tone).toFixed(1)} hovered, ${press.get(tone).toFixed(1)} pressed`);
    }
  });

  for (const theme of ["light", "dark"]) it(`${theme}: a Button over a color takes no material, in any variant or state (RV4-01)`, async page => {
    await page.move(1, 1);
    // The ground around each one is its own color, so what is drawn there is the Button's. Its paint is
    // the same to the letter, and so are the pixels, but for a few on an edge (under 1%; a material's
    // light moved a third): the page under the parts differs, and a ghost Button, which no material ever named, moves by as many.
    const paint = () => page.eval(() => [...document.querySelectorAll("[data-over] > *")].map(at => { const c = getComputedStyle(at); return ["color", "backgroundColor", "backgroundImage", "boxShadow", "borderColor", "outlineColor", "opacity", "filter"].map(name => `${name} ${c[name]}`); }));
    const boxes = await page.eval(() => [...document.querySelectorAll("[data-over]")].map(at => { const r = at.getBoundingClientRect(), b = at.firstElementChild; return { name: b.dataset.text, x: Math.ceil(r.x), y: Math.ceil(r.y), width: Math.floor(r.right) - Math.ceil(r.x), height: Math.floor(r.bottom) - Math.ceil(r.y) }; }));
    assert.equal(boxes.length, 6);
    const read = async () => { const out = []; for (const box of boxes) { const image = await pixels(page, box), all = []; for (let y = box.y; y < box.y + box.height; y++) for (let x = box.x; x < box.x + box.width; x++) all.push(image.at(x, y)); out.push(all); } return out; };
    for (const [state, pseudo] of Object.entries(STATES)) {
      await set(page, theme, null); await force(page, pseudo); await page.settle();
      const plain = await read(), own = await paint();
      for (const material of MATERIALS.slice(1)) {
        await set(page, theme, material); await page.settle();
        assert.deepEqual(await paint(), own, `${material}, ${state}: the paint`);
        const now = await read();
        boxes.forEach(({ name }, i) => { const moved = plain[i].filter((c, at) => c.some((v, k) => Math.abs(v - now[i][at][k]) > 1)).length; assert.ok(moved < plain[i].length / 100, `${name} on ${material}, ${state}: ${moved} of ${plain[i].length} pixels differ`); });
      }
    }
    await force(page, []);
  }, { timeout: 90000 });

  for (const theme of ["light", "dark"]) it(`${theme}: a Button over a color gains contrast when hovered and again when pressed, in white, a soft one too, and in black (C7B-04)`, async page => {
    await set(page, theme, null);
    const read = async states => { await force(page, states); const all = await labels(page); return ["white", "white soft", "black"].map(ink => all.get(`over ${ink}`).ratio); };
    const rest = await read([]), hover = await read(["hover"]), press = await read(["hover", "active"]);
    await force(page, []);
    for (const i of [0, 1]) assert.ok(rest[i] >= 4.5 && hover[i] > rest[i] + 0.8 && press[i] > hover[i] + 0.6, `${["white", "white soft"][i]} ${[rest, hover, press].map(v => v[i].toFixed(2))}`);
    // A black label's plate is its own ink, as before: it dims the ground, and passes.
    assert.ok(hover[2] < rest[2] && press[2] < hover[2] && press[2] >= 4.5, `black ${[rest, hover, press].map(v => v[2].toFixed(2))}`);
  });
});
