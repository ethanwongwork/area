// Focus rings (plan A6.1, A6.3; docs/CONTRAST.md, Focus). Fixture: fixtures/focus.jsx. Each control is focused by
// the keyboard (Tab, so :focus-visible holds), then its ring's computed colour and geometry are read with what it
// touches on each side: the ground behind the control, its edge or its fill. A ring must be drawn and clear 3:1 against
// both sides, at every Focus ring option, light and dark, at Selection Neutral (the shipped default, where the ring is a
// solid Button's own colour) and Accent, and at Contrast More, where every ring is 3px and off by the gap.
import assert from "node:assert/strict";
import { behaviour, must } from "../suite.mjs";

const RINGS = ["hug", "gap", "halo", "inset", "bold"];
const THEMES = ["light", "dark"];
// What carries each control's ring: the focused element itself, its field shell, or a part's ::before.
const CONTROLS = {
  "solid Button": { focus: "#solid" },
  "soft Button": { focus: "#soft" },
  "outline Button": { focus: "#outline" },
  "ghost Button": { focus: "#ghost" },
  "danger solid Button": { focus: "#danger" },
  "Input": { focus: "input#input, #input input", ring: ".area-input" },
  "Checkbox": { focus: "#checkbox, #checkbox input" },
  "checked Checkbox": { focus: "#checked, #checked input" },
  "Tab": { focus: "#tabs [role=tab][aria-selected=true], #tabs [role=tab]:first-child", pseudo: "::before" },
};

// Runs in the page: the ring and both of its sides as opaque colours, and their contrasts.
function measure(focusSel, ringSel, pseudo) {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const rgba = css => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = "#000"; ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (top, under) => { const a = top[3]; return [0, 1, 2].map(i => top[i] * a + under[i] * (1 - a)).concat(1); };
  const ground = el => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] === 1) break; } }
    return layers.reduceRight((acc, c) => over(c, acc), [255, 255, 255, 1]);
  };
  const lum = c => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
  const focused = document.activeElement;
  const el = ringSel ? focused.closest(ringSel) : focused;
  const cs = getComputedStyle(el, pseudo || null);
  const own = getComputedStyle(el);
  const bg = ground(el.parentElement);
  const fill = over(rgba(own.backgroundColor), bg);
  const borderW = parseFloat(own.borderTopWidth) || 0;
  const border = borderW ? over(rgba(own.borderTopColor), fill) : fill;
  let ring, width, offset, kind;
  if (pseudo) { kind = "pseudo border"; ring = rgba(cs.borderTopColor); width = parseFloat(cs.borderTopWidth); offset = 1; } // a part ring off the label
  else if (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) { kind = "outline"; ring = rgba(cs.outlineColor); width = parseFloat(cs.outlineWidth); offset = parseFloat(cs.outlineOffset); }
  else { kind = "edge"; ring = rgba(own.borderTopColor); width = borderW; offset = -borderW; } // Halo: the field's edge takes the ring
  ring = over(ring, bg);
  // The ring spans [offset, offset + width] from the border edge, outward positive.
  const at = d => d >= 0 ? bg : (-d <= borderW && kind !== "edge" ? border : fill);
  const outerSide = offset + width >= 0 ? bg : at(offset + width);
  const innerSide = offset > 0 ? bg : at(offset - 0.5);
  return { kind, width, offset, ring: ring.slice(0, 3), outer: ratio(ring, outerSide), inner: ratio(ring, innerSide), id: focused.id || focused.localName };
}

async function focusBy(page, selector) {
  for (let i = 0; i < 30; i++) {
    await page.press("Tab");
    if (await page.eval(s => document.activeElement?.matches(s) ?? false, selector)) { await page.frames(); return; }
  }
  throw new Error(`Tab never reached ${selector}`);
}

const ring = async (page, { focus, ring: on = null, pseudo = null }) => {
  await focusBy(page, focus);
  return page.eval(`(${measure})(${JSON.stringify(focus)}, ${JSON.stringify(on)}, ${JSON.stringify(pseudo)})`);
};
const check = (name, m) => {
  assert.ok(m.width >= 1, `${name}: no ring (${m.kind} ${m.width}px)`);
  assert.ok(m.outer >= 3 && m.inner >= 3, `${name}: the ring (${m.kind}, ${m.width}px at ${m.offset}) touches ${m.outer}:1 outside and ${m.inner}:1 inside; it needs 3:1 on both sides`);
};

