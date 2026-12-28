import { describe, expect, it } from "vitest";
import { SRGB, parseHex, rgbToOklab } from "./oklab.ts";
import { ACCENT_HUES, ACCENT_STRENGTHS, SOLID_STEPS, solidPressedCss, withStrength } from "./generate.ts";
import { PRESSED_SOLIDS } from "./presets.ts";
import { apcaMagnitude } from "./contrast.ts";
import { resolveTheme } from "../semantic/resolve.ts";
import { derivedTokens } from "../emit/base.ts";

const L = (hex: string) => rgbToOklab(parseHex(hex), SRGB).L;

/** A solid's rest, hover and press are one move (system review C-04, SF-06, 2026-12-22): the press never turns back. */
describe("solid press", () => {
  const steps = (t: Record<string, string>, tone: string) => [t[`${tone}-solid`]!, t[`${tone}-solid-hover`]!, t[`${tone}-solid-pressed`]!].map(L) as [number, number, number];
  for (const theme of ["light", "dark"] as const) {
    it(`${theme}: every tone presses on past its hover, the way the hover went`, () => {
      const { tokens } = resolveTheme({ theme, neutral: "neutral", accent: "blue" });
      for (const tone of PRESSED_SOLIDS) {
        const [rest, hover, press] = steps(tokens, tone);
        expect(Math.sign(press - hover), tone).toBe(Math.sign(hover - rest));
        expect(Math.abs(press - hover), tone).toBeGreaterThan(0.01);
      }
    });
    it(`${theme}: every tone darkens on hover and on press (owner, 2026-12-28, P3-13)`, () => {
      const { tokens } = resolveTheme({ theme, neutral: "neutral", accent: "blue" });
      for (const tone of PRESSED_SOLIDS) { const [rest, hover, press] = steps(tokens, tone); expect(rest, tone).toBeGreaterThan(hover); expect(hover, tone).toBeGreaterThan(press); }
    });
    it(`${theme}: so does every accent at every Shade, but a dark fill whose black label is already at its floor at some strength`, () => {
      for (const accent of ACCENT_HUES) for (const step of ["auto", ...SOLID_STEPS] as const) {
        const { tokens } = resolveTheme({ theme, neutral: "neutral", accent: String(accent), solid: { light: step, dark: step } });
        const [rest, hover] = steps(tokens, "accent");
        if (hover > rest) expect({ theme, label: tokens["fg-on-accent"], atFloor: Math.min(...ACCENT_STRENGTHS.map(n => apcaMagnitude("#000000", withStrength(tokens["accent-solid"]!, n)))) < 63.6 }, `${accent} ${step}`).toEqual({ theme: "dark", label: "#000000", atFloor: true });
      }
    }, 60_000);
    it(`${theme}: so does every accent at every Shade`, () => {
      for (const accent of ACCENT_HUES) for (const step of ["auto", ...SOLID_STEPS] as const) {
        const [rest, hover, press] = steps(resolveTheme({ theme, neutral: "neutral", accent: String(accent), solid: { light: step, dark: step } }).tokens, "accent");
        if (hover !== rest) expect((press - hover) * (hover - rest), `${accent} ${step}`).toBeGreaterThanOrEqual(0);
      }
    }, 60_000);
  }
  it("the dark neutral solid steps down", () => {
    const [rest, hover, press] = steps(resolveTheme({ theme: "dark", neutral: "neutral", accent: "blue" }).tokens, "neutral");
    expect(rest).toBeGreaterThan(hover);
    expect(hover).toBeGreaterThan(press);
  });
  it("the stylesheet derives each from its own tone and the Pressed fill setting", () => {
    const css = derivedTokens() as Record<string, string>;
    for (const tone of PRESSED_SOLIDS)
      expect(css[`--area-${tone}-solid-pressed`]).toBe(solidPressedCss(`var(--area-${tone}-solid)`, `var(--area-${tone}-solid-hover)`, "var(--area-fill-pressed-step)"));
  });
});
