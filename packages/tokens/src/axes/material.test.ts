import { describe, expect, it } from "vitest";
import { AXES } from "./registry.ts";
import { WCAG, wcagContrastHex } from "../color/contrast.ts";
import { mixOklab } from "../color/generate.ts";
import { resolveTheme } from "../semantic/resolve.ts";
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
  const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as C;
  const hex = (c: C) => `#${c.map(x => Math.round(x).toString(16).padStart(2, "0")).join("")}`;
  const over = (under: C, c: C, a: number) => under.map((x, i) => x * (1 - a) + c[i]! * a) as C;
  const WHITE: C = [255, 255, 255], BLACK: C = [0, 0, 0];
  const worst = (id: string, theme: "light" | "dark", tone: string) => {
    const t = resolveTheme({ theme, neutral: "neutral", accent: "blue" }).tokens, light = theme === "light";
    const { levers = {}, switches = {} } = MATERIAL_BUNDLES[id]!, g = (levers.gradient ?? 0) / 8, s = (levers.sheen ?? 0) / 8;
    const lit = rgb(switches["gradient-color"] === "accent" ? mixOklab("#ffffff", t["accent-solid"]!, 0.55) : "#ffffff");
    let low = Infinity;
    for (const state of ["", "-hover"]) for (let y = 0.28; y <= 0.74; y += 0.01) {
      let c = rgb(t[`${tone}-solid${state}`]!);
      if (switches["sheen-shape"] === "band") { if (y < 0.495) c = over(c, WHITE, s * (light ? 0.55 : 0.2)); }
      else c = over(c, WHITE, s * (light ? 0.7 : 0.22) * Math.max(0, 1 - y / 0.62));
      if (switches["gradient-shape"] === "radial") c = over(c, lit, g * (light ? 0.55 : 0.28) * Math.max(0, 1 - (y - 0.05) / 1.1 / 0.6));
      else c = y < 0.5 ? over(c, lit, g * (light ? 0.45 : 0.24) * (1 - y / 0.5)) : over(c, BLACK, g * (light ? 0.22 : 0.4) * (y - 0.5) * 2);
      low = Math.min(low, wcagContrastHex(t[`fg-on-${tone}`]!, hex(c)));
    }
    return low;
  };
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
