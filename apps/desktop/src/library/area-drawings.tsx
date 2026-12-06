/**
 * The drawings of the Area folder's elements (library/area-build.ts): each kind's real thing, drawn from the state that
 * names it, the way the app's own page draws it. element-kit.tsx `DRAWINGS` uses one of these when an element's state
 * names a real thing (`{ family, tile }`, `{ icon }`, `{ token }`, `{ face }`…) and keeps its sample drawing otherwise,
 * so the sample catalogs and Labs › Elements draw as before.
 *
 *   component     the family's gallery tile, live, as the Components page draws it (its Demo, in an error boundary); a
 *                 family with a playground (content/playgrounds.tsx, or one derived from its manifest) offers its
 *                 props as controls, and a changed prop draws the configured instance as the Stage does
 *   icon          any icon in @area/icons (or its review set), outline or filled; its code is its SVG
 *   color         a scale's step, a semantic role or a data series, painted with its real token
 *   typeface      a face of the typeface library, in its own family (licensed faces only when installed)
 *   foundations   one token of a scale (a space, a corner, an edge, a shadow, a layer, a duration, an easing), or the
 *                 whole scale, from token-catalog.ts; a material bundle on a card and a button
 *   screens       a Patterns screen, a product screen, a kit's part, an Illustrations figure, the imagery library
 *   guideline     a system document: its title and where it is kept
 *
 * Nothing here runs until a card renders. Code that is costly to make (an icon's SVG markup) is made when read.
 */
import { cloneElement, Component, createElement, isValidElement, type ComponentType, type CSSProperties, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button, Card, CardDescription, CardTitle } from "@area/react";
import * as APPROVED from "@area/icons";
import * as IN_REVIEW from "@area/icons/review";
import { icons as ICON_META } from "@area/icons/meta";
import SNIPPETS from "virtual:demo-snippets";
import { DEMOS } from "../content/registry.tsx";
import { PLAYGROUNDS, configCode, renderConfig, sameConfig, tileConfig, type Config, type Playground, type PlaygroundControl } from "../content/playgrounds.tsx";
import { derivedPlayground, drawsComponent, Overridden, overriddenCode, snippetConfig } from "../content/derived-props.tsx";
import { Demo } from "../pages/components.tsx";
import { PATTERNS } from "../pages/examples.tsx";
import { Figure, lookOf, SECTIONS } from "../pages/illustrations.tsx";
import { url, useLibrary } from "../pages/imagery.tsx";
import { factsOf, KIND_LABEL, stackOf, typefaceOf } from "../pages/typefaces.tsx";
import { EasingCurve } from "../pages/foundation.tsx";
import { Markdown } from "../family-tabs.tsx";
import * as CHAT_KIT from "../chat-kit.tsx";
import * as ACTIVITY_KIT from "../activity-kit.tsx";
import { SERIES } from "../../../../packages/tokens/src/color/series.ts";
import { SCALES } from "../tokens.ts";
import { TOKEN_BY_NAME, TOKEN_LIST, type Token } from "../token-catalog.ts";
import { materialAttributes } from "../material.ts";
import { familyOf, familyTiles, SYSTEM_DOCUMENTS, type FamilyTile } from "./area-build.ts";
import { textOf } from "./area-files.ts";
import { MotionDemo, type Drawing, type ElementControl, type ElementState, type SetTile } from "../element-kit.tsx";

/* --- Shared ------------------------------------------------------------------------------------------------------- */

const title = (id: string) => id.split("-").map(word => word ? word[0]!.toUpperCase() + word.slice(1) : word).join(" ");
const short = (token: string) => token.replace(/^--area-/, "");
/** Code made only when it is read (a gallery renders hundreds of cards; few ever show their code). */
function lazyCode(language: string, make: () => string): { language: string; text: string } {
  let text: string | undefined;
  return { language, get text() { return (text ??= make()); } };
}
/**
 * A token's value as the app resolves it now, else its definition. Read once and kept until the root's attributes or the
 * document's stylesheets change: a live read during a render forced a whole-document style recalculation, 250 ms a read
 * mid-commit on a folder of tokens (performance pass, 2026-12-04).
 */
