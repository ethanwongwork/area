/**
 * Builds a complete resolved theme: every scale, plus the semantic layer on top.
 *
 * A theme is the cross-product of the colour axis choices (which neutral, which accent)
 * with light or dark. The contrast gate asserts against these resolved objects rather
 * than against source data, because what ships is what has to be readable.
 */
import { type BuiltScale, type Theme, WHITE, buildScale, solidHoverHex, solidRestHex } from "../color/scale.ts";
import { ALL_SCALES, CHROMATIC_SCALES, NEUTRAL_SCALES, PRESSED_SOLIDS, ROLE_SCALES, STATUS_TONES } from "../color/presets.ts";
import { type Role, type ScaleLookup, type ScaleView, resolveAliases } from "./aliases.ts";
import { DEFAULT_LAYER_SELECTION, DEFAULT_TONE_FLOOR, FLOOR_ROLES, type LayerSelection, type ToneFloor, castOf, layerTokens, toneFloorId } from "../color/layers.ts";
import { DEFAULT_TONE_TINT, type ToneTint } from "../color/curves.ts";
import { ACCENT_HUES, DEFAULT_ACCENT_STRENGTH, type SolidPick, generatedSpec, hueScaleId, mixOklab, solidPressed, withStrength } from "../color/generate.ts";
import { SEMANTIC_ALIASES } from "./aliases.ts";
import { resolveHueRoles } from "./hues.ts";

export interface ThemeSelection {
  theme: Theme;
  /** The Layers settings (ground and layer contrast); Area's defaults when omitted. */
  layers?: LayerSelection;
  /** Which neutral scale the interface is built from. */
  neutral: string;
  /** Which chromatic scale fills the accent role: a named family ("blue") or a hue in 5° steps ("260"). */
  accent: string;
  /** Accent strength (axes/accent.ts), percent of the accent's own chroma; 100 when omitted. */
  accentStrength?: number;
  /** The Solid setting per mode (axes/accent.ts); Auto when omitted. */
  solid?: { light: SolidPick; dark: SolidPick };
  /** Label tint (axes/accent.ts), 0 to 4; 0 when omitted. */
  labelTint?: number;
  /** Status colours (axes/accent.ts): "match" quiets the status tones to the Accent strength; "fixed" when omitted. */
  statusColours?: "fixed" | "match";
  /** Tone contrast (axes/tone-floor.ts): the lowest ratio status and label words keep; 4.5 when omitted. */
  toneFloor?: ToneFloor;
  /** Tone tint (axes/tone-tint.ts): the status and label tints' colour, percent of Area's; 100 when omitted. */
  toneTint?: ToneTint;
}

export interface ResolvedTheme extends ThemeSelection {
  /** Every scale Area ships, built for this theme. Keyed by scale id. */
  scales: Record<string, BuiltScale>;
  /** The scale backing each semantic role, after the axis selection is applied. */
  roles: Record<Role, BuiltScale>;
  /** Flat semantic token name -> colour. This is what the CSS emitter writes. */
  tokens: Record<string, string>;
}

const scaleCache = new Map<string, BuiltScale>();

export function scaleFor(id: string, theme: Theme): BuiltScale {
  const key = `${id}:${theme}`;
  const cached = scaleCache.get(key);
  if (cached) return cached;

  const spec = ALL_SCALES.find((s) => s.id === id) ?? generatedSpec(id);
  if (!spec) throw new Error(`Unknown scale "${id}". Known: ${ALL_SCALES.map((s) => s.id).join(", ")}`);

  const built = buildScale(spec, theme);
  scaleCache.set(key, built);
  return built;
}

export function resolveTheme(selection: ThemeSelection): ResolvedTheme {
  const { neutral, accent } = selection;
  if (!NEUTRAL_SCALES.some((s) => s.id === neutral)) {
    throw new Error(`"${neutral}" is not a neutral scale.`);
  }
  const accentScale = accentScaleId(accent);
  if (!CHROMATIC_SCALES.some((s) => s.id === accentScale) && !ACCENT_HUES.some(hue => hueScaleId(hue) === accentScale)) {
    throw new Error(`"${accent}" is not a chromatic scale or an accent hue.`);
  }
  return resolveWithRoles(selection, {});
}

