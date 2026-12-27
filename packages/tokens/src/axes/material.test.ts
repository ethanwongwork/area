import { describe, expect, it } from "vitest";
import { AXES } from "./registry.ts";
import { WCAG, wcagContrastHex } from "../color/contrast.ts";
import { mixOklab } from "../color/generate.ts";
import { resolveTheme } from "../semantic/resolve.ts";
import { PREFIX } from "./schema.ts";
import { MATERIAL_BUNDLES, MATERIAL_LEVERS, materialDefaults, materialDerived, materialRules } from "./material.ts";

describe("material (docs/research/astra/materials/27-levers)", () => {
  const rules = materialRules();
  const bundle = (id: string) => rules.find(([selector]) => selector === `[data-area-material="${id}"]`)![1];

  it("sets every input in every bundle, so a nested bundle never inherits its parent's", () => {
    const keys = Object.keys(bundle("none")).sort();
    for (const id of Object.keys(MATERIAL_BUNDLES)) expect(Object.keys(bundle(id)).sort()).toEqual(keys);
  });

  it("is None with no attribute: every lever and gate 0", () => {
    const defaults = materialDefaults();
    for (const { id } of MATERIAL_LEVERS) expect(defaults[`--area-material-${id}`]).toMatch(/^0(deg)?$/);
    for (const [name, value] of Object.entries(defaults)) if (/-(radial|accent|band|lit|solid|double|neutral|icons|none|centre|away|gradient)$/.test(name) && !name.endsWith("material-gradient")) expect(value, name).toBe("0");
  });

  it("emits a rule for every lever step after the bundles, so a lever wins over its bundle", () => {
    const firstLever = rules.findIndex(([selector]) => selector.startsWith("[data-area-material-"));
    const lastBundle = rules.map(([selector]) => selector.startsWith("[data-area-material=")).lastIndexOf(true);
    expect(firstLever).toBeGreaterThan(lastBundle);
    for (const { id } of MATERIAL_LEVERS) expect(rules.some(([selector]) => selector === `[data-area-material-${id}="8"]` || selector === `[data-area-material-${id}="345"]`)).toBe(true);
  });

  it("never paints `none` inside a list, and stays out of every axis's namespace", () => {
    for (const [name, value] of Object.entries(materialDerived())) expect(value, name).not.toMatch(/(?<![-\w])none\b/);
    for (const axis of AXES) for (const ns of axis.namespaces) expect(ns.startsWith("--area-material-")).toBe(false);
  });
});

/**
 * A bundle's fill paints (gradient and sheen) lie between a solid and its label, so each bundle is measured under the
 * label (system review SS-10, 2026-12-22): the image `materialDerived` writes for a primary part, light from the top,
 * composited in sRGB over the solid at rest and hovered, at every height a label's glyphs cover (28% to 74% of a Button).
 */