behaviour("focus", ({ it }) => {
  const scopes = [
    ...RINGS.flatMap(r => THEMES.map(t => ({ label: `${r}, ${t}`, query: `?ring=${r}&theme=${t}` }))),
    ...THEMES.map(t => ({ label: `hug, ${t}, Selection Accent`, query: `?ring=hug&theme=${t}&selection=accent` })),
    ...THEMES.map(t => ({ label: `inset, ${t}, Selection Accent`, query: `?ring=inset&theme=${t}&selection=accent` })),
  ];
  for (const { label, query } of scopes) {
    for (const [name, spec] of Object.entries(CONTROLS)) {
      it(`${label}: the ${name}'s ring is drawn and clears 3:1 on both sides`, async page => {
        const m = await ring(page, spec);
        await page.step("ring", () => check(name, m));
      }, { query });
    }
  }

  // A solid fill never takes the ring flush on its edge (A6.1): off it by the gap, or inside it in the fill's own ink.
  for (const t of THEMES) {
    it(`hug, ${t}: a solid Button's ring stands off its fill by the gap`, async page => {
      const m = await ring(page, CONTROLS["solid Button"]);
      await page.step("offset", () => assert.equal(m.offset, 2, `the ring sits at ${m.offset}`));
    }, { query: `?ring=hug&theme=${t}` });
  }

  // Contrast More (A6.3): the Bold preset's 3px, off by the gap, at every Focus ring option.
  for (const r of RINGS) for (const t of THEMES) {
    it(`${r}, ${t}, Contrast More: rings are 3px and off by the gap`, async page => {
      for (const name of ["solid Button", "soft Button", "ghost Button", "Checkbox"]) {
        const m = await ring(page, CONTROLS[name]);
        await page.step(name, () => { assert.equal(m.width, 3, `${name} ring ${m.width}px`); assert.equal(m.offset, 2, `${name} ring at ${m.offset}`); check(name, m); });
      }
    }, { query: `?ring=${r}&theme=${t}&contrast=more` });
  }

  // A Menu row's keyboard indicator is its plate alone, never a ring and a plate (DESIGN_SYSTEM.md, the focus table).
  for (const r of RINGS) {
    it(`${r}: a Menu row shows focus by its plate alone`, async page => {
      await focusBy(page, "#trigger");
      await page.press("Enter");
      await page.waitFor(() => !!document.querySelector(".area-menu__item:is(:focus, [data-highlighted])"));
      await page.frames();
      const m = await page.eval(() => {
        const row = document.querySelector(".area-menu__item:is(:focus, [data-highlighted])");
        const cs = getComputedStyle(row), next = getComputedStyle(row.nextElementSibling ?? row);
        return { outline: cs.outlineStyle === "none" ? 0 : parseFloat(cs.outlineWidth), plate: cs.backgroundColor, rest: next.backgroundColor };
      });
      await page.step("plate", () => {
        must(m.plate !== undefined, "a highlighted row");
        assert.equal(m.outline, 0, `the row draws a ${m.outline}px ring over its plate`);
        assert.notEqual(m.plate, m.rest, "the focused row's plate is the resting row's");
      });
    }, { query: `?ring=${r}` });
  }
});

/*
 * Rings read off the screen (system review 2026-12-22, SF-03): a computed outline says nothing of what is painted. An
 * Alert's link had its ring clipped or removed and a palette cell's was covered by its own swatch, both with an outline
 * in their computed style. This walks the ring's line on a screenshot, along the straight of each side, and reads what
 * is drawn on it and just inside it.
 */