/**
 * A theme with some roles drawn from scales given here rather than from the palette: a brand's accent and harmonised
 * status families (semantic/brand.ts). Every other step is `resolveTheme`'s, so with nothing given the two agree token
 * for token.
 */
export function resolveWithRoles(selection: ThemeSelection, given: Partial<Record<Role, BuiltScale>>): ResolvedTheme {
  const { theme, neutral, accent } = selection;
  const scales = Object.fromEntries(ALL_SCALES.map((s) => [s.id, scaleFor(s.id, theme)]));

  const roles: Record<Role, BuiltScale> = {
    neutral: given.neutral ?? scaleFor(neutral, theme),
    accent: given.accent ?? scaleFor(accentScaleId(accent), theme),
    danger: given.danger ?? scaleFor(ROLE_SCALES.danger, theme),
    warning: given.warning ?? scaleFor(ROLE_SCALES.warning, theme),
    caution: given.caution ?? scaleFor(ROLE_SCALES.caution, theme),
    success: given.success ?? scaleFor(ROLE_SCALES.success, theme),
    info: given.info ?? scaleFor(ROLE_SCALES.info, theme),
    discovery: given.discovery ?? scaleFor(ROLE_SCALES.discovery, theme),
    pink: given.pink ?? scaleFor(ROLE_SCALES.pink, theme),
    gray: given.gray ?? scaleFor(ROLE_SCALES.gray, theme),
    brown: given.brown ?? scaleFor(ROLE_SCALES.brown, theme),
  };

  const lookup = lookupOf(roles);

  // The page, layers, control fills, edges and inks come from the Layers model (color/layers.ts), tinted by this
  // neutral's own cast, so the gate checks what ships.
  const hexAt = (t: Theme, level: number) => scaleFor(neutral, t).steps.find(s => s.level === level)!.hex;
  const cast = castOf(hexAt("light", 50), hexAt("dark", 900))[theme];
  const resolvedTokens = { ...resolveAliases(lookup, theme), ...layerTokens(theme, selection.layers ?? DEFAULT_LAYER_SELECTION, cast) };
  Object.assign(resolvedTokens, accentPaint(roles.accent, theme, resolvedTokens, selection));
  // Tone tint and Tone contrast: each status and label tone's soft surfaces at the tint and its ink at the tint and the
  // floor, as emit/base.ts picks them.
  const floor = toneFloorId(selection.toneFloor ?? DEFAULT_TONE_FLOOR), tint = selection.toneTint ?? DEFAULT_TONE_TINT;
  const states = { rest: 0, hover: 1, active: 2 } as const;
  for (const role of FLOOR_ROLES) {
    resolvedTokens[`fg-${role}`] = roles[role].tonal.inkAt(theme, tint, floor);
    for (const [name, alias] of Object.entries(SEMANTIC_ALIASES))
      if (alias.kind === "tonalSurface" && alias.role === role) resolvedTokens[name] = roles[role].tonal.tint(theme, tint)[states[alias.state]]!;
  }
  // Status colours Match: every status tone's colour but its label at the Accent strength, as emit/base.ts derives it.
  if (selection.statusColours === "match") for (const [name, alias] of Object.entries(SEMANTIC_ALIASES))
    if (alias.role && STATUS_TONES.includes(alias.role) && !name.startsWith("fg-on-")) resolvedTokens[name] = withStrength(resolvedTokens[name]!, selection.accentStrength ?? DEFAULT_ACCENT_STRENGTH);
  // Each solid's press, as emit/base.ts derives it at the default Pressed fill (`solidPressedDerived`).
  for (const tone of PRESSED_SOLIDS) resolvedTokens[`${tone}-solid-pressed`] = solidPressed(resolvedTokens[`${tone}-solid`]!, resolvedTokens[`${tone}-solid-hover`]!);
  // Every label hue's roles (semantic/hues.ts), as emit/base.ts writes them, so the gate measures the table itself.
  const stepHex = (family: string, level: number) => scales[family]!.steps.find(step => step.level === level)!.hex;
  Object.assign(resolvedTokens, resolveHueRoles(resolvedTokens, stepHex, theme));
  return { ...selection, theme, neutral, accent, scales, roles, tokens: resolvedTokens };
}