describe("material: a label on a primary part", () => {
  type C = [number, number, number];
  type Paint = { c: C; a: number };
  const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as C;
  const hex = (c: C) => `#${c.map(x => Math.round(x).toString(16).padStart(2, "0")).join("")}`;
  const over = (under: C, { c, a }: Paint) => under.map((x, i) => x * (1 - a) + c[i]! * a) as C;
  // The emitted CSS is read, never restated (system review PR-16): a gradient that changes in material.ts changes what
  // is measured here, and one written in a form this can't read throws.
  const split = (css: string, at = ",") => {
    const out = [""];
    let depth = 0;
    for (const ch of css) {
      depth += ch === "(" ? 1 : ch === ")" ? -1 : 0;
      if (ch === at && depth === 0) out.push(""); else out[out.length - 1] += ch;
    }
    return out.map(part => part.trim()).filter(Boolean);
  };
  const call = (css: string, name: string) => css.startsWith(`${name}(`) && css.endsWith(")") ? split(css.slice(name.length + 1, -1)) : null;
  // A percentage reads as its fraction and an angle in radians.
  const number = (css: string): number => {
    const js = css.replace(/([\d.]+)%/g, "($1/100)").replace(/([\d.]+)deg/g, "($1*Math.PI/180)").replace(/\bcalc\(/g, "(").replace(/\b(sin|cos|min)\(/g, "Math.$1(");
    if (!/^[\d\s.+\-*/(),]*$/.test(js.replace(/Math\.(sin|cos|min|PI)/g, ""))) throw new Error(`not a number: ${css}`);
    return Function(`return ${js}`)() as number;
  };
  const colour = (css: string, light: boolean): Paint => {
    if (css === "transparent") return { c: [0, 0, 0], a: 0 };
    if (css === "white") return { c: [255, 255, 255], a: 1 };
    if (/^#[\da-f]{6}$/i.test(css)) return { c: rgb(css), a: 1 };
    const themed = call(css, "light-dark"), mix = call(css, "color-mix"), plain = call(css, "rgb");
    if (themed) return colour(themed[light ? 0 : 1]!, light);
    if (plain) { const [channels, alpha] = split(plain[0]!, "/"); return { c: channels!.split(" ").map(Number) as C, a: Math.min(1, number(alpha!)) }; }
    if (mix?.[0] === "in srgb" && mix[2] === "transparent") { const [of, share] = split(mix[1]!, " "); return { c: colour(of!, light).c, a: Math.min(1, number(share!)) }; }
    if (mix?.[0] === "in oklab") { const [to, share] = split(mix[2]!, " "); return { c: rgb(mixOklab(hex(colour(mix[1]!, light).c), to!, number(share!))), a: 1 }; }
    throw new Error(`not a colour this reads: ${css}`);
  };
  /** The paint of one emitted gradient on the part's vertical centre line, `y` of the way down. */
  const paintAt = (css: string, y: number, light: boolean): Paint => {
    const linear = call(css, "linear-gradient"), radial = call(css, "radial-gradient");
    const stops: Array<{ at: number | null; paint: Paint }> = (linear ?? radial)!.slice(1).flatMap(stop => {
      const [paint, ...places] = split(stop, " ");
      return (places.length ? places.map(number) : [null]).map(place => ({ at: place, paint: colour(paint!, light) }));
    });
    // A lever that is off draws nothing, wherever the light is (Soft tilts it, and has neither gradient nor sheen).
    if (stops.every(stop => stop.paint.a === 0)) return { c: [0, 0, 0], a: 0 };
    let at: number;
    if (linear) {
      const down = -Math.cos(number(linear[0]!));
      if (Math.abs(Math.abs(down) - 1) > 1e-9) throw new Error(`measured with the light from the top, not ${linear[0]}`);
      at = down > 0 ? y : 1 - y;
    } else {
      const [size, place] = radial![0]!.split(" at "), [cx, cy] = split(place!, " ").map(number);
      if (Math.abs(cx! - 0.5) > 1e-9) throw new Error(`off the centre line: ${place}`);
      at = Math.abs(y - cy!) / number(split(size!, " ")[1]!);
    }
    stops[0]!.at ??= 0; stops.at(-1)!.at ??= 1;
    if (stops.some(stop => stop.at === null)) throw new Error(`a middle stop without a place: ${css}`);
    if (at <= stops[0]!.at!) return stops[0]!.paint;
    const next = stops.findIndex(stop => stop.at! >= at);
    if (next < 0) return stops.at(-1)!.paint;
    // Between two stops CSS mixes premultiplied, so a colour fading to transparent keeps its hue.
    const from = stops[next - 1]!, to = stops[next]!, t = to.at === from.at ? 1 : (at - from.at!) / (to.at! - from.at!);
    const a = from.paint.a * (1 - t) + to.paint.a * t;
    return { a, c: a ? from.paint.c.map((x, i) => (x * from.paint.a * (1 - t) + to.paint.c[i]! * to.paint.a * t) / a) as C : [0, 0, 0] };
  };
  const inputs = (id: string) => ({ ...materialDefaults(), ...materialRules().find(([selector]) => selector === `[data-area-material="${id}"]`)![1], ...materialDerived() });
  /** The gradients a primary part paints under a bundle, the bottom one first, every `var()` filled in. */
  const images = (id: string, tokens: Readonly<Record<string, string>>) => {
    const set: Record<string, string> = inputs(id);
    const fill = (css: string): string => css.replace(/var\((--[\w-]+)\)/g, (_, name: string) => {
      const value = set[name] ?? tokens[name.replace(PREFIX, "")];
      if (value === undefined) throw new Error(`${name} is set nowhere`);
      return fill(value);
    });
    return split(fill(set["--area-material-primary-image"]!)).reverse();
  };
  const worst = (id: string, theme: "light" | "dark", tone: string) => {
    const t = resolveTheme({ theme, neutral: "neutral", accent: "blue" }).tokens as Record<string, string>, light = theme === "light";
    const layers = images(id, t);
    let low = Infinity;
    for (let y = 0.28; y <= 0.74; y += 0.01) {
      const paints = layers.map(layer => paintAt(layer, y, light));
      for (const state of ["", "-hover"]) low = Math.min(low, wcagContrastHex(t[`fg-on-${tone}`]!, hex(paints.reduce(over, rgb(t[`${tone}-solid${state}`]!)))));
    }
    return low;
  };
  it("reads the emitted image: nothing with no material, the light and the dark end of a gradient", () => {
    const t = resolveTheme({ theme: "light", neutral: "neutral", accent: "blue" }).tokens as Record<string, string>;
    for (const layer of images("none", t)) for (const y of [0, 0.3, 0.7, 1]) expect(paintAt(layer, y, true).a, layer).toBe(0);
    const [gradient, radial, , band] = images("jelly", t).reverse();
    expect(paintAt(gradient!, 0, true)).toMatchObject({ c: [255, 255, 255] });
    expect(paintAt(gradient!, 0, true).a).toBeGreaterThan(paintAt(gradient!, 0.25, true).a);
    expect(paintAt(gradient!, 0.5, true).a).toBe(0);
    expect(paintAt(gradient!, 1, true)).toMatchObject({ c: [0, 0, 0] });
    expect(paintAt(gradient!, 1, true).a).toBeGreaterThan(0);
    for (const off of [radial!, band!]) expect(paintAt(off, 0.1, true).a).toBe(0);
  });
  it("the neutral solid's label keeps 4.5:1 in every bundle", () => {
    for (const id of Object.keys(MATERIAL_BUNDLES)) for (const theme of ["light", "dark"] as const)
      expect(worst(id, theme, "neutral"), `${id} ${theme}`).toBeGreaterThanOrEqual(WCAG.TEXT);
  });
  it("so do the bright solids under a black label", () => {
    for (const id of Object.keys(MATERIAL_BUNDLES)) for (const theme of ["light", "dark"] as const) for (const tone of ["warning", "caution"])
      expect(worst(id, theme, tone), `${id} ${theme} ${tone}`).toBeGreaterThanOrEqual(WCAG.TEXT);
  });
  /**
   * KNOWN FAILURES, not a floor: a white label on a coloured solid has 4.61 to 4.75:1 with no material, so any light over
   * it goes under 4.5. The worst of the four white-labelled tones per bundle, as recorded 2026-12-22; a lower one fails,
   * and so does one that has come right (delete its entry). The fix is the owner's: a deeper fill under a material, or
   * light that stops short of the label.
   */
  const KNOWN: Readonly<Record<string, number>> = {
    "glass light": 3.68, "glass dark": 4.34, "jelly light": 3.44, "jelly dark": 4.11, "aero light": 2.85, "aero dark": 3.84, "glow light": 4.24, "glow dark": 4.41,
  };
  it("a coloured solid's white label fails only where recorded, and no further", () => {
    for (const id of Object.keys(MATERIAL_BUNDLES)) for (const theme of ["light", "dark"] as const) {
      const low = Math.min(...["accent", "danger", "success", "discovery"].map(tone => worst(id, theme, tone))), known = KNOWN[`${id} ${theme}`];
      if (known === undefined) expect(low, `${id} ${theme}`).toBeGreaterThanOrEqual(WCAG.TEXT);
      else { expect(low, `${id} ${theme} got worse`).toBeGreaterThanOrEqual(known); expect(low, `${id} ${theme} is fixed: delete its entry`).toBeLessThan(WCAG.TEXT); }
    }
  });
});
