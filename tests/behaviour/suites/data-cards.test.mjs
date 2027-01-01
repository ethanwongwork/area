// Charts, tables, cards and players at their edges (system review 2026-12-22, phase 5, C5C). Fixture: fixtures/data-cards.jsx.
import assert from "node:assert/strict";
import { behaviour } from "../suite.mjs";

behaviour("data-cards", ({ it }) => {
  const forced = async (page, fn) => {
    await page.send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
    try { await page.settle(); await fn(); } finally { await page.send("Emulation.setEmulatedMedia", { features: [] }); }
  };

  for (const query of ["", "?rtl"]) it(`rows pass under a sticky header and first column, and a control that takes focus is clear of both${query && " (rtl)"} (C5C-04, C5C-05)`, async page => {
    await page.settle();
    const seen = await page.eval(() => {
      const wrap = document.querySelector("#sticky .area-table-wrapper"), rtl = document.dir === "rtl", under = [];
      wrap.scrollIntoView({ block: "center" });
      // Every offset puts some control under the column or the header; what is drawn there is the cell that sticks.
      for (let i = 0; i <= 12; i++) {
        wrap.scrollLeft = (rtl ? -1 : 1) * i * 12; wrap.scrollTop = i * 9;
        for (const input of wrap.querySelectorAll("tbody input")) {
          const b = input.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2;
          const head = wrap.querySelector("thead th:last-child").getBoundingClientRect(), name = input.closest("tr").cells[0].getBoundingClientRect();
          const box = wrap.getBoundingClientRect(), inside = r => x > r.left + 9 && x < r.right - 9;
          if (y < box.top + 9 || y > box.bottom - 18 || !inside(box)) continue; // out of sight
          if (y > head.bottom + 9 ? !inside(name) : y > head.bottom - 9) continue; // clear of both, or half under
          const top = document.elementFromPoint(x, y);
          under.push(Boolean(top?.closest("thead, tr > :first-child")));
        }
      }
      return under;
    });
    assert.ok(seen.length > 0 && seen.every(Boolean), `${seen.filter(ok => !ok).length} of ${seen.length} controls show over what sticks`);
    await page.eval(() => { const wrap = document.querySelector("#sticky .area-table-wrapper"); wrap.scrollTop = 9999; wrap.scrollLeft = (document.dir === "rtl" ? -1 : 1) * 9999; [...wrap.querySelectorAll("tbody input")].at(-1).focus(); });
    for (let i = 0; i < 20; i++) {
      await page.press("Tab", { modifiers: ["Shift"] });
      await page.frames();
      const clear = await page.eval(() => {
        const at = document.activeElement, cell = at.closest("#sticky td, #sticky tbody th"); if (!cell) return null;
        const b = at.getBoundingClientRect(), head = document.querySelector("#sticky thead th:last-child").getBoundingClientRect(), name = cell.parentElement.cells[0].getBoundingClientRect();
        return [b.top - head.bottom, cell.cellIndex === 0 ? 0 : document.dir === "rtl" ? name.left - b.right : b.left - name.right];
      });
      if (clear) assert.ok(clear.every(by => by >= -1), `step ${i}: ${clear} clear of the header and the column`);
    }
  }, { query, timeout: 60000 });

  it("a wide flush table scrolls in its own width, and a narrow one has nothing to scroll (C5C-05b)", async page => {
    const [wide, past, plain] = await page.eval(() => {
      const w = document.querySelector("#flush .area-table-wrapper"), box = document.querySelector("#flush").getBoundingClientRect(), r = w.getBoundingClientRect(), pad = parseFloat(getComputedStyle(w).paddingLeft);
      return [w.scrollWidth - w.clientWidth, Math.max(box.left - r.left, r.right - box.right) - pad, w.scrollHeight - w.clientHeight];
    });
    assert.ok(wide > 50, `it scrolls (${wide})`);
    assert.ok(past <= 0.5, `it stays in its width (${past} past)`);
    assert.equal(plain, 0, "it does not scroll up and down");
  }, { fresh: false });

  it("an interactive flush table widens no scroller around it, and its selected row still hangs past both ends (C5C-05b, C5C-05c)", async page => {
    assert.deepEqual(await page.eval(() => ["#host", "#host-wide"].map(at => { const el = document.querySelector(at); return el.scrollWidth - el.clientWidth; })), [0, 0]);
    const [shadow, side] = await page.eval(() => { document.getAnimations().forEach(one => one.effect.getComputedTiming().iterations !== Infinity && one.finish()); const cell = document.querySelector("#host tr[aria-selected] > :first-child"), s = getComputedStyle(cell, "::before"); return [s.boxShadow, getComputedStyle(cell).getPropertyValue("--_flush-side")]; });
    assert.match(shadow, /-10px 0px 0px 0px, .* 10px 0px 0px 0px$/, `${shadow} (${side})`);
  }, { fresh: false });

  for (const query of ["?charts", "?charts&big", "?charts&rtl"]) it(`a donut's total and label stand clear of the ring, every digit of a grouped number kept${query.includes("&") ? ` (${query.split("&")[1]})` : ""} (C5C-10)`, async page => {
    const read = await page.eval(() => [...document.querySelectorAll("[data-donut]")].map(at => {
      const [ring, thick] = { sm: [128, 12], md: [160, 14], lg: [192, 16] }[at.dataset.donut.slice(0, 2)], box = at.querySelector(".area-chart__svg").getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
      const texts = [...at.querySelectorAll("text")];
      const reach = Math.max(...texts.flatMap(t => { const r = t.getBoundingClientRect(), half = parseFloat(getComputedStyle(t).fontSize) * 0.36, mid = (r.top + r.bottom) / 2; return [r.left, r.right].flatMap(px => [mid - half, mid + half].map(py => Math.hypot(px - x, py - y))); }));
      return { at: at.dataset.donut, clear: ring / 2 - thick - reach, total: texts.filter(t => t.matches(".area-chart__center")).map(t => t.textContent).join("") };
    }));
    assert.equal(read.length, 16);
    for (const r of read) { assert.ok(r.clear >= 2, `${r.at}: ${r.clear} from the ring`); assert.ok(r.total.endsWith("…") ? /unbroken|sm 923/.test(r.at) : r.total.replace(/\D/g, "") === r.at.split(" ")[1], `${r.at}: ${r.total}`); }
  }, { query, timeout: 60000 });

  it("a donut whose total is 0 draws its ring as an empty track (C5C-16)", async page => {
    const read = () => page.eval(() => [...document.querySelectorAll("[data-zero]")].map(at => { const track = at.querySelector(".area-chart__track"), s = getComputedStyle(track), probe = document.body.appendChild(document.createElement("i")); probe.style.color = "var(--area-fill-track)"; const token = getComputedStyle(probe).color; probe.remove(); return { wide: Math.round(track.getBBox().width), same: s.fill === token, stroke: s.stroke, marks: at.querySelectorAll(".area-chart__mark").length, total: at.querySelector(".area-chart__center").textContent }; }));
    assert.deepEqual((await read()).map(({ stroke, ...r }) => r), [128, 160, 192].map(wide => ({ wide, same: true, marks: 0, total: "0" })));
    await forced(page, async () => { for (const r of await read()) assert.notEqual(r.stroke, "none", "forced colors draw its bounds"); });
  }, { query: "?charts" });

  it("a press sets a Design card down (C5C-03)", async page => {
    const lift = () => page.eval(() => getComputedStyle(document.querySelector("#design .area-design-card__ground")).boxShadow);
    const point = await page.eval(() => { const el = document.querySelector("#design .area-design-card__ground"); el.scrollIntoView({ block: "center" }); const b = el.getBoundingClientRect(); return [b.x + 10, b.y + 10]; });
    await page.move(...point); await page.settle();
    const hovered = await lift();
    await page.down(); await page.settle();
    assert.notEqual(await lift(), hovered);
    await page.up(); await page.move(0, 0);
  }, { fresh: false });

  // The owner's answers of 2026-12-28 (docs/specs/design-card.md): changing one is his decision.
  it("a frame's name goes below it with an overlay, inside without one, and where a caption says (C5C-12)", async page => {
    assert.deepEqual(await page.eval(() => ["inside", "open", "caption"].map(id => { const box = s => document.querySelector(`#frame-${id} ${s}`).getBoundingClientRect(); return box(".area-design-card__name").top >= box(".area-design-card__ground").bottom ? "below" : "inside"; })), ["below", "inside", "inside"]);
  }, { fresh: false });

  for (const theme of ["light", "dark"]) it(`a scrim is drawn only where the picture runs under the name, which reads where there is none; a filled picture has its room (C5C-13, ${theme})`, async page => {
    await page.eval(theme => { document.documentElement.dataset.areaTheme = theme; }, theme); await page.settle();
    const [plain, reveal, tall] = await page.eval(() => {
      const at = document.createElement("canvas").getContext("2d"), rgb = c => { at.clearRect(0, 0, 1, 1); at.fillStyle = c; at.fillRect(0, 0, 1, 1); return [...at.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const lum = c => { const [r, g, b] = rgb(c).map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const read = id => { const words = document.querySelector(`#frame-${id} .area-design-card__caption`), [x, y] = [getComputedStyle(words.querySelector(".area-design-card__name")).color, getComputedStyle(document.querySelector(`#frame-${id} .area-design-card__ground`)).backgroundColor].map(lum).sort((m, n) => n - m); return { scrim: getComputedStyle(words).backgroundImage.includes("gradient"), ink: rgb(getComputedStyle(words).color).join(), ratio: (x + 0.05) / (y + 0.05) }; };
      return [read("scrim"), read("reveal"), document.querySelector("#frame-scrim .area-design-card__design").getBoundingClientRect().height];
    });
    assert.deepEqual([plain.scrim, reveal.scrim, reveal.ink], [false, true, "255,255,255"]);
    assert.ok(plain.ratio >= 4.5, `the name reads ${plain.ratio.toFixed(2)}:1`);
    assert.ok(tall > 100, `the picture is ${tall} tall`);
  });

  it("a revealed overlay has its scrim only where the placed design reaches under its words (C5C-13, RV2-04)", async page => {
    const seen = await page.eval(() => ["under", "clear"].map(id => {
      const at = document.querySelector(`#frame-${id}`), words = at.querySelector(".area-design-card__overlay"), style = getComputedStyle(words);
      return { scrim: style.backgroundImage.includes("gradient"), ink: style.color, runs: at.querySelector(".area-design-card__design").getBoundingClientRect().bottom > words.firstElementChild.getBoundingClientRect().top, page: getComputedStyle(at.querySelector(".area-design-card__ground")).color };
    }));
    assert.deepEqual(seen.map(card => [card.runs, card.scrim]), [[true, true], [false, false]]);
    assert.equal(seen[1].ink, seen[1].page, "without a scrim, the text ink");
  }, { fresh: false });

  // The scrim's own promise, read from the screen: white words, and the detail's fainter ones, over a white picture.
  for (const query of ["", "?big"]) for (const theme of ["light", "dark"]) it(`words on a scrim over a white picture read 4.5:1 (RV2-03, ${theme}${query})`, async page => {
    await page.eval(theme => { document.documentElement.dataset.areaTheme = theme; }, theme); await page.settle();
    for (const [name, want] of [["phone", 2], ["fill", 2], ["small", 2], ["overlay", 1]]) await page.step(name, async () => {
      await page.eval(name => document.querySelector(`[data-white="${name}"]`).scrollIntoView({ block: "center" }), name);
      await page.hover(`[data-white="${name}"] .area-design-card__ground`); await page.settle();
      const words = await page.eval(name => [...document.querySelectorAll(`[data-white="${name}"] :is(.area-design-card__overlay > span, .area-design-card__ground > .area-design-card__caption > :is(.area-design-card__name, .area-design-card__detail))`)].map(el => {
        const line = el.getBoundingClientRect(), style = getComputedStyle(el), middle = line.top + line.height / 2, at = document.createElement("canvas").getContext("2d");
        at.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`; const cap = at.measureText("N").actualBoundingBoxAscent;
        el.style.visibility = "hidden";
        return { alpha: Number(style.opacity), white: style.color, x: line.left + 2, y: Math.floor(middle - cap / 2) };
      }), name);
      assert.equal(words.length, want);
      await page.frames();
      const { data } = await page.send("Page.captureScreenshot", { format: "png" });
      for (const word of words) {
        assert.match(word.white, /^(oklch\(1 0 0\)|rgb\(255, 255, 255\))$/);
        const ratio = await page.eval(async (data, { alpha, x, y }) => {
          const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob()), at = new OffscreenCanvas(image.width, image.height).getContext("2d"), k = image.width / innerWidth;
          at.drawImage(image, 0, 0); const behind = [...at.getImageData(x * k, y * k, 1, 1).data].slice(0, 3);
          const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
          return (lum(behind.map(v => 255 * alpha + v * (1 - alpha))) + 0.05) / (lum(behind) + 0.05);
        }, data, word);
        assert.ok(ratio >= 4.5, `${JSON.stringify(word)} reads ${ratio.toFixed(2)}:1 at its cap`);
      }
    });
  }, { query, timeout: 60000 });

  it("in forced colors an interactive frame, a bare card and the card look show hover and press in the system's highlight (C5C-19, RV2-05, C7B-14)", page => forced(page, async () => {
    const edge = name => page.eval(name => { const at = document.querySelector(`[data-frame="${name}"] .area-design-card__ground`), probe = at.appendChild(document.createElement("i")); probe.style.cssText = "forced-color-adjust:none;color:Highlight"; const out = [getComputedStyle(at).borderTopColor, getComputedStyle(probe).color]; probe.remove(); return out; }, name);
    for (const name of ["well", "surface", "head", "stack", "plain", "color", "bare", "bare-fill", "card", "still"]) await page.step(name, async () => {
      await page.move(0, 0); await page.settle(); const [rest, highlight] = await edge(name); assert.notEqual(rest, highlight);
      const [x, y] = await page.eval(name => { const at = document.querySelector(`[data-frame="${name}"] .area-design-card__ground`); at.scrollIntoView({ block: "center" }); const b = at.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, name);
      const want = name === "still" ? rest : highlight;
      await page.move(x, y); await page.settle(); assert.equal((await edge(name))[0], want, "hover");
      await page.down(); await page.settle(); assert.equal((await edge(name))[0], want, "press"); await page.up();
    });
  }), { query: "?frames", timeout: 60000 });

  it("in forced colors a focused card that is chosen looks chosen, inside the same ring (C7B-13)", page => forced(page, async () => {
    const read = async name => {
      await page.eval(name => document.querySelector(`[data-frame="${name}"] .area-design-card`).focus({ focusVisible: true }), name); await page.settle();
      return page.eval(name => {
        const at = document.querySelector(`[data-frame="${name}"] .area-design-card__ground`);
        const probe = at.appendChild(document.createElement("i")); probe.style.cssText = "forced-color-adjust:none;color:Highlight"; const highlight = getComputedStyle(probe).color; probe.remove();
        const s = getComputedStyle(at); return { border: s.borderTopColor, ring: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor} ${s.outlineOffset}`, highlight };
      }, name);
    };
    await page.press("Tab"); // the keyboard, so focus is visible
    const chosen = await read("chosen"), other = await read("well");
    assert.match(chosen.ring, /^solid/); assert.equal(chosen.ring, other.ring, "one ring");
    assert.equal(chosen.border, chosen.highlight); assert.notEqual(other.border, other.highlight);
  }), { query: "?frames" });

  it("a boxed frame's room and header tools count its edge and its mat, a pill stays a pill and Corner 0 is square (P3-06, P3-22)", async page => {
    const read = () => page.eval(() => ["head .area-design-card__room", "head .area-design-card__tools .area-button", "stack .area-design-card__room"].map(at => { const [name, part] = [at.split(" ")[0], at.slice(at.indexOf(" ") + 1)]; return parseFloat(getComputedStyle(document.querySelector(`[data-frame="${name}"] ${part}`)).borderTopLeftRadius); }));
    assert.deepEqual(await read(), [7, 7, 7]);
    await page.eval(() => { document.documentElement.dataset.areaRadius = "0"; }); await page.settle();
    assert.deepEqual(await read(), [0, 0, 0]);
  });

  for (const theme of ["light", "dark"]) it(`an interactive frame and a bare card answer hover and press, a press on a control inside is its own, and the ink stays (C5C-19, ${theme})`, async page => {
    await page.eval(theme => { document.documentElement.dataset.areaTheme = theme; }, theme);
    const look = name => page.eval(name => { const at = document.querySelector(`[data-frame="${name}"]`), s = getComputedStyle(at.querySelector(".area-design-card__ground")); return { edge: s.borderTopColor, fill: s.backgroundColor, ink: getComputedStyle(at.querySelector(".area-design-card__name")).color }; }, name);
    for (const name of ["well", "surface", "below", "head", "stack", "plain", "color", "bare", "bare-fill", "still"]) await page.step(name, async () => {
      await page.move(0, 0); await page.settle();
      const rest = await look(name);
      const [x, y, cx, cy] = await page.eval(name => { const at = document.querySelector(`[data-frame="${name}"]`); at.scrollIntoView({ block: "center" }); const b = at.querySelector(".area-design-card__ground").getBoundingClientRect(), c = at.querySelector(".area-button")?.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, c ? c.x + c.width / 2 : 0, c ? c.y + c.height / 2 : 0]; }, name);
      await page.move(x, y); await page.settle(); const hover = await look(name);
      await page.down(); await page.settle(); const press = await look(name); await page.up();
      if (name === "still") { assert.deepEqual([hover, press], [rest, rest]); return; }
      assert.notDeepEqual(hover, rest, "hover shows"); assert.notDeepEqual(press, hover, "the press outranks the hover");
      assert.deepEqual([hover.ink, press.ink], [rest.ink, rest.ink]);
      if (name === "color") assert.equal(press.fill, rest.fill, "a color keeps its paint");
      if (cx) { await page.move(cx, cy); await page.settle(); await page.down(); await page.settle(); assert.deepEqual(await look(name), hover, "a press on its control"); await page.up(); }
    });
  }, { query: "?frames", timeout: 60000 });

  it("an immersive card's text stands midway between the picture's room and its footer, on one ground (C5C-08)", async page => {
    const [above, under, gap] = await page.eval(() => {
      const box = s => document.querySelector(`#immersive-footer ${s}`).getBoundingClientRect(), card = box(".area-card"), title = box(".area-card__title"), foot = box(".area-card__footer"), pad = card.bottom - foot.bottom;
      return [title.top - card.top - pad, foot.top - title.bottom, foot.top - box(".area-card__content").bottom];
    });
    assert.ok(Math.abs(above - (under - gap)) <= 1, `${above} above, ${under - gap} under`);
  }, { fresh: false });

  it("in forced colors a color keeps its paint, a player its tracks, and a selected row its whole fill (C5C-06b, C5C-07, C5C-07b)", page => forced(page, async () => {
    const [color, range, cells] = await page.eval(() => {
      const probe = document.querySelector("#player .area-video-player").appendChild(Object.assign(document.createElement("input"), { type: "range", className: "area-video-player__range" }));
      const out = [getComputedStyle(document.querySelector("#color .area-design-card__ground")).backgroundColor, getComputedStyle(probe).forcedColorAdjust, [...document.querySelectorAll('#flush tr[aria-selected="true"] > *')].map(c => getComputedStyle(c).backgroundColor)];
      probe.remove();
      return out;
    });
    assert.equal(color, "rgb(226, 34, 68)");
    assert.equal(range, "none");
    assert.equal(new Set(cells).size, 1, `the row's heading is filled as its cells are (${[...new Set(cells)].join(" / ")})`);
  }), { fresh: false });

  it("an immersive card's words stand on its own ground at any height (C5C-08)", async page => {
    const list = await page.eval(() => [...document.querySelectorAll("[data-immersive]")].map(at => at.dataset.immersive));
    for (const name of list) {
      const boxes = await page.eval(name => {
        const at = document.querySelector(`[data-immersive="${name}"]`); at.scrollIntoView({ block: "center" });
        const canvas = document.createElement("canvas").getContext("2d");
        return [...at.querySelectorAll(".area-card__title, .area-card__description")].map(el => { const b = el.getBoundingClientRect(); canvas.fillStyle = getComputedStyle(el).color; canvas.fillRect(0, 0, 1, 1); const ink = [...canvas.getImageData(0, 0, 1, 1).data.slice(0, 3)]; el.style.color = "transparent"; return { box: [b.x, b.y, b.width, b.height], ink }; });
      }, name);
      await page.settle();
      const { data } = await page.send("Page.captureScreenshot", { format: "png" });
      const least = await page.eval(async (data, boxes) => {
        const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob()), k = bitmap.width / innerWidth;
        const ctx = Object.assign(document.createElement("canvas"), { width: bitmap.width, height: bitmap.height }).getContext("2d"); ctx.drawImage(bitmap, 0, 0);
        const lum = c => { const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
        return Math.min(...boxes.map(({ box: [x, y, w, h], ink }) => { const d = ctx.getImageData(x * k, y * k, w * k, h * k).data, a = lum(ink); let low = 99; for (let i = 0; i < d.length; i += 4) { const b = lum([d[i], d[i + 1], d[i + 2]]); low = Math.min(low, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)); } return low; }));
      }, data, boxes);
      await page.step(name, () => assert.ok(least >= 4.5, `${name}: ${least.toFixed(2)}:1`));
    }
  }, { timeout: 60000 });

  it("slots straight in a horizontal card stack beside its media (C5C-14)", async page => {
    const [media, title, description] = await page.eval(() => [".area-card__media", ".area-card__title", ".area-card__description"].map(s => { const b = document.querySelector(`#straight ${s}`).getBoundingClientRect(); return { x: b.x, y: b.y, right: b.right }; }));
    assert.equal(title.x, description.x);
    assert.ok(description.y > title.y && title.x > media.right);
  }, { fresh: false });

  it("a carousel is a stop only while it scrolls (C5C-15)", async page => {
    assert.deepEqual(await page.eval(() => [...document.querySelectorAll("#carousels ul")].map(ul => ul.getAttribute("tabindex"))), [null, "0"]);
  });

  it("a player calls its host's handlers, and a prevented click does not play (C5C-19b)", async page => {
    await page.eval(() => document.querySelector("#player video").click());
    await page.eval(() => { const root = document.querySelector("#player .area-video-player"); root.dispatchEvent(new KeyboardEvent("keydown", { key: "x", bubbles: true })); root.focus(); });
    const [calls, tab] = await page.eval(() => [window.__calls, document.querySelector("#player .area-video-player").tabIndex]);
    for (const name of ["click", "key", "focus"]) assert.ok(calls.includes(name), `${name} (${calls})`);
    assert.equal(tab, -1);
  });

  it("many language tabs scroll in the header, which keeps its title and its copy; the code is the one named stop (C5C-11, C5C-18)", async page => {
    const read = await page.eval(() => {
      const at = document.querySelector("#code .area-code-block"), box = at.getBoundingClientRect(), pre = at.querySelector("pre");
      return { copy: box.right - at.querySelector(".area-code-block__actions").getBoundingClientRect().right, title: at.querySelector(".area-code-block__title").getBoundingClientRect().width, list: (list => [list.scrollWidth - list.clientWidth, list.getBoundingClientRect().left - at.querySelector(".area-code-block__title").getBoundingClientRect().right, at.querySelector(".area-code-block__actions").getBoundingClientRect().left - list.getBoundingClientRect().right])(at.querySelector("[role=tablist]")), stops: at.querySelectorAll(".area-code-block__body [tabindex='0'], .area-code-block__body[tabindex]").length, role: pre.getAttribute("role"), named: Boolean(document.getElementById(pre.getAttribute("aria-labelledby"))), short: document.querySelector("#code-short pre").tabIndex };
    });
    assert.ok(read.copy >= 0, `the copy is ${-read.copy} past the block`);
    assert.ok(read.list[0] > 0 && read.list[1] >= 0 && read.list[2] >= 0, `the tabs scroll between the title and the copy (${read.list})`);
    assert.ok(read.title >= 40, `the title keeps ${read.title}`);
    assert.deepEqual([read.stops, read.role, read.named, read.short], [1, "tabpanel", true, -1]);
  }, { fresh: false });

  it("a picture that can't load gives way to the image icon (C5C-20)", async page => {
    await page.eval(() => document.querySelector("#broken").scrollIntoView()); // Asset card's picture loads when it is near
    await page.waitFor(() => !document.querySelector("#broken img"));
    const [images, icons] = await page.eval(() => [document.querySelectorAll("#broken img").length, document.querySelectorAll("#broken [class$='__missing'] svg").length]);
    assert.deepEqual([images, icons], [0, 2]);
    const wide = await page.eval(() => Math.max(...[...document.querySelectorAll("#broken [class$='__missing'] svg")].map(svg => svg.getBoundingClientRect().width)));
    assert.ok(wide <= 32, `the icon is an icon, not a picture (${wide})`);
  }, { fresh: false });

  for (const query of ["?charts", "?charts&big", "?charts&rtl"]) it(`a chart's x labels stay inside it and apart, however long they are${query.includes("&") ? ` (${query.split("&")[1]})` : ""} (C5C-02)`, async page => {
    const read = await page.eval(() => [...document.querySelectorAll("[data-chart]")].map(at => {
      const plot = at.querySelector(".area-chart__svg").getBoundingClientRect();
      const boxes = [...at.querySelectorAll(".area-chart__tick[dominant-baseline]")].map(text => text.getBoundingClientRect()).sort((a, b) => a.left - b.left);
      return { at: at.dataset.chart, count: boxes.length, out: Math.max(0, ...boxes.map(b => Math.max(plot.left - b.left, b.right - plot.right))), gap: Math.min(99, ...boxes.slice(1).map((b, i) => b.left - boxes[i].right)) };
    }));
    assert.equal(read.length, 14);
    for (const r of read) {
      assert.ok(r.count > 0, `${r.at}: it has a label`);
      assert.ok(r.out <= 0.6, `${r.at}: a label runs ${r.out} past the plot`);
      assert.ok(r.gap >= 7.95, `${r.at}: labels ${r.gap} apart`);
    }
  }, { query, timeout: 60000 });

  it("a chart of small numbers labels each gridline with its own value (C5C-01)", async page => {
    const ticks = await page.eval(() => [...document.querySelectorAll('[data-chart="bar small"] .area-chart__tick:not([dominant-baseline])')].map(t => t.textContent));
    assert.equal(new Set(ticks).size, ticks.length, ticks.join(" "));
    assert.ok(ticks.some(t => /^0\.00\d/.test(t)), ticks.join(" "));
  }, { query: "?charts", fresh: false });

  it("three hundred rows of bars are a pixel wide or more, inside the plot (C5C-09)", async page => {
    const [least, past] = await page.eval(() => { const at = document.querySelector('[data-chart="many"]'), plot = at.querySelector("svg").getBoundingClientRect(), bars = [...at.querySelectorAll("path.area-chart__mark")].map(b => b.getBoundingClientRect()); return [Math.min(...bars.map(b => b.width)), Math.max(...bars.map(b => b.right)) - plot.right]; });
    assert.ok(least >= 0.99, `${least} wide`);
    assert.ok(past <= 0.5, `${past} past the plot`);
  }, { query: "?charts", fresh: false });
});