const LIVE = new Map<string, string>();
let watching = false;
function watchRoot() {
  if (watching || typeof MutationObserver !== "function" || typeof document === "undefined") return;
  watching = true;
  const forget = () => LIVE.clear();
  new MutationObserver(forget).observe(document.documentElement, { attributes: true });
  new MutationObserver(forget).observe(document.head, { childList: true, subtree: true, characterData: true });
}
function valueOf(token: string): string {
  const kept = LIVE.get(token);
  if (kept !== undefined) return kept || (TOKEN_BY_NAME.get(token)?.definition ?? "");
  let live = "";
  try {
    if (typeof document !== "undefined") { watchRoot(); live = getComputedStyle(document.documentElement).getPropertyValue(token).trim(); }
  } catch { /* no document */ }
  LIVE.set(token, live);
  return live || (TOKEN_BY_NAME.get(token)?.definition ?? "");
}
const tokenCode = (token: string) => ({ language: "css", text: `:root {\n  ${token}: ${TOKEN_BY_NAME.get(token)?.definition ?? valueOf(token)};\n}` });

/** One drawing failing to render shows its message in its card instead of taking the gallery down. */
class Boundary extends Component<{ children: ReactNode }, { error?: Error }> {
  override state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) { return { error }; }
  override render() { return this.state.error ? <p className="studio-tile-error">{this.state.error.message}</p> : this.props.children; }
}

/* --- Color -------------------------------------------------------------------------------------------------------- */

const scaleOf = (id: string) => SCALES.find(entry => entry.id === id);
/** A scale's step at a level: that step, else the nearest the scale has. */
export function stepAt(hue: string, level: number) {
  const steps = scaleOf(hue)?.steps ?? scaleOf("blue")!.steps;
  return steps.reduce((best, entry) => Math.abs(entry.level - level) < Math.abs(best.level - level) ? entry : best, steps[0]!);
}
const SERIES_TOKEN = /^--area-series-(\d+)$/;

/** A semantic role or a series: painted with its token, so it follows the theme the card is in. */
export const ROLE_COLOR: Drawing = {
  initial: {},
  picture: state => {
    const series = state.token!.match(SERIES_TOKEN);
    const known = series ? SERIES[Number(series[1]) - 1] : undefined;
    // The ink: the light step's own contrast when the role names one, else the default text.
    const ink = known ? stepAt(known.family, known.step).contrast.fg : "var(--area-fg-default)";
    return { type: "paint", color: `var(${state.token})`, ink };
  },
  detail: state => {
    const series = state.token!.match(SERIES_TOKEN);
    const known = series ? SERIES[Number(series[1]) - 1] : undefined;
    if (known) return `${title(known.family)} ${known.step}`;
    return TOKEN_BY_NAME.get(state.token!)?.usedFor ?? short(state.token!);
  },
  code: state => tokenCode(state.token!),
};

/** The data series, or every scale's middle step. */
export const PALETTE: Drawing = {
  initial: {},
  picture: state => ({ type: "part", node: (
    <span className="el-steps el-steps--palette">
      {state.set === "series"
        ? SERIES.map((_, index) => <span key={index} style={{ background: `var(--area-series-${index + 1})` }} />)
        : SCALES.map(scale => <span key={scale.id} style={{ background: stepAt(scale.id, 500).hex }} />)}
    </span>
  ) }),
  set: state => state.set === "series"
    ? SERIES.slice(0, 12).map((entry, index) => ({ key: String(index), paint: `var(--area-series-${index + 1})`, label: entry.name }))
    : SCALES.slice(0, 12).map(scale => ({ key: scale.id, paint: stepAt(scale.id, 500).hex, label: `${scale.id} 500` })),
  detail: state => state.set === "series" ? `${SERIES.length} series` : `${SCALES.length} scales`,
  code: state => state.set === "series"
    ? { language: "css", text: `:root {\n${SERIES.map((entry, index) => `  --area-series-${index + 1}: var(--area-${entry.family}-${entry.step});`).join("\n")}\n}` }
    : { language: "css", text: `:root {\n${SCALES.map(scale => `  --area-${scale.id}-500: ${stepAt(scale.id, 500).hex};`).join("\n")}\n}` },
};

