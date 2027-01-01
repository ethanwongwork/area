/**
 * Edge and Depth: strokes and shadows as a few independent controls (owner, 2026-10-18: "for elevation, i want to add an
 * axis for elevation/shadow on rest, not just on hover … spread, blur, position, exact color, opacity … explore stroke
 * width … how this relates to contrast"; then "i dont want any prepackaged, named themes, i want to be able to control
 * the individual controls as much as possible, but i think the previous system was too bloated and complicated", and
 * chose nine controls). Research, every external value and the review page: docs/research/elevation-stroke-2026-10-18.
 *
 * Eleven controls (nine chosen, Rest shadow from main, Hover shadow 2026-10-21), each a registry axis (one data attribute, scoped to a subtree and re-derived there), each one number or
 * name with one effect:
 *
 *   data-area-surface          Stroke width: the frame's width, 0 (Flat) to 2 in halves (1)        surface.ts
 *   data-area-stroke           Stroke: every stroke's distance from its ground, 0 to 8 (4)                color/layers.ts
 *   data-area-elevation        Shadow: menus, popovers, tooltips and dialogs, 0 to 8 (3)                 elevation.ts
 *   data-area-shadow-resting   Resting lift: cards, panels and raised thumbs at rest, 0 to 8 (3); `shadow-rest` is the
 *                              Rest shadow round surfaces (surface.ts, from main 2026-10-19)
 *   data-area-shadow-hover     Hover shadow: a hovered card or tile's lift, 0 to 8 (3)
 *   data-area-shadow-field     Field shadow: fields, select triggers, outline and soft buttons, 0 to 8 (0)
 *   data-area-shadow-size      how far every shadow reaches: offset and blur, 0 to 8 (4)
 *   data-area-shadow-softness  one crisp layer (0) to six eased layers held under the surface (8); 2 is today's pair
 *   data-area-shadow-light     a lip under each lifted edge and a highlight inside its top, 0 to 4 (0)
 *   data-area-shadow-color     Black, Warm or Cool (light theme; dark shadows stay black)
 *
 * Fixed, not controls: light from the top, and dark shadows at twice the light alpha (Fluent's dark colours are its light
 * ones doubled). There are no named looks or packages: every control is set on its own. At the defaults every role is
 * the two-layer shadow Area shipped (elevation.ts), exactly.
 *
 * Contrast never strengthens a shadow (no system surveyed does, finding 6): it moves strokes on toward 3:1 from wherever
 * Stroke puts them, turns a Hairline into 1px, and turns the soft edge off whenever the frame returns.
 */
import { type AxisDefinition, PREFIX, tokens } from "./schema.ts";

const v = (name: string) => `var(${PREFIX}${name})`;
const num = (x: number) => String(Number(x.toFixed(4)));
const range = (n: number) => Array.from({ length: n + 1 }, (_, i) => i);

/** One control: its steps, each a label and the tokens it writes. Namespaces are the tokens' names (a trailing `-` is a prefix). */
function control(id: string, label: string, description: string, defaultPreset: string, namespaces: readonly string[],
  steps: ReadonlyArray<{ id: string; label?: string; tokens: Record<string, string | number> }>): AxisDefinition {
  return {
    id, label, description, defaultPreset,
    namespaces: namespaces.map(name => name.endsWith("-") ? `${PREFIX}${name}` : `${PREFIX}${name}:`),
    presets: steps.map(step => ({
      id: step.id,
      label: step.label ?? step.id,
      description,
      tokens: tokens(step.tokens),
    })),
  };
}
/** A 0-to-n number control: `0 (name)` at 0, the other steps their number. */
const numbered = (n: number, zero: string, write: (i: number) => Record<string, string | number>) =>
  range(n).map(i => ({ id: String(i), label: i === 0 ? `0 (${zero})` : String(i), tokens: write(i) }));

/** Stroke strength in half steps since 2026-10-22 (owner: "can the stroke strength options be more granular?"), 0 to 8: each
 * whole step keeps its value, so a saved 3 is the same 3. */
export const STROKE_AXIS = control("stroke", "Edge contrast", "How dark every stroke is: its distance from its ground, 0 (none) to 8 in half steps", "4", ["stroke-strength"],
  range(16).map(i => { const n = i / 2; return { id: String(n), label: n === 0 ? "0 (None)" : String(n), tokens: { "stroke-strength": n / 4 } }; }));