/**
 * What the aliases read from each role's scale. Keyed by level rather than by position, so a semantic entry says which
 * *colour* it wants and cannot silently follow an index if the ladder ever gains or loses a rung.
 */
export function viewOf(scale: BuiltScale): ScaleView {
  const { level, hover, hoverGray, lift } = scale.solid;
  const hoverHex = (theme: Theme) => solidHoverHex(scale.steps, { level: level[theme], hover: hover[theme], hoverGray: hoverGray[theme], lift: lift[theme] });
  const restHex = (theme: Theme) => solidRestHex(scale.steps, { level: level[theme], lift: lift[theme] });
  return {
    byLevel: { ...Object.fromEntries(scale.steps.map((s) => [s.level, s.hex])), white: WHITE },
    solid: { level: scale.solid.level, restHex: { light: restHex("light"), dark: restHex("dark") }, hoverHex: { light: hoverHex("light"), dark: hoverHex("dark") } },
    stroke: scale.stroke,
    vivid: scale.vivid,
    tonal: scale.tonal,
    contrast: { hex: scale.contrast.hex },
  } as ScaleView;
}
export const lookupOf = (roles: Record<Role, BuiltScale>): ScaleLookup =>
  Object.fromEntries(Object.entries(roles).map(([role, scale]) => [role, viewOf(scale)])) as unknown as ScaleLookup;

/** An accent setting's scale: a hue's generated family ("260" → "hue-260"), or the named family itself. */
export function accentScaleId(accent: string): string {
  return /^\d+$/.test(accent) ? hueScaleId(Number(accent)) : accent;
}

/** Accent tokens that are labels, measured black or white: Strength never moves them (emit/base.ts ACCENT_LABELS). */
export const ACCENT_LABELS: ReadonlySet<string> = new Set(["fg-on-accent"]);

/**
 * What Solid and Accent strength paint over the accent's own tokens, as emit/base.ts derives them in CSS: the solid and
 * its hover at the Solid step, then every accent colour but its label at the strength's share of its chroma.
 */
function accentPaint(scale: BuiltScale, theme: Theme, tokens: Record<string, string>, selection: ThemeSelection): Record<string, string> {
  const strength = selection.accentStrength ?? DEFAULT_ACCENT_STRENGTH;
  const pick = selection.solid?.[theme] ?? "auto";
  const hexAt = (level: number) => scale.steps.find(s => s.level === level)!.hex;
  const out: Record<string, string> = {};
  if (pick !== "auto") {
    out["accent-solid"] = solidRestHex(scale.steps, scale.solidSteps[pick]);
    out["accent-solid-hover"] = solidHoverHex(scale.steps, scale.solidSteps[pick]);
  }
  for (const [name, alias] of Object.entries(SEMANTIC_ALIASES)) {
    if (alias.role !== "accent" || ACCENT_LABELS.has(name)) continue;
    out[name] = withStrength(out[name] ?? tokens[name]!, strength);
  }
  // The label: Auto's is the accent's own; a Solid step's is the black or white it carries (it flips with the shade,
  // 2026-10-25). Label tint mixes it toward the step's tinted label, at the strength.
  const label = pick === "auto" ? tokens["fg-on-accent"]! : scale.solidSteps[pick].fg;
  if (pick !== "auto") out["fg-on-accent"] = label;
  const tint = selection.labelTint ?? 0;
  const end = pick === "auto" ? scale.labelTint : scale.solidSteps[pick].label;
  if (tint > 0 && end !== null) out["fg-on-accent"] = mixOklab(label, withStrength(hexAt(end), strength), tint / 4);
  return out;
}

/** The selection Area ships as its default. */
export const DEFAULT_SELECTION = { neutral: "neutral", accent: "blue" } as const;

/** Every theme the contrast gate has to clear: both themes x every axis choice. */
export function shippedThemes(): ResolvedTheme[] {
  const out: ResolvedTheme[] = [];
  for (const theme of ["light", "dark"] as const) {
    for (const neutral of NEUTRAL_SCALES) {
      for (const accent of CHROMATIC_SCALES) {
        out.push(resolveTheme({ theme, neutral: neutral.id, accent: accent.id }));
      }
    }
  }
  return out;
}
