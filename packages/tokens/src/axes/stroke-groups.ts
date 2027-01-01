/**
 * Stroke groups (owner, 2026-10-30: "add even more granularity to the groups of strokes … similar to how you can choose
 * multiple different components for what to be constant pill shapes … find groups of components to apply strokes and
 * amounts of edge contrast to"; picks on the review page https://claude.ai/artifact/EMR6Enr65EhJVq17SZonSx).
 *
 * Twelve groups, by what a stroke does for the component, each with an amount from 0 (none) to 8 in half steps. One
 * ladder for every group: a step is 2.5% of the text colour over whatever is under the stroke (4 is 10%, 8 is 20%),
 * mixed in sRGB as Cursor and Claude mix theirs (docs/research/control-edges-2026-10-27, "Groups by role"). Being
 * translucent, a stroke keeps its distance from any ground it sits on, light or dark. Edge contrast (`stroke`, depth.ts)
 * is the master over the groups: its 4 leaves each group's amount as set, 0 removes every group stroke but Fields and Options, which keep
 * half (2026-12-22; so does the Blocks edge where Composer and Approval draw it, 2026-12-28), and 8 doubles them.
 * Contrast More takes each one the rest of the way to the 3:1 control stroke, as it does every edge. One amount serves
 * light and dark; one width (Stroke width, surface.ts) serves the frames. Defaults are the owner's picks (Defined), but
 * Dividers and Tags moved 3 → 4 (7.5% → 10%, plan A10.3, 2026-11-11): at 7.5% a rule or a mark's ring was about a 7%
 * luminance step on near black and vanished there.
 *
 * Fixed, in no group: outline Buttons, Badges and Chip (the edge is the shape), solid fills, ghost and toolbar buttons,
 * list and menu rows, unchecked Checkbox and Radio boxes, outline fields, focus rings, selected edges, field state edges, and a color sample's ring (`token-swatch-ring`, 2026-12-28).
 */
import { type AxisDefinition, PREFIX, tokens } from "./schema.ts";
import { floatRimAlpha } from "./depth.ts";
import { controlStrength } from "../color/layers.ts";

const v = (name: string) => `var(${PREFIX}${name})`;

export interface StrokeGroup {
  id: string;
  /** The setting's name under the Stroke heading. */
  label: string;
  /** What its stroke does, and its members, as the Inspector's hint says it. */
  hint: string;
  /** The owner's pick (2026-10-30, the Defined preset). */
  amount: number;
}

export const STROKE_GROUPS: readonly StrokeGroup[] = [
  { id: "cards", label: "Cards", hint: "The frame round cards, asset cards, file tiles, attachments, board cards and surfaces", amount: 4 },
  { id: "blocks", label: "Blocks", hint: "The frame round code blocks, tables and preview frames in a page", amount: 5 },
  { id: "callouts", label: "Callouts", hint: "The frame round an alert or notice in the flow", amount: 4 },
  { id: "floating", label: "Floating", hint: "The rim of menus, popovers, hover cards, toasts, dialogs, drawers and pickers", amount: 5 },
  { id: "regions", label: "Regions", hint: "The seams between panels and the app's regions", amount: 3 },
  { id: "dividers", label: "Dividers", hint: "The rules between rows and sections: separators, table, list and accordion rows", amount: 4 },
  { id: "fields", label: "Fields", hint: "The edge of soft fields: inputs, selects, number fields, text areas, pickers", amount: 5 },
  { id: "buttons", label: "Buttons", hint: "The edge of soft buttons, button groups, toggle groups and the Segmented track", amount: 3 },
  { id: "options", label: "Options", hint: "The edge of soft choice rows and choice cards", amount: 4 },
  { id: "tracks", label: "Tracks", hint: "The edge of slider, switch, progress and meter troughs", amount: 3 },
  { id: "tags", label: "Tags", hint: "The edge of soft counts, tags and keys", amount: 4 },
  { id: "media", label: "Media", hint: "A hairline round avatars and pictures", amount: 2 },
];

/** A step of the ladder, as a share of the text colour (2.5% each). */
export const STROKE_GROUP_STEP = 2.5;

/** The groups whose stroke is an empty control's only edge: Edge contrast keeps half of it at 0 (color/layers.ts
 * `controlStrength`). Their own amount still goes to 0. */
const FLOORED: ReadonlySet<string> = new Set(["fields", "options"]);

const steps = Array.from({ length: 17 }, (_, i) => i / 2);

/** One axis per group: `data-area-stroke-<id>`, its step `--area-stroke-<id>-step`. */
export const STROKE_GROUP_AXES: readonly AxisDefinition[] = STROKE_GROUPS.map(group => ({
  id: `stroke-${group.id}`,
  label: `${group.label} stroke`,
  description: `${group.hint}, 0 (none) to 8 in half steps: each step 2.5% of the text color`,
  defaultPreset: String(group.amount),
  namespaces: [`${PREFIX}stroke-${group.id}-step:`],
  presets: steps.map(n => ({
    id: String(n),
    label: n === 0 ? "0 (None)" : String(n),
    description: group.hint,
    tokens: tokens({ [`stroke-${group.id}-step`]: n }),
  })),
}));

/**
 * Each group's stroke, `--area-edge-<id>`: the text colour at its amount × Edge contrast over what is under it, then the
 * Contrast level's share of the way to the 3:1 control stroke. Derived (emit/base.ts), never registered.
 */
export function strokeGroupDerived(): Record<string, string> {
  const paint = (group: StrokeGroup, strength: string): string => {
    const share = `calc(${v(`stroke-${group.id}-step`)} * ${STROKE_GROUP_STEP}% * ${strength})`;
    // The floating frame in dark is the one edge a floating surface draws (plan A7.1): the group's amount or the Shadow
    // rim's (depth.ts floatRimAlpha), whichever is brighter, since the rim is no longer drawn outside a frame.
    const edge = group.id === "floating"
      ? `light-dark(color-mix(in srgb, ${v("fg-default")} ${share}, transparent), color-mix(in srgb, ${v("fg-default")} max(${share}, calc(${floatRimAlpha()} * 100%)), transparent))`
      : `color-mix(in srgb, ${v("fg-default")} ${share}, transparent)`;
    return `color-mix(in srgb, ${edge}, ${v("stroke-control")} calc(${v("contrast-more")} * 100%))`;
  };
  return {
    ...Object.fromEntries(STROKE_GROUPS.map(group => [`${PREFIX}edge-${group.id}`, paint(group, FLOORED.has(group.id) ? controlStrength() : v("stroke-strength"))])),
    // The Blocks amount round something you type or choose in (Composer, Approval; PR-17, 2026-12-28): the same edge from
    // Edge contrast 4 up, and half of it kept at 0, as Fields and Options keep theirs. Code blocks and tables keep `edge-blocks`.
    [`${PREFIX}edge-blocks-control`]: paint(STROKE_GROUPS.find(group => group.id === "blocks")!, controlStrength()),
  };
}