export const SHADOW_RESTING_AXIS = control("shadow-resting", "Resting shadow", "How much cards and panels lift at rest, 0 (none) to 8: one small contact layer, 3 is 4%", "3", ["shadow-resting-step"],
  numbered(8, "None", i => ({ "shadow-resting-step": i })));

/** Hover shadow (owner, 2026-10-21): how much a hovered card or tile lifts, its own scale (it rode Floating shadow before),
 * one tight layer like the rest shadow, 3 the owner's pick (ChatGPT's md, `0 2px 4px -1px` at 8%). */
export const SHADOW_HOVER_AXIS = control("shadow-hover", "Hover lift", "How much a hovered card or tile lifts, 0 (none) to 8: one tight layer, 3 is 8% (ChatGPT's md)", "3", ["shadow-hover-step"],
  numbered(8, "None", i => ({ "shadow-hover-step": i })));

export const SHADOW_FIELD_AXIS = control("shadow-field", "Field shadow", "How much fields, select triggers, outline and soft buttons lift, 0 (none) to 8, in % as Shadow", "0", ["shadow-field-step"],
  numbered(8, "None", i => ({ "shadow-field-step": i })));

export const SHADOW_SIZE_AXIS = control("shadow-size", "Shadow reach", "How far every shadow reaches, its offset and blur, 0 (touching) to 8", "4", ["shadow-size"],
  numbered(8, "Touching", i => ({ "shadow-size": i / 4 })));

/**
 * Softness: how each shadow is drawn, as one dial over two things that move together in the systems surveyed (README
 * "Packaged controls", now one scale): the number of soft layers and how far a negative spread holds them under the
 * surface. 0 is one crisp layer (shadcn's shadow-xs, Primer resting); 2 Fluent's ambient + key (today); 5 four eased
 * layers (Geist, Radix); 7 and 8 six (Linear, Josh Comeau).
 *
 * Each step writes six slots: a slot's place along the shadow (t, for offset and blur), whether its blur is the ambient
 * one instead (g, the two-layer recipe's no-offset layer) and its alpha against the key's (a). Unused slots are
 * transparent, so a role is the same length at every step. Layers ease along `t = ((i + 1) / n)²` (smoothshadows),
 * spread so the darkest point matches two layers' (A × 1.5 / √n).
 */
export const SHADOW_SLOTS = 6;
const SOFTNESS = [[1, 0], [1, 1], [2, 0], [2, 1], [4, 2], [4, 3], [6, 3], [6, 4], [6, 6]] as const;
function slots(n: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (let i = 0; i < SHADOW_SLOTS; i++) {
    const [t, g, a] = n === 2 ? (i === 0 ? [0, 1, 0.5] : i === 1 ? [1, 0, 1] : [0, 0, 0])
      : i < n ? [n === 1 ? 1 : ((i + 1) / n) ** 2, 0, n === 1 ? 1 : 1.5 / Math.sqrt(n)] : [0, 0, 0];
    out[`shadow-slot-${i + 1}-t`] = Number(t.toFixed(4));
    out[`shadow-slot-${i + 1}-g`] = g;
    out[`shadow-slot-${i + 1}-a`] = Number(a.toFixed(4));
  }
  return out;
}
export const SHADOW_SOFTNESS_AXIS = control("shadow-softness", "Shadow softness", "How each shadow is drawn: one crisp layer (0) to six eased layers held under the surface (8)", "2", ["shadow-slot-", "shadow-tightness"],
  SOFTNESS.map(([layers, tight], i) => ({
    id: String(i),
    label: i === 0 ? "0 (Crisp)" : i === 8 ? "8 (Smooth)" : String(i),
    tokens: { ...slots(layers), "shadow-tightness": tight / 16 },
  })));

/** Light: the lip (`0 1px 0` at 3 / 5 / 8 / 14%; Primer's 4% button lip) and the highlight (`inset 0 1px 0` white, light / dark), one step each. */
const LIP = [0, 0.03, 0.05, 0.08, 0.14];
const HIGHLIGHT = [[0, 0], [0.4, 0.03], [0.6, 0.05], [0.8, 0.08], [1, 0.12]] as const;
export const SHADOW_LIGHT_AXIS = control("shadow-light", "Shadow light", "Light from the top: a line under each lifted edge and a highlight inside its top, 0 (flat) to 4", "0", ["shadow-lip", "shadow-highlight-light", "shadow-highlight-dark"],
  numbered(4, "Flat", i => ({ "shadow-lip": LIP[i]!, "shadow-highlight-light": HIGHLIGHT[i]![0], "shadow-highlight-dark": HIGHLIGHT[i]![1] })));