/* --- Type --------------------------------------------------------------------------------------------------------- */

/** A face of the typeface library, in its own family. A licensed face not installed here is drawn in Area's sans: its
 *  fact says so. */
export const TYPEFACE: Drawing = {
  initial: { sample: "Aa" },
  controls: [{ key: "sample", label: "Sample", type: "text" }],
  picture: state => {
    const face = typefaceOf(state.face)!;
    return { type: "part", node: <span className="el-typeface" style={{ fontFamily: stackOf(face, factsOf(face, undefined)), fontWeight: state.weight ? Number(state.weight) : undefined, fontStyle: state.style }}>{state.sample}</span> };
  },
  // A face's glyphs (the owner's glyph set): a letter of each shape, a figure and marks, in the face.
  set: state => {
    const face = typefaceOf(state.face)!;
    const family = stackOf(face, factsOf(face, undefined));
    const weight = state.weight ? Number(state.weight) : undefined;
    return [..."&aKF5m!{gQ7?"].map((char): SetTile => ({ key: char, label: char, node: <span className="el-set-glyph" style={{ fontFamily: family, fontWeight: weight }}>{char}</span> }));
  },
  detail: state => {
    const face = typefaceOf(state.face)!;
    const facts = factsOf(face, undefined);
    if (face.source.system) return "System";
    if (!facts) return "Not installed";
    return `${KIND_LABEL[face.kind]} · ${facts.styles.length} ${facts.styles.length === 1 ? "style" : "styles"}`;
  },
  code: state => { const face = typefaceOf(state.face)!; return { language: "css", text: `:root {\n  --area-font-sans: ${stackOf(face, factsOf(face, undefined))};\n}` }; },
};
export const isFace = (state: ElementState) => Boolean(typefaceOf(state.face));

/* --- Foundations -------------------------------------------------------------------------------------------------- */

const tokensOf = (pattern: RegExp, measure?: Token["measure"]) => TOKEN_LIST.filter(token => pattern.test(token.name) && (!measure || token.measure === measure));
const SPACE_RAMP = () => tokensOf(/^--area-space-\d+$/).filter(token => token.name !== "--area-space-0");
const RADIUS_RAMP = () => tokensOf(/^--area-radius-(\d+|full)$/);
const SHADOW_RAMP = ["--area-shadow-1", "--area-shadow-2", "--area-shadow-3", "--area-shadow-4", "--area-shadow-float"];
const EDGES = ["--area-edge-dividers", "--area-edge-cards", "--area-edge-fields", "--area-edge-floating"];

