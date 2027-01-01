/**
 * Locks the APCA implementation to its canonical anchor values and to the reference package.
 *
 * Area ships its own few lines (contrast.ts) and no contrast library (owner, D-65). `apca-w3`'s
 * constants have changed between revisions, so the package is pinned to an exact version and
 * used only here; this test is what makes a slip in ours, or an accidental bump of theirs, loud
 * instead of silently shifting every contrast verdict in the system.
 */
// @ts-expect-error -- apca-w3 ships no type declarations.
import { APCAcontrast, sRGBtoY } from "apca-w3";
import { describe, expect, it } from "vitest";
import { apcaContrast, wcagContrastHex } from "./contrast.ts";

const bytes = (hex: string) => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
const reference = (text: string, ground: string) => Number(APCAcontrast(sRGBtoY(bytes(text)), sRGBtoY(bytes(ground))));
const hexOf = (value: number) => `#${value.toString(16).padStart(6, "0")}`;

describe("APCA", () => {
  it("reproduces the published anchor values", () => {
    expect(apcaContrast("#000000", "#ffffff")).toBeCloseTo(106.04, 1);
    expect(apcaContrast("#ffffff", "#000000")).toBeCloseTo(-107.88, 1);
    expect(apcaContrast("#888888", "#ffffff")).toBeCloseTo(63.06, 1);
  });

  it("equals apca-w3 for every pair of grays, both ways round", () => {
    const grays = Array.from({ length: 256 }, (_, v) => hexOf(v * 0x010101));
    const off = grays.flatMap(text => grays.filter(ground => apcaContrast(text, ground) !== reference(text, ground)).map(ground => `${text} on ${ground}`));
    expect(off).toEqual([]);
  });

  it("equals apca-w3 across the sRGB cube", () => {
    // A fixed stride through the 16.7 million colors, each pair unrelated in hue and lightness.
    const off: string[] = [];
    for (let i = 0; i < 200_000; i++) {
      const text = hexOf((i * 7_368_787) % 0x1000000), ground = hexOf((i * 15_485_863 + 104_729) % 0x1000000);
      if (apcaContrast(text, ground) !== reference(text, ground)) off.push(`${text} on ${ground}`);
    }
    expect(off).toEqual([]);
  });

  it("is polarity-dependent, so argument order is load-bearing", () => {
    const light = apcaContrast("#ffffff", "#222222");
    const dark = apcaContrast("#222222", "#ffffff");
    expect(light).toBeLessThan(0);
    expect(dark).toBeGreaterThan(0);
    expect(light).not.toBeCloseTo(-dark, 1);
  });
});

describe("WCAG 2.2", () => {
  it("reproduces the canonical ratios", () => {
    expect(wcagContrastHex("#000000", "#ffffff")).toBeCloseTo(21, 6);
    expect(wcagContrastHex("#ffffff", "#ffffff")).toBeCloseTo(1, 6);
    // #767676 on white is the textbook "exactly AA" value.
    expect(wcagContrastHex("#767676", "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(wcagContrastHex("#777777", "#ffffff")).toBeLessThan(4.5);
  });

  it("is symmetric in its arguments, unlike APCA", () => {
    expect(wcagContrastHex("#3b63f6", "#ffffff")).toBeCloseTo(wcagContrastHex("#ffffff", "#3b63f6"), 12);
  });
});