/** Shadow colour: the light theme's shadow as OKLCH (Comeau's warm ink, Stripe's cool blue); dark stays black. */
export const SHADOW_COLOR_AXIS = control("shadow-color", "Shadow color", "The light theme's shadow color; dark shadows stay black", "black", ["shadow-tint-"], [
  { id: "black", label: "Black", tokens: { "shadow-tint-l": 0, "shadow-tint-c": 0, "shadow-tint-h": 0 } },
  { id: "warm", label: "Warm", tokens: { "shadow-tint-l": 0.25, "shadow-tint-c": 0.02, "shadow-tint-h": 60 } },
  { id: "cool", label: "Cool", tokens: { "shadow-tint-l": 0.3, "shadow-tint-c": 0.08, "shadow-tint-h": 255 } },
]);

/** The controls besides Stroke width (Surface) and Shadow (Elevation), in the Inspector's order. */
export const DEPTH_AXES: readonly AxisDefinition[] = [
  STROKE_AXIS, SHADOW_RESTING_AXIS, SHADOW_HOVER_AXIS, SHADOW_FIELD_AXIS, SHADOW_SIZE_AXIS, SHADOW_SOFTNESS_AXIS, SHADOW_LIGHT_AXIS, SHADOW_COLOR_AXIS,
];

// ---- The roles ---------------------------------------------------------------------------------------------------

/**
 * [ambient blur, key offset, key blur] per role at Shadow size 4 (Fluent's shadow2 / 4 / 8 / 16 / 28, elevation.ts), the
 * weight its step is scaled by, and which control sets the step. `field` is the control geometry; `lift` the hovered card's.
 */
const ROLES = {
  control: { geometry: [2, 1, 2], weight: 1, step: "shadow-resting-step" },
  field: { geometry: [2, 1, 2], weight: 1, step: "shadow-field-step" },
  tooltip: { geometry: [2, 4, 8], weight: 0.5, step: "elevation" },
  float: { geometry: [2, 8, 16], weight: 1, step: "elevation" },
  modal: { geometry: [8, 14, 28], weight: 2, step: "elevation" },
} as const;
/**
 * The tight roles (owner, 2026-10-21: "faint, low spread shadows"; picks on the state page): one layer whose spread is
 * pulled in under its edge, so it reads as a soft edge rather than a haze. [y, blur, spread] at Shadow size 4, and the
 * strength per step (3 is 8%, ChatGPT's sm and md). Softness shapes the floating roles only; these stay one layer.
 *   resting  a card or panel at rest: a contact shadow, `0 0.5px 1.5px -0.5px`, 3 is 4% (owner, 2026-10-30: "the rest
 *            shadows currently are way too strong, they should be even more subtle/small"; was ChatGPT's sm, `0 1px 2px
 *            -1px` at 8%, and before that 0 0 2 + 0 2 4 at 1.5%). Raised thumbs take the control role on the same step.
 *   lift     a hovered card or tile: ChatGPT's md, `0 2px 4px -1px`, by the Hover shadow setting (was Floating's)
 * `rimWeight` keeps the dark rim where it was (Floating's and Resting's old weights), so dark edges stay as quiet.
 */
const TIGHT = {
  resting: { geometry: [0.5, 1.5, -0.5], weight: 4 / 3, rimWeight: 0.5, step: "shadow-resting-step" },
  lift: { geometry: [2, 4, -1], weight: 8 / 3, rimWeight: 0.5, step: "shadow-hover-step" },
} as const;
export const SHADOW_ROLES = [...Object.keys(ROLES), ...Object.keys(TIGHT)] as ReadonlyArray<keyof typeof ROLES | keyof typeof TIGHT>;