/** One token of a foundation, or (with no token) the whole scale, each drawn at its true size. */
function foundation(kind: "spacing" | "corner" | "stroke" | "elevation" | "motion", sample: Drawing): Drawing {
  const one = (token: string): ReactNode => {
    const measure = TOKEN_BY_NAME.get(token)?.measure;
    switch (kind) {
      // A space between two blocks, the space marked, so a 2 or a 4 reads as a gap (a lone 4px bar drew as a dot in a card).
      case "spacing": return <span className="el-gap"><span /><span className="el-gap__space" style={{ inlineSize: `var(${token})`, minInlineSize: 1 }} /><span /></span>;
      case "corner": return <span className="el-shapes"><span style={{ inlineSize: 80, blockSize: 80, borderRadius: `var(${token})` }} /></span>;
      case "stroke": return measure === "color"
        ? <span className="el-shapes"><span style={{ inlineSize: 96, blockSize: 64, borderRadius: "var(--area-radius-10)", border: `var(--area-stroke-width, 1px) solid var(${token})` }} /></span>
        : <span className="el-strokes"><span style={{ blockSize: `var(${token})` }} /></span>;
      case "elevation": return /^--area-z-/.test(token)
        ? <span className="el-shapes el-shapes--raised"><span style={{ boxShadow: "var(--area-shadow-2)" }} /><span style={{ boxShadow: "var(--area-shadow-float)", marginInlineStart: -24, marginBlockStart: -12 }} /></span>
        : <span className="el-shapes el-shapes--raised"><span style={{ inlineSize: 80, blockSize: 80, boxShadow: `var(${token})` }} /></span>;
      case "motion": return measure === "easing"
        ? <span className="el-motion"><EasingCurve value={valueOf(token)} /></span>
        // A duration as a still bar, its length the time at a quarter pixel a millisecond: nothing plays in a card.
        : <span className="el-bars"><span style={{ inlineSize: Math.max(2, Math.min(200, (parseFloat(valueOf(token)) || 0) / (/ms$/.test(valueOf(token)) ? 4 : 0.004))) }} /></span>;
    }
  };
  const ramp = (): ReactNode => {
    switch (kind) {
      case "spacing": return <span className="el-bars">{SPACE_RAMP().map(token => <span key={token.name} style={{ inlineSize: `var(${token.name})` }} />)}</span>;
      case "corner": return <span className="el-shapes">{RADIUS_RAMP().filter((_, index) => index % 3 === 0).map(token => <span key={token.name} style={{ borderRadius: `var(${token.name})` }} />)}</span>;
      case "stroke": return <span className="el-shapes">{EDGES.map(token => <span key={token} style={{ border: `var(--area-stroke-width, 1px) solid var(${token})`, borderRadius: "var(--area-radius-6)" }} />)}</span>;
      case "elevation": return <span className="el-shapes el-shapes--raised">{SHADOW_RAMP.map(token => <span key={token} style={{ boxShadow: `var(${token})` }} />)}</span>;
      case "motion": return null;
    }
  };
  const list = () => kind === "spacing" ? SPACE_RAMP().map(token => token.name) : kind === "corner" ? RADIUS_RAMP().map(token => token.name) : kind === "stroke" ? EDGES : SHADOW_RAMP;
  // The sample's own state and controls stay for an element that names no token (Labs › Elements, the sample folders).
  const sampleStart = (state: ElementState) => typeof sample.initial === "function" ? sample.initial(state) : sample.initial;
  return {
    initial: state => state.token ? {} : sampleStart(state),
    controls: state => state.token ? [] : typeof sample.controls === "function" ? sample.controls(state) : sample.controls ?? [],
    picture: (state, context) => state.token ? { type: "part", node: one(state.token) } : kind === "motion" ? sample.picture(state, context) : { type: "part", node: ramp() },
    detail: state => state.token ? valueOf(state.token) || short(state.token) : kind === "motion" ? sample.detail(state) : `${list().length} steps`,
    code: state => state.token ? tokenCode(state.token) : kind === "motion" ? sample.code(state) : { language: "css", text: `:root {\n${list().map(token => `  ${token}: ${TOKEN_BY_NAME.get(token)?.definition ?? ""};`).join("\n")}\n}` },
    // A motion plays on its page: an easing over the base time, a time with the system's own easing.
    stage: (state, context) => {
      if (kind !== "motion") return undefined;
      if (!state.token) return sample.stage?.(state, context);
      const easing = TOKEN_BY_NAME.get(state.token)?.measure === "easing";
      return <MotionDemo easing={easing ? valueOf(state.token) : "var(--area-ease-effects, ease-out)"} duration={easing ? "var(--area-duration-base, 200ms)" : `var(${state.token})`} />;
    },
  };
}
export const FOUNDATIONS = {
  spacing: (sample: Drawing) => foundation("spacing", sample),
  corner: (sample: Drawing) => foundation("corner", sample),
  stroke: (sample: Drawing) => foundation("stroke", sample),
  elevation: (sample: Drawing) => foundation("elevation", sample),
  motion: (sample: Drawing) => foundation("motion", sample),
};