async function painted(page, selector, pseudo = null) {
  const spec = await page.eval((s, pseudo) => {
    const el = document.querySelector(s), cs = getComputedStyle(el, pseudo), own = el.getBoundingClientRect();
    const b = pseudo ? new DOMRect(own.x + parseFloat(cs.left), own.y + parseFloat(cs.top), parseFloat(cs.width), parseFloat(cs.height)) : own;
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d"); ctx.fillStyle = cs.outlineColor; ctx.fillRect(0, 0, 1, 1);
    return { box: [b.x, b.y, b.right, b.bottom], style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), offset: parseFloat(cs.outlineOffset), ink: [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)] };
  }, selector, pseudo);
  const { data } = await page.send("Page.captureScreenshot", { format: "png" });
  return page.eval(async (spec, data) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const canvas = document.createElement("canvas"); canvas.width = bitmap.width; canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true }); ctx.drawImage(bitmap, 0, 0);
    const at = (x, y) => [...ctx.getImageData(Math.floor(x), Math.floor(y), 1, 1).data.slice(0, 3)];
    const lum = c => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const [l, t, r, b] = spec.box, line = spec.offset + spec.width / 2, inside = spec.offset - 1;
    const sides = { top: (k, d) => [l + (r - l) * k, t - d], bottom: (k, d) => [l + (r - l) * k, b + d], left: (k, d) => [l - d, t + (b - t) * k], right: (k, d) => [r + d, t + (b - t) * k] };
    const out = {};
    for (const [side, point] of Object.entries(sides)) {
      let drawn = 0, least = Infinity; const N = 9;
      for (let i = 0; i < N; i++) {
        const k = 0.3 + 0.4 * i / (N - 1), on = at(...point(k, line));
        if (ratio(on, spec.ink) < 1.25) drawn++;
        least = Math.min(least, ratio(on, at(...point(k, inside))));
      }
      out[side] = { drawn: drawn / N, inside: Math.round(least * 100) / 100 };
    }
    return { ...spec, sides: out };
  }, spec, data);
}
const whole = (name, m) => {
  assert.notEqual(m.style, "none", `${name}: no outline`);
  assert.ok(m.width >= 2, `${name}: ${m.width}px`);
  for (const [side, s] of Object.entries(m.sides)) {
    assert.equal(s.drawn, 1, `${name}: the ring's ${side} is ${Math.round(s.drawn * 100)}% drawn (${JSON.stringify(m)})`);
    assert.ok(s.inside >= 3, `${name}: the ring's ${side} is ${s.inside}:1 on what it encloses; it needs 3:1`);
  }
};