/** Dark shadows are twice the light alpha (Fluent), to 90%. */
const DARK = 2;
/** A shadow colour at an alpha: the tint in light, black at `dark ×` the alpha in dark. */
const tint = (alpha: string, dark = DARK) =>
  `light-dark(oklch(${v("shadow-tint-l")} ${v("shadow-tint-c")} ${v("shadow-tint-h")} / calc(${alpha})), rgb(0 0 0 / min(0.9, calc(${alpha} * ${num(dark)}))))`;

/**
 * The dark rim (owner, 2026-10-19: "make the shadow settings visible in dark mode on the near-black page"): on a page at
 * #020202 a black shadow has nothing to darken, so in dark a role also draws a light edge, as the systems surveyed do
 * (docs/research/elevation-stroke-2026-10-18: Radix's ring "turns into a light edge" at white 17%; Fluent's 9.4% white top;
 * Raycast's outer light ring; finding 7, dark strokes are translucent white 7–17%). Its strength is the role's own step,
 * twice the light alpha as dark shadows are, to 16% (Radix's 17%): Floating 3 draws 6%, Resting 3 at half weight 3%,
 * Field 0 nothing. Transparent in light, so light is unchanged.
 */
export const RIM_MAX = 0.16;
const rim = (alpha: string, spread = "1px") => `0 0 0 ${spread} light-dark(transparent, rgb(255 255 255 / min(${num(RIM_MAX)}, calc(${alpha} * ${num(DARK)}))))`;
/**
 * One edge per floating surface (plan A7.1, finding VN1, 2026-11-11). Every menu, popover, toast, dialog and drawer draws
 * its frame (`border-width`, in the Floating stroke group's colour), so a rim outside it drew a second, brighter line: a
 * two-tone 2px edge in dark. The floating and modal roles draw their rim only where no frame is (Stroke width 0, or the
 * part of a pixel a Hairline leaves), and the frame takes the rim's strength in dark instead (stroke-groups.ts,
 * `edge-floating`), so the brighter of the two is the one line. Tooltip's edge is its own inset line (tooltip.css), which
 * takes the tooltip role's rim strength (`shadow-tooltip-rim`), so its role draws no rim either.
 */
const FRAMED_RIM = `max(0px, calc(1px - ${v("border-width")}))`;
/**
 * The same for what rests in the page (owner, 2026-12-22; system review S3): a Card, a Panel, a Surface and a Composer
 * draw a frame, and a raised thumb its own edge, so the resting, lift and framed control rims stand only where that line
 * is missing: Stroke width 0, or the frame set fainter than the rim (Cards stroke or Edge contrast at or near 0). The
 * brighter of the two is the one line. `shadow-control` keeps its rim, for a raised plate that has no edge of its own.
 */
const strongerThan = (rimAlpha: string, frameAlpha: string) => `clamp(0px, calc((${rimAlpha} - ${frameAlpha}) * 1000px), 1px)`;
const rimAlpha = (step: string, weight: number) => `min(${num(RIM_MAX)}, calc(${v(step)} / 100 * ${num(weight)} * ${num(DARK)}))`;
/** A frame's alpha in dark: the Cards group's amount (stroke-groups.ts, 2.5% a step), by Edge contrast. */
const CARD_FRAME = `calc(${v("stroke-cards-step")} * 0.025 * ${v("stroke-strength")})`;
const restingRim = (step: string, weight: number) => `max(${FRAMED_RIM}, ${strongerThan(rimAlpha(step, weight), CARD_FRAME)})`;
/** The resting role's rim alpha, for a resting tile with no frame (a Board card). */
export const restingRimAlpha = () => rimAlpha(TIGHT.resting.step, TIGHT.resting.rimWeight);
/** The rim's alpha a floating surface's frame takes in dark: the float role's at the Shadow step. */
/** The tooltip role's rim alpha, which Tooltip's own inset edge takes in dark. */
export const tooltipRimAlpha = () => `min(${num(RIM_MAX)}, calc(${v("elevation")} / 100 * ${num(ROLES.tooltip.weight)} * ${num(DARK)}))`;
export const floatRimAlpha = () => `min(${num(RIM_MAX)}, calc(${v("elevation")} / 100 * ${num(ROLES.float.weight)} * ${num(DARK)}))`;

/**
 * One role: the lip, the dark rim, the six soft layers, then the highlight, every slot always present (a transparent layer where a
 * control is off, never `none`, which voids the list a role sits in beside a component's own layers). The highlight is
 * last: a list interpolates layer by layer only where both sides are outer or both inset, and a shorter list pads at its
 * end, so an element fading from outer-only layers (a tile's transparent pair) still crossfades.
 */