/** A material bundle (@area/tokens/config) on a card with a button, over two colors so its see-through reads. */
export const MATERIAL: Drawing = {
  initial: {},
  picture: state => ({ type: "part", node: (
    <span className="el-material" {...materialAttributes({ bundle: state.bundle!, overrides: {} })}>
      <span className="el-material__blob" /><span className="el-material__blob el-material__blob--two" />
      <Card size="sm" style={{ position: "absolute", inset: "32px 16px 12px" }}>
        <CardTitle>Title</CardTitle>
        <CardDescription>Description</CardDescription>
        <Button size="sm">Action</Button>
      </Card>
    </span>
  ) }),
  detail: state => title(state.bundle!),
  code: state => ({ language: "html", text: `<body data-area-material="${state.bundle}">` }),
};

/* --- Icons -------------------------------------------------------------------------------------------------------- */

type IconComponent = ComponentType<{ size?: number; "aria-hidden"?: boolean | "true" }>;
const ICON_COMPONENTS = { ...IN_REVIEW, ...APPROVED } as unknown as Record<string, IconComponent>;
const ICON_BY_NAME = new Map(ICON_META.map(meta => [meta.name, meta]));
export const isIcon = (state: ElementState) => Boolean(state.icon && ICON_BY_NAME.has(state.icon));
const iconOf = (state: ElementState) => {
  const meta = ICON_BY_NAME.get(state.icon!)!;
  return { meta, Icon: ICON_COMPONENTS[state.style === "filled" ? meta.filledComponent : meta.component] ?? ICON_COMPONENTS[meta.component]! };
};

/** Any icon of the set, at its 16 grid in a cell, 96 alone. Its code is its SVG. */
export const ICON: Drawing = {
  initial: { style: "outline" },
  controls: [{ key: "style", label: "Style", type: "choice", options: [{ value: "outline", label: "Outline" }, { value: "filled", label: "Filled" }] }],
  picture: state => { const { Icon } = iconOf(state); return { type: "cell", node: <Icon size={20} aria-hidden="true" />, large: <Icon size={96} aria-hidden="true" /> }; },
  detail: state => iconOf(state).meta.status === "approved" ? "Approved" : "In review",
  code: state => { const { Icon } = iconOf(state); return lazyCode("svg", () => renderToStaticMarkup(<Icon size={16} aria-hidden="true" />)); },
};
/** The whole set: four of its icons, and its count; its tiles (`set`) twelve of them, or the ones its state names. */
const SET_ICONS = ["home", "search", "folder", "sparkle", "settings", "calendar", "image", "document", ...ICON_META.map(meta => meta.name)]
  .filter((name, index, all) => ICON_BY_NAME.has(name) && all.indexOf(name) === index).slice(0, 12);
export const ICON_SET: Drawing = {
  initial: { style: "outline" },
  controls: [{ key: "style", label: "Style", type: "choice", options: [{ value: "outline", label: "Outline" }, { value: "filled", label: "Filled" }] }],
  picture: state => ({ type: "group", items: ["home", "search", "folder", "sparkle"].map(name => { const { Icon } = iconOf({ icon: name, style: state.style! }); return <span key={name} className="el-mosaic-mark"><Icon size={48} aria-hidden="true" /></span>; }) }),
  // The set's first nine of the everyday icons, each at its native size (20).
  // Its icons (`icons`, the owner's own pick) or the everyday ones, each at its native size (16; owner's container
  // references, 2026-12-05).
  set: state => (state.icons ? state.icons.split(",") : SET_ICONS).filter(name => ICON_BY_NAME.has(name)).map(name => { const { Icon } = iconOf({ icon: name, style: state.style! }); return { key: name, node: <Icon size={16} aria-hidden="true" />, label: name }; }),
  detail: state => `${state.icons ? state.icons.split(",").length : ICON_META.length} icons`,
  code: () => ({ language: "tsx", text: `import { HomeIcon, SearchIcon, FolderIcon, SparkleIcon } from "@area/icons";` }),
};

/* --- Components --------------------------------------------------------------------------------------------------- */

