/**
 * The colour axes: theme, neutral, and accent.
 *
 * Three separate axes rather than one, because their token namespaces are disjoint and
 * therefore compose. `--area-neutral-*` and everything derived from it belongs to the
 * neutral axis; `--area-accent-*` to the accent axis. Eleven accents and three neutral casts give
 * thirty-three selections, each retaining both light and dark polarity.
 *
 * The theme axis carries what neither of the others owns: every scale's primitive ramp,
 * the fixed semantic tones (danger, warning, success, info), and the shadow colour.
 */
import { type AxisDefinition, type AxisPreset, type TokenMap, tokens } from "./schema.ts";
import { CHROMATIC_SCALES, DATA_SCALES, MUTED_SCALES, NEUTRAL_SCALES, SCALE_DESCRIPTIONS, STATUS_TONES } from "../color/presets.ts";
import { type Theme } from "../color/scale.ts";
import { type ResolvedTheme, DEFAULT_SELECTION, resolveTheme } from "../semantic/resolve.ts";
import { LAYER_COLOR_TOKENS, castOf, tintRoom } from "../color/layers.ts";
import { ACCENT_HUES } from "../color/generate.ts";
import { scaleFor } from "../semantic/resolve.ts";
// The role inputs a theme writes, shared with a brand's (emit/brand.ts).
import { ACCENT_LABEL_TOKENS, accentInputs, primitiveRamp, tokensForRole, toneInputs } from "../semantic/inputs.ts";

function themeFor(t: Theme, accent: string, neutral: string): ResolvedTheme {
  return resolveTheme({ theme: t, accent, neutral });
}

// ---------------------------------------------------------------------------
// Theme axis
// ---------------------------------------------------------------------------

/**
 * Shadows are a colour, not a constant. `rgba(0,0,0,.06)` vanishes on a dark surface --
 * the most common elevation bug there is -- so the tone lives in a token the theme owns.
 */
const SHADOW_COLOR: Record<Theme, string> = {
  light: "rgb(0 0 0 / 0.06)",
  // spec (audit S21c, dark captures 2026-09-30): 20%, Notion's menu lift (ChatGPT's dialog 19%,
  // Figma 35%). 8% left every floating surface flat on a dark page.
  dark: "rgb(0 0 0 / 0.2)",
};

function themePreset(t: Theme): AxisPreset {
  const resolved = themeFor(t, DEFAULT_SELECTION.accent, DEFAULT_SELECTION.neutral);

  // Every family except the one the neutral axis aliases.
  //
  // The vendored palette names its achromatic cast `neutral`, and that is also the name of
  // the role the neutral axis owns -- Area overloads the two deliberately, so that
  // `neutral-500` means "the active cast" and nothing downstream has to know a tone exists.
  // Area cannot overload it: two axes writing one property is precisely what
  // `checkAxisIntegrity` forbids, because it makes the pair untestable. So the role wins
  // the namespace, the achromatic cast is reached through it, and `cool` and `warm` keep
  // their own primitive ramps for anything that needs to name a specific cast.
  const ramps: Record<string, string> = {};
  for (const spec of [...NEUTRAL_SCALES, ...CHROMATIC_SCALES, ...MUTED_SCALES, ...DATA_SCALES]) {
    if (spec.id === NEUTRAL_ALIAS) continue;
    Object.assign(ramps, primitiveRamp(resolved, spec.id));
  }

  // The status and tag tones (semantic/inputs.ts `toneInputs`; pink and gray are the tag tones, owner 2026-10-06).
  const fixedTones = toneInputs(resolved);

  return {
    id: t,
    label: t === "light" ? "Light" : "Dark",
    description:
      t === "light"
        ? "The default theme."
        : "Re-derived rather than inverted; solid fills hold their identity across both.",
    tokens: tokens({ ...ramps, ...fixedTones, "shadow-color": SHADOW_COLOR[t] }),
  };
}

/**
 * Follow the system (audit R3, 2026-12-15): `color-scheme: light dark`, so every `light-dark()` colour takes the side
 * the device's `prefers-color-scheme` asks for, with no script and no flash before hydration. Its tokens are the light
 * preset's: the emitter writes the theme axis's colours as light/dark pairs for every preset (emit/css.ts axisColors),
 * so the three presets carry the same declarations and differ only in `color-scheme`.
 */
function systemPreset(): AxisPreset {
  return {
    id: "system",
    label: "System",
    description: "Follows the device's light or dark setting.",
    tokens: themePreset("light").tokens,
  };
}

/** The `color-scheme` each theme preset writes. */
export const THEME_COLOR_SCHEME: Readonly<Record<string, string>> = { light: "light", dark: "dark", system: "light dark" };

/** The role namespace the neutral axis owns, and therefore the family the theme axis skips. */
const NEUTRAL_ALIAS = "neutral";

export const THEME_AXIS: AxisDefinition = {
  id: "theme",
  label: "Mode",
  description: "Light or dark.",
  defaultPreset: "light",
  namespaces: [
    ...[...NEUTRAL_SCALES, ...CHROMATIC_SCALES, ...MUTED_SCALES, ...DATA_SCALES]
      .filter((s) => s.id !== NEUTRAL_ALIAS)
      .map((s) => `--area-${s.id}-`),
    "--area-danger-",
    "--area-warning-",
    "--area-caution-",
    "--area-success-",
    "--area-info-",
    "--area-discovery-",
    "--area-gray-",
    "--area-fg-danger",
    "--area-fg-warning",
    "--area-fg-caution",
    "--area-fg-success",
    "--area-fg-info",
    "--area-fg-discovery",
    "--area-fg-pink",
    "--area-fg-gray",
    "--area-fg-brown",
    "--area-fg-on-danger",
    "--area-fg-on-warning",
    "--area-fg-on-caution",
    "--area-fg-on-success",
    "--area-fg-on-info",
    "--area-fg-on-discovery",
    "--area-fg-on-pink",
    "--area-fg-on-brown",
    "--area-shadow-color",
  ],
  presets: [themePreset("light"), themePreset("dark"), systemPreset()],
};