export function roleShadow(role: keyof typeof ROLES | keyof typeof TIGHT, framed = false): string {
  if (role in TIGHT) return tightShadow(role as keyof typeof TIGHT);
  const { geometry: [ga, gy, gb], weight, step } = ROLES[role as keyof typeof ROLES];
  const alpha = `${v(step)} / 100 * ${num(weight)}`;
  const d = v("shadow-size");
  // Tooltip draws its own inset edge (tooltip.css), which takes the rim's strength, so its role draws none (plan A7.1).
  const layers = [`0 1px 0 0 ${tint(v("shadow-lip"), 1.6)}`, rim(alpha, role === "float" || role === "modal" ? FRAMED_RIM : role === "tooltip" ? "0px" : framed ? `max(${FRAMED_RIM}, calc(1px - min(1px, ${v("stroke-strength")} * 1000px)))` : "1px")];
  for (let i = 1; i <= SHADOW_SLOTS; i++) {
    const t = v(`shadow-slot-${i}-t`), g = v(`shadow-slot-${i}-g`);
    const y = `${d} * ${num(gy)}px * ${t}`;
    // A layer's blur: along the key's (with a half-pixel floor, so a layer never draws a hard edge), or the ambient's.
    const blur = `max(${d} * ${num(gb)}px * ${t}, 0.5px) * (1 - ${g}) + max(${d}, 0.5) * ${num(ga)}px * ${g}`;
    layers.push(`0 calc(${y}) calc(${blur}) calc(-1 * ${v("shadow-tightness")} * ${y}) ${tint(`${alpha} * ${v(`shadow-slot-${i}-a`)}`)}`);
  }
  layers.push(`inset 0 1px 0 0 light-dark(rgb(255 255 255 / ${v("shadow-highlight-light")}), rgb(255 255 255 / ${v("shadow-highlight-dark")}))`);
  return layers.join(", ");
}

/** A tight role: the lip, the dark rim, one layer pulled in under the edge, five transparent slots (so every role has the
 * same length and crossfades layer by layer), then the highlight. */
function tightShadow(role: keyof typeof TIGHT): string {
  const { geometry: [gy, gb, gs], weight, rimWeight, step } = TIGHT[role];
  const d = v("shadow-size");
  const layers = [`0 1px 0 0 ${tint(v("shadow-lip"), 1.6)}`, rim(`${v(step)} / 100 * ${num(rimWeight)}`, restingRim(step, rimWeight))];
  layers.push(`0 calc(${d} * ${num(gy)}px) calc(${d} * ${num(gb)}px) calc(${d} * ${num(gs)}px) ${tint(`${v(step)} / 100 * ${num(weight)}`)}`);
  for (let i = 2; i <= SHADOW_SLOTS; i++) layers.push("0 0 0 0 transparent");
  layers.push(`inset 0 1px 0 0 light-dark(rgb(255 255 255 / ${v("shadow-highlight-light")}), rgb(255 255 255 / ${v("shadow-highlight-dark")}))`);
  return layers.join(", ");
}

/** The role shadows and the ladder, re-derived wherever an axis is set (emit/base.ts derivedTokens). */
export function depthDerived(): Record<string, string> {
  return {
    ...Object.fromEntries(SHADOW_ROLES.map(role => [`${PREFIX}shadow-${role}`, roleShadow(role)])),
    // Tooltip's dark edge strength: the rim its role no longer draws outside it (plan A7.1).
    [`${PREFIX}shadow-tooltip-rim`]: tooltipRimAlpha(),
    // A raised thumb that draws its own edge (Segmented, Toggle group, Slider, a trough's tab), and the rim of a resting
    // tile that draws none (a Board card).
    [`${PREFIX}shadow-control-framed`]: roleShadow("control", true),
    [`${PREFIX}shadow-resting-rim`]: restingRimAlpha(),
    // The ladder: the roles in depth order, for apps.
    [`${PREFIX}shadow-1`]: v("shadow-control"),
    [`${PREFIX}shadow-2`]: v("shadow-resting"),
    [`${PREFIX}shadow-3`]: v("shadow-float"),
    [`${PREFIX}shadow-4`]: v("shadow-modal"),
  };
}