const tilesCache = new Map<string, FamilyTile[]>();
const tilesOf = (slug: string) => {
  let tiles = tilesCache.get(slug);
  if (!tiles) { const family = familyOf(slug); tiles = family ? familyTiles(family, name => name in DEMOS) : []; tilesCache.set(slug, tiles); }
  return tiles;
};
const tileOf = (state: ElementState) => { const tiles = tilesOf(state.family!); return tiles.find(tile => tile.id === state.tile) ?? tiles[0]; };
const derivedCache = new Map<string, Playground | null>();
/** The family's playground: its own (content/playgrounds.tsx), else the one derived from its manifest when its tile's demo
 *  draws the component (derived-props.tsx), as the Components page's Stage offers. */
function playgroundOf(slug: string, demo: string): { playground: Playground; derived: boolean } | null {
  if (PLAYGROUNDS[slug]) return { playground: PLAYGROUNDS[slug]!, derived: false };
  const manifest = familyOf(slug)?.manifest;
  if (!manifest) return null;
  if (!derivedCache.has(slug)) derivedCache.set(slug, derivedPlayground(manifest));
  const derived = derivedCache.get(slug);
  return derived && drawsComponent(derived, SNIPPETS[demo]) ? { playground: derived, derived: true } : null;
}
/** A prop's key in an element's state. */
const KEY = "prop.";
/** Where the tile starts: its configuration (a tile named by its props), or what its demo's code sets. */
function startOf(slug: string, tile: FamilyTile): { playground: Playground; derived: boolean; from: Config } | null {
  const found = playgroundOf(slug, tile.demo);
  if (!found) return null;
  const from = found.derived ? snippetConfig(found.playground, SNIPPETS[tile.demo]!) : tileConfig(found.playground, tile.name);
  return from ? { ...found, from } : null;
}
const asState = (config: Config): ElementState => Object.fromEntries(Object.entries(config).map(([prop, value]) => [`${KEY}${prop}`, String(value)]));
function configOf(playground: Playground, from: Config, state: ElementState): Config {
  const config: Config = { ...from };
  for (const control of playground.controls) {
    const value = state[`${KEY}${control.prop}`];
    if (value === undefined) continue;
    config[control.prop] = control.kind === "boolean" ? value === "true" : value;
  }
  return config;
}
const words = (value: string) => { const text = value.replace(/([a-z])([A-Z])/g, "$1 $2").replaceAll("-", " ").toLowerCase(); return text[0]!.toUpperCase() + text.slice(1); };
const controlOf = (control: PlaygroundControl): ElementControl => control.kind === "choice"
  ? { key: `${KEY}${control.prop}`, label: control.label, type: "choice", options: (control.options ?? []).map(value => ({ value, label: words(value) })) }
  : control.kind === "boolean"
    ? { key: `${KEY}${control.prop}`, label: control.label, type: "choice", options: [{ value: "false", label: "Off" }, { value: "true", label: "On" }] }
    : { key: `${KEY}${control.prop}`, label: control.label, type: "text" };