behaviour("focus", ({ it }) => {
  for (const [label, scope] of [...THEMES.map(t => [`hug, ${t}`, `ring=hug&theme=${t}`]), ...THEMES.map(t => [`inset, ${t}`, `ring=inset&theme=${t}`]), ...THEMES.map(t => [`${t}, Contrast More`, `theme=${t}&contrast=more`])]) {
    it(`${label}: an Alert link's ring is painted whole in every layout`, async page => {
      for (const layout of ["single-line", "multiline", "banner"]) for (const tone of ["neutral", "danger"]) {
        await focusBy(page, `#${layout}-${tone}`);
        const m = await painted(page, `#${layout}-${tone}`);
        await page.step(`${layout}, ${tone}`, () => whole(`${layout}, ${tone}`, m));
      }
    }, { query: `?part=alert&${scope}` });

    it(`${label}: a path link's ring is painted whole, in one line with and without room, and its target is 24`, async page => {
      for (const id of ["crumb-480", "crumb-second-480", "crumb-150", "crumb-second-150", "crumb-markup", "crumb-wrapping"]) {
        await focusBy(page, `#${id}`);
        await page.settle();
        const m = await painted(page, `#${id}`, "::before");
        await page.step(id, () => whole(id, m));
        const reach = await page.eval(s => { const el = document.querySelector(s), b = el.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2;
          return [-11, 11].every(d => el.contains(document.elementFromPoint(x, y + d))); }, `#${id}`);
        await page.step(`${id}, target`, () => assert.ok(reach, `${id} is under 24 tall`));
      }
      const cut = await page.eval(() => { const t = document.querySelector("#crumb-150 .area-breadcrumb__text"); return t.scrollWidth > t.clientWidth; });
      assert.ok(cut, "without room the link's words shorten");
    }, { query: `?part=crumbs&${scope}` });

    it(`${label}: a flush Code block's ring is painted whole in a host that clips`, async page => {
      await focusBy(page, "#root pre, #root .area-code-block__body");
      const m = await painted(page, ".area-code-block");
      await page.step("ring", () => whole("code", m));
    }, { query: `?part=code&${scope}` });

    it(`${label}: a palette color's ring is painted whole, on white, on black and on the chosen color, by Tab and by arrows`, async page => {
      const swatch = "#palette .area-color-swatch-picker__cell:has(input:focus-visible) > .area-color-swatch";
      await focusBy(page, "#palette input");
      for (let i = 0; i < 9; i++) {
        await page.settle();
        const name = await page.eval(() => document.activeElement.value), m = await painted(page, swatch);
        await page.step(name, () => whole(name, m));
        await page.press("ArrowRight");
      }
    }, { query: `?part=palette&${scope}` });
  }

  // The chosen color and the focused one part ways when Tab lands on a group with none chosen.
  it("a palette with nothing chosen shows the ring on the first color", async page => {
    await focusBy(page, "#palette input");
    const m = await painted(page, "#palette .area-color-swatch-picker__cell:has(input:focus-visible) > .area-color-swatch");
    await page.step("ring", () => whole("first color", m));
  }, { query: "?part=palette&value=none" });

  // Zoom control's typed field (system review 2026-12-22, A1): no key reached it.
  const field = page => page.eval(() => document.activeElement?.matches(".area-zoom-control__field input") ?? false);
  const text = page => page.eval(() => document.activeElement?.textContent?.trim() || document.activeElement?.value);
  async function openZoom(page) { await focusBy(page, "#zoom"); await page.press("Enter"); await page.settle(); }
  it("zoom: the menu opens on the current zoom, and Up past the first row, Down past the last and Home reach the typed field, with a ring", async page => {
    await openZoom(page);
    assert.equal(await text(page), "Zoom to 100%", "opens on the checked preset");
    for (const [keys, back, row] of [[["ArrowUp", "ArrowUp", "ArrowUp", "ArrowUp", "ArrowUp"], "ArrowDown", "Zoom in"], [["End", "ArrowDown"], "ArrowUp", "Zoom to 200%"], [["Home"], "ArrowDown", "Zoom in"]]) {
      await page.step(keys.join(" "), async () => {
        for (const key of keys) { assert.equal(await field(page), false, `the field was reached before ${key}`); await page.press(key); }
        assert.equal(await field(page), true, JSON.stringify(await page.active()));
        const ring = await page.eval(() => { const cs = getComputedStyle(document.activeElement.closest(".area-input")); return cs.outlineStyle === "none" ? 0 : parseFloat(cs.outlineWidth); });
        assert.ok(ring >= 1, "the field shows its ring");
        await page.press(back);
        assert.equal(await text(page), row, `${back} goes on to the rows`);
      });
    }
  }, { query: "?part=zoom" });
  it("zoom: typing a number from the rows writes it in the field; Enter applies it and returns focus to the button", async page => {
    await openZoom(page);
    await page.step("type 150", async () => { await page.type("150"); await page.frames(); assert.equal(await field(page), true); assert.equal(await text(page), "150"); });
    await page.step("Enter", async () => {
      await page.press("Enter"); await page.settle();
      assert.equal(await page.eval(() => window.__zoom), 1.5);
      assert.equal(await page.eval(() => document.activeElement?.id), "zoom");
      assert.equal(await page.eval(() => document.querySelectorAll(":popover-open").length), 0);
    });
  }, { query: "?part=zoom" });
  it("zoom: letters still find a row, and Escape in the field closes the menu", async page => {
    await openZoom(page);
    await page.press("Home"); await page.press("Escape"); await page.settle();
    assert.equal(await page.eval(() => document.querySelectorAll(":popover-open").length), 0);
    assert.equal(await page.eval(() => document.activeElement?.id), "zoom");
    await page.press("Enter"); await page.settle(); await page.press("z");
    assert.equal(await field(page), false);
    assert.match(await text(page), /^Zoom/);
  }, { query: "?part=zoom" });
});