// ---------------------------------------------------------------------------
// Neutral axis
// ---------------------------------------------------------------------------

/** The neutral role's tokens the Layers model derives instead (color/layers.ts): page, layers, fills, edges, inks. */
const LAYER_OWNED = new Set<string>(LAYER_COLOR_TOKENS);
function neutralRoleTokens(resolved: ResolvedTheme): Record<string, string> {
  return Object.fromEntries(Object.entries(tokensForRole(resolved, "neutral")).filter(([name]) => !LAYER_OWNED.has(name)));
}

/** The cast the Layers model tints with: the hue and chroma of this neutral's own 50 (light) and 900 (dark). Numbers,
 * so both polarities carry the same four values and the emitter writes them once. */
function castTokens(neutral: string): Record<string, string> {
  const step = (theme: Theme, level: number) => scaleFor(neutral, theme).steps.find(s => s.level === level)!.hex;
  const cast = castOf(step("light", 50), step("dark", 900));
  const roomLight = tintRoom(cast.light.hue), roomDark = tintRoom(cast.dark.hue);
  return {
    "neutral-chroma-light": String(cast.light.chroma), "neutral-hue-light": String(cast.light.hue),
    "neutral-chroma-dark": String(cast.dark.chroma), "neutral-hue-dark": String(cast.dark.hue),
    // Its hue's room under sRGB (color/layers.ts tintRoom), which holds a strong tint at Tint hue Auto inside the gamut.
    "neutral-room-white-light": String(roomLight.white), "neutral-room-black-light": String(roomLight.black),
    "neutral-room-white-dark": String(roomDark.white), "neutral-room-black-dark": String(roomDark.black),
  };
}

function neutralTokens(t: Theme, neutral: string): TokenMap {
  const resolved = themeFor(t, DEFAULT_SELECTION.accent, neutral);
  return tokens({
    ...primitiveRamp(resolved, neutral, "neutral"),
    ...neutralRoleTokens(resolved),
    ...castTokens(neutral),
  });
}

export const NEUTRAL_AXIS: AxisDefinition = {
  id: "neutral",
  label: "Grey",
  description: "The grey the whole interface is built from.",
  defaultPreset: DEFAULT_SELECTION.neutral,
  namespaces: [
    "--area-neutral-",
    ...Object.keys(neutralRoleTokens(themeFor("light", DEFAULT_SELECTION.accent, DEFAULT_SELECTION.neutral)))
      .map(name => `--area-${name}:`),
  ],
  presets: NEUTRAL_SCALES.map((spec) => ({
    id: spec.id,
    label: spec.id[0]!.toUpperCase() + spec.id.slice(1),
    description: SCALE_DESCRIPTIONS[spec.id]!,
    tokens: neutralTokens("light", spec.id),
    darkTokens: neutralTokens("dark", spec.id),
  })),
};

// ---------------------------------------------------------------------------
// Accent axis
// ---------------------------------------------------------------------------

/**
 * The accent's tokens, as the axis writes them: every colour at its full strength under a `-full` name, which emit/base.ts
 * turns into the public token at the Accent strength (and, for the solid and its hover, at the Solid step); the label
 * (`fg-on-accent`, `accent-contrast`) as measured, since a label never quiets; the Solid steps' fills and hovers; and the
 * accent's hue, which Tint hue's Accent value reads.
 */
function accentTokens(t: Theme, accent: string): TokenMap {
  return tokens(accentInputs(themeFor(t, accent, DEFAULT_SELECTION.neutral)));
}

/** The accent's measured label tokens (semantic/inputs.ts), which Accent strength never quiets. */
export { ACCENT_LABEL_TOKENS };

export const ACCENT_AXIS: AxisDefinition = {
  id: "accent",
  label: "Accent",
  description: "The accent color: one of the palette's eleven, or any hue in 5° steps. Drives selection, focus and accent actions.",
  defaultPreset: DEFAULT_SELECTION.accent,
  namespaces: ["--area-accent-", "--area-fg-accent", "--area-fg-on-accent"],
  presets: [
    ...CHROMATIC_SCALES.map((spec) => ({
      id: spec.id,
      label: spec.id[0]!.toUpperCase() + spec.id.slice(1),
      description: SCALE_DESCRIPTIONS[spec.id]!,
      tokens: accentTokens("light", spec.id),
      darkTokens: accentTokens("dark", spec.id),
    })),
    // Any hue (owner, 2026-10-23: "a specific hue and chroma that the current palette doesnt have"): the palette's ladder
    // at that hue, from its two nearest families (color/generate.ts).
    ...ACCENT_HUES.map((hue) => ({
      id: String(hue),
      label: `${hue}°`,
      description: `The accent at hue ${hue}°, drawn from the palette's ladder between its two nearest families.`,
      tokens: accentTokens("light", String(hue)),
      darkTokens: accentTokens("dark", String(hue)),
    })),
  ],
};