/** A family's tile, live. */
export const COMPONENT: Drawing = {
  initial: state => {
    // A demo by name starts from its own props, not its family tile's.
    if (state.demo) return {};
    const tile = state.family ? tileOf(state) : undefined;
    const start = tile ? startOf(state.family!, tile) : null;
    return start ? asState(start.from) : {};
  },
  controls: state => {
    const tile = tileOf(state);
    const start = tile ? startOf(state.family!, tile) : null;
    return start ? start.playground.controls.filter(control => control.kind !== "text" || control.prop === "children").map(controlOf) : [];
  },
  picture: state => {
    // A demo by name with props of its own (`demo`, `prop.*`; the owner's container references, 2026-12-05: the bar
    // slider with end labels, named Density): the demo's element with those props.
    if (state.demo && DEMOS[state.demo]) {
      const made = (DEMOS[state.demo] as () => ReactNode)();
      const props = Object.fromEntries(Object.entries(state).filter(([key]) => key.startsWith(KEY)).map(([key, value]) => [key.slice(KEY.length), value]));
      return { type: "part", node: <Boundary>{isValidElement(made) ? cloneElement(made, props) : made}</Boundary> };
    }
    const tile = tileOf(state);
    if (!tile) return { type: "part", node: null };
    const start = startOf(state.family!, tile);
    const config = start ? configOf(start.playground, start.from, state) : null;
    const changed = start && config && !sameConfig(start.from, config);
    const node = !changed ? <Demo name={tile.demo} />
      : start.derived ? <Overridden key={tile.demo} playground={start.playground} demo={tile.demo} from={start.from} to={config} />
      : renderConfig(start.playground, config, () => {});
    return { type: "part", node: <Boundary>{node}</Boundary> };
  },
  detail: state => {
    const tile = tileOf(state);
    const start = tile ? startOf(state.family!, tile) : null;
    if (start && !sameConfig(start.from, configOf(start.playground, start.from, state))) return "Custom";
    return tile?.value ?? "";
  },
  code: state => {
    const tile = tileOf(state);
    if (!tile) return { language: "tsx", text: "" };
    const start = startOf(state.family!, tile);
    const config = start ? configOf(start.playground, start.from, state) : null;
    if (start && config && !sameConfig(start.from, config)) {
      return { language: "tsx", text: start.derived ? overriddenCode(start.playground, SNIPPETS[tile.demo]!, start.from, config) : configCode(start.playground, config) };
    }
    return { language: "tsx", text: SNIPPETS[tile.demo] ?? "" };
  },
};

/* --- Screens, kits, figures, imagery ------------------------------------------------------------------------------ */

const patternOf = (id: string) => PATTERNS.find(entry => entry.id === id);
export const isPattern = (state: ElementState) => Boolean(state.pattern && patternOf(state.pattern));
/** A Patterns screen at a window's size, its top shown and the rest cropped; a phone at its own. */
export const PATTERN_SCREEN: Drawing = {
  initial: {},
  picture: (state, context) => {
    const entry = patternOf(state.pattern!)!;
    const node = createElement(entry.Screen);
    if ("bare" in entry && entry.bare) return { type: "phone", node: <Boundary>{node}</Boundary> };
    return { type: "screen", node: <div data-area-theme={context.theme} style={{ inlineSize: "100%", blockSize: "100%", overflow: "clip" }}><Boundary>{node}</Boundary></div> };
  },
  detail: state => { const entry = patternOf(state.pattern!)!; return "width" in entry ? `${entry.width} wide` : "1440 wide"; },
  code: state => ({ language: "tsx", text: textOf(`apps/desktop/src/content/examples/${state.pattern}.tsx`) ?? `apps/desktop/src/content/examples/${state.pattern}.tsx` }),
};

const KITS: Record<string, Record<string, unknown>> = { "chat-kit": CHAT_KIT, "activity-kit": ACTIVITY_KIT };
export const isKitPart = (state: ElementState) => Boolean(state.kit && typeof KITS[state.kit]?.[state.part!] === "function");
/** A kit's part (chat-kit.tsx, activity-kit.tsx), live, at its true size. */
export const KIT_PART: Drawing = {
  initial: {},
  picture: state => ({ type: "part", focus: "top", node: <Boundary>{createElement(KITS[state.kit!]![state.part!] as ComponentType)}</Boundary> }),
  detail: state => state.kit === "chat-kit" ? "Chat kit" : "Activity kit",
  code: state => ({ language: "tsx", text: `import { ${state.part} } from "./${state.kit}";\n\n<${state.part} />` }),
};

