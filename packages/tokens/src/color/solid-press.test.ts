import { describe, expect, it } from "vitest";
import { SRGB, clampRgb, oklchToRgb, parseHex, rgbToOklab, toHex } from "./oklab.ts";
import { maxChromaAt } from "./gamut.ts";
import { solidHoverHex } from "./scale.ts";
import { ACCENT_HUES, ACCENT_STRENGTHS, SOLID_STEPS, type SolidStep, solidPressed, solidPressedCss, withStrength } from "./generate.ts";
import { PRESSED_SOLIDS } from "./presets.ts";
import { wcagContrastHex } from "./contrast.ts";
import { resolveTheme } from "../semantic/resolve.ts";
import { brandScale, nearestShade } from "../semantic/brand.ts";
import { derivedTokens } from "../emit/base.ts";

const L = (hex: string) => rgbToOklab(parseHex(hex), SRGB).L;

const SHADES = ["auto", ...SOLID_STEPS] as const;
/** Each named accent's rest, hover and press at Auto, in light, and in dark where it differs: as they were before P3-13's resting move. */
const NAMED: Record<string, [light: string, dark?: string]> = {
  blue: ["#006df5 #0160d9 #0253be"],
  indigo: ["#5c5dfe #5150e5 #4643cc"],
  purple: ["#8d4df3 #7d41da #6d35c2"],
  pink: ["#df127d #c7026e #b0005f"],
  red: ["#e80945 #cf033c #b70033"],
  orange: ["#fe9c51 #fe8c30 #fd7b00", "#fe9c51 #f49c5a #ea9c62"],
  yellow: ["#f9ba1d #f3b303 #edac00"],
  lime: ["#a7e433 #98d500 #89c600"],
  green: ["#00853c #007734 #00692c"],
  teal: ["#00766a #00665c #00564e"],
  cyan: ["#007fa0 #006e8b #005d77"],
};
const ACCENTS = [...Object.keys(NAMED), ...ACCENT_HUES.map(String)];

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
    it(`${theme}: so does every accent, named or by hue, at every Shade and Accent strength (owner, 2026-12-30, P3-13)`, () => {
      const lighten: string[] = [];
      for (const accent of ACCENTS) for (const step of SHADES) for (const accentStrength of ACCENT_STRENGTHS) {
        const [rest, hover, press] = steps(resolveTheme({ theme, neutral: "neutral", accent, solid: { light: step, dark: step }, accentStrength }).tokens, "accent");
        if (!(rest > hover && hover > press)) lighten.push(`${accent} ${step} ${accentStrength}`);
      }
      expect(lighten).toEqual([]);
    }, 300_000);
  }
  it("nine accent fills rest lighter than their rung to make room, all in dark, by .020 of lightness at most (P3-13)", () => {
    const fills = new Map<string, string>(), settings: string[] = [];
    let most = 0;
    for (const theme of ["light", "dark"] as const) for (const accent of ACCENTS) for (const step of SHADES) {
      const { tokens, roles } = resolveTheme({ theme, neutral: "neutral", accent, solid: { light: step, dark: step } });
      const level = step === "auto" ? roles.accent.solid.level[theme] : roles.accent.solidSteps[step].level;
      const rung = roles.accent.steps.find(s => s.level === level)!.hex, rest = tokens["accent-solid"]!;
      if (rest === rung) continue;
      settings.push(`${theme} ${accent}`);
      fills.set(rung, rest);
      expect(L(rest), `${accent} ${step}`).toBeGreaterThan(L(rung));
      most = Math.max(most, L(rest) - L(rung));
    }
    expect(Object.fromEntries(fills)).toEqual({
      "#ff958d": "#ff9890", "#fe985b": "#fe9c61", "#fe9731": "#fe9e45", "#f89f02": "#faa111", "#01c4f7": "#02c5f8",
      "#09c2fe": "#21c4fe", "#48b9ff": "#58beff", "#73b9ff": "#76bbff", "#77b3ff": "#81b9ff",
    });
    expect(most).toBeLessThanOrEqual(0.02);
    expect(settings).toHaveLength(25);
    expect(settings.filter(s => !/^dark \d+$/.test(s))).toEqual([]);
  });
  it("the named accents keep their fills", () => {
    const paint = (theme: "light" | "dark", accent: string) => { const { tokens } = resolveTheme({ theme, neutral: "neutral", accent }); return ["", "-hover", "-pressed"].map(s => tokens[`accent-solid${s}`]).join(" "); };
    for (const [accent, [light, dark]] of Object.entries(NAMED)) expect({ light: paint("light", accent), dark: paint("dark", accent) }, accent).toEqual({ light, dark: dark ?? light });
  });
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