const illustrationOf = (state: ElementState) => SECTIONS.find(section => section.id === state.section)?.items.find(item => item.id === state.item);
export const isIllustration = (state: ElementState) => Boolean(illustrationOf(state));
const WIDE_FRAMES = new Set(["styles", "sheet", "screen"]);
/** One figure of the Illustrations page, drawn by its engine in its own style (or Real UI), once its card is near. */
export const ILLUSTRATION: Drawing = {
  initial: {},
  picture: (state, context) => {
    const item = illustrationOf(state)!;
    const figure = <Figure item={item} look={lookOf("real")} theme={context.theme} />;
    // The page's gallery card is 290 wide; a square frame keeps that, a wide one fills a window's frame.
    return WIDE_FRAMES.has(item.frame)
      // A wide figure fits itself to its box, so it is laid out in a 640 × 360 box (a wide card's) and zoomed 3× to fill the
      // 1920 × 1080 screen the card shows whole: drawn in the 1920 box, it shrank to a sliver in a card (2026-11-25).
      ? { type: "screen", node: <div style={{ inlineSize: 640, blockSize: 360, zoom: 3 }}>{figure}</div> }
      : { type: "part", node: <div style={{ inlineSize: 290, blockSize: 322 }}>{figure}</div> };
  },
  detail: state => illustrationOf(state)!.from,
  code: state => ({ language: "text", text: `Illustrations › ${state.section} › ${state.item}` }),
  // The figure fits itself to whatever box holds it (its engine's own layout), so a mosaic's cell gets the whole figure
  // at the cell's size rather than a 1920 window shrunk to a sliver.
  fill: (state, context) => <div style={{ inlineSize: "100%", blockSize: "100%" }}><Figure item={illustrationOf(state)!} look={lookOf("real")} theme={context.theme} /></div>,
};

/** One picture of the imagery library (pages/imagery.tsx), read once for every card that asks. */
function LibraryPicture({ index }: { index: number }) {
  const { library } = useLibrary();
  const item = library?.items[index];
  return item ? <img className="el-mosaic-image" src={url(item.thumb || item.file)} alt="" loading="lazy" /> : <span className="el-mosaic-paint" style={{ background: "var(--area-bg-subtle)" }} />;
}
export const IMAGERY_LIBRARY: Drawing = {
  initial: {},
  picture: () => ({ type: "group", items: [0, 1, 2, 3].map(index => <LibraryPicture key={index} index={index} />) }),
  detail: () => "Imagery",
  code: () => ({ language: "text", text: "library.json" }),
};

/* --- Documents ---------------------------------------------------------------------------------------------------- */

export const isDocument = (state: ElementState) => Boolean(state.doc);
const docName = (path: string) => SYSTEM_DOCUMENTS.find(([name]) => `docs/${name}` === path)?.[1] ?? path;
/** Markdown's marks off a line, for a card's plain first lines: links to their words, no emphasis or code ticks. */
const plain = (line: string) => line.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`]+/g, "").trim();
/** A document's opening: its first paragraphs (not headings, lists, tables or code), at most about a card's worth. */
function openingOf(text: string): string[] {
  const out: string[] = [];
  let length = 0;
  for (const block of text.split(/\n\s*\n/)) {
    const first = block.trimStart();
    if (!first || /^(#|[-*] |\||```|>|<|\d+\. )/.test(first)) continue;
    const words = plain(block.replace(/\s*\n\s*/g, " "));
    if (!words) continue;
    out.push(words);
    length += words.length;
    if (out.length >= 2 || length > 320) break;
  }
  return out;
}
/** A system document: its title and its opening lines on a page (its words are in the bundle, library/area-files.ts);
 *  on the element's page, the whole document, set for reading. */
export const DOCUMENT: Drawing = {
  initial: {},
  picture: state => {
    const text = textOf(state.doc!);
    const lines = text ? openingOf(text) : [];
    return { type: "part", focus: "top", node: (
      <article className="el-page"><h3 className="el-page__title">{docName(state.doc!)}</h3>
        {lines.length ? lines.map((line, index) => <p key={index}>{line}</p>) : <p style={{ color: "var(--area-fg-muted)" } as CSSProperties}>{state.doc}</p>}
      </article>
    ) };
  },
  stage: state => {
    const text = textOf(state.doc!);
    return text ? <article className="el-doc"><Markdown text={text} idPrefix={`doc-${state.doc!.replace(/[^\w-]/g, "-")}`} /></article> : undefined;
  },
  detail: () => "Markdown",
  code: state => ({ language: "markdown", text: textOf(state.doc!) ?? `${state.doc}` }),
};