/** Any colour can be a brand's: the ones contrast/brand.test.ts samples, from the same seed. */
describe("a brand's solid", () => {
  let seed = 20261026;
  const random = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const colour = () => { const l = 0.2 + random() * 0.75, h = random() * 360, C = random() * maxChromaAt(l, h, SRGB); return toHex(clampRgb(oklchToRgb({ L: l, C, h }, SRGB))); };
  const brands = ["#667fff", "#00b65c", "#e5e12d", "#4d80e6", "#808080", "#f5feff", "#0e1415", "#ff0000", "#00ff66", "#ffff00", "#1a237e", "#402d15", "#000000", ...Array.from({ length: 500 }, colour)];
  const built = new Map<string, ReturnType<typeof brandScale>["scale"]>();
  const scaleOf = (hex: string, theme: "light" | "dark") => {
    const key = `${hex} ${theme}`;
    if (!built.has(key)) built.set(key, brandScale("brand-primary", hex, theme).scale);
    return built.get(key)!;
  };
  const paint = (hex: string, theme: "light" | "dark", step?: SolidStep) => {
    const scale = scaleOf(hex, theme), at = scale.solidSteps[step ?? nearestShade(scale, hex)];
    const rung = scale.steps.find(s => s.level === at.level)!.hex, hover = solidHoverHex(scale.steps, at);
    return { rest: rung, hover, press: solidPressed(rung, hover), fg: at.fg };
  };
  for (const theme of ["light", "dark"] as const) it(`${theme}: a dark primary goes to the first rung that is really darker (C7C-13), and its white label gains`, () => {
    const lighten: string[] = [];
    let dark = 0;
    for (const hex of brands) for (const step of [undefined, ...SOLID_STEPS]) {
      const { rest, hover, fg } = paint(hex, theme, step);
      if (fg !== "#ffffff") continue;
      dark++;
      for (const strength of ACCENT_STRENGTHS) {
        const [from, over] = [withStrength(rest, strength), withStrength(hover, strength)];
        if (!(L(from) > L(over) && L(over) > L(solidPressed(from, over)))) lighten.push(`${hex} ${step ?? "own"} at ${strength}: ${from} ${over}`);
      }
      if (wcagContrastHex(fg, hover) < wcagContrastHex(fg, rest)) lighten.push(`${hex} ${step ?? "own"}: label`);
    }
    expect(dark).toBeGreaterThan(1000);
    expect(lighten).toEqual([]);
  }, 300_000);
  it("the colour the owner was shown", () => {
    for (const theme of ["light", "dark"] as const) expect(paint("#1a237e", theme)).toMatchObject({ rest: "#1a237e", hover: "#182265", press: "#171f4d", fg: "#ffffff" });
  });
  it("a brand's button rests at the colour it was given: no resting move, so only in dark, under a black label, can its fill still lighten", () => {
    for (const theme of ["light", "dark"] as const) for (const hex of brands) {
      expect(Object.values(scaleOf(hex, theme).solidSteps).filter(s => s.lift !== 0), hex).toEqual([]);
      const { rest, hover, fg } = paint(hex, theme);
      if (L(hover) > L(rest)) expect({ theme, fg }, hex).toEqual({ theme: "dark", fg: "#000000" });
    }
  }, 300_000);
});
