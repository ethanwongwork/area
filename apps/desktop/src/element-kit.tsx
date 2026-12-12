/**
 * The element kit (owner, 2026-11-23: "build kits that contain all the possible containers for different designs … icons
 * and glyphs can have smaller gallery containers but i dont want there to be too many custom sizes/container
 * variations"): one drawing per element kind (src/element-kinds.ts), each built from Area's own components and tokens, and
 * one card that holds any of them. Labs › Elements shows every kind; Labs › Library files them in folders.
 *
 * One card. Its frame is the Design card (a drawing placed at its true size) or, for a picture or a group, the Asset card,
 * which share one paint: the 16 corner, the cards' edge and fill, the name under the frame and one fact after it. The
 * size is the kind's (cell, card or wide) and the contents rule is the kind's (CONTENTS). Nothing else varies, so a
 * folder that holds a logo, a ramp and a screen reads as one grid.
 *
 * Every drawing takes a state, so the Library's Design view can change it and its Code view can show what it is kept as.
 */
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AssetCard, Badge, Button, Card, CardDescription, CardTitle, FileImage, Input, Skeleton } from "@area/react";
import {
  AddIcon, BellIcon, BookmarkIcon, CalendarIcon, ChatIcon, CodeIcon, CopyIcon, FolderIcon, GlobeIcon, GridIcon, HeartIcon, HomeIcon, ImageIcon,
  LayersIcon, LinkIcon, LockIcon, MailIcon, PersonIcon, PlayIcon, SearchIcon, SendIcon, SettingsIcon, ShareIcon, SparkleIcon, StarIcon, SystemIcon, TagIcon,
} from "@area/icons";
import { CARD_SCOPE, Tile } from "./tile.tsx";
import { GlyphCell, GlyphGrid, GlyphSheet } from "./glyph-sheet.tsx";
import { ScreenFigure, type ScreenId } from "./setup-screen.tsx";
import { MobileScreen } from "./content/examples/mobile.tsx";
import { EasingCurve } from "./pages/foundation.tsx";
import { SCALES, TYPE_ROLES, DEFAULT_TYPE } from "./tokens.ts";
import { KIND, type ElementKind } from "./element-kinds.ts";
import {
  COMPONENT, DOCUMENT, FOUNDATIONS, ICON, ICON_SET, ILLUSTRATION, IMAGERY_LIBRARY, isDocument, isFace, isIcon, isIllustration, isKitPart, isPattern,
  KIT_PART, MATERIAL, PALETTE, PATTERN_SCREEN, ROLE_COLOR, stepAt, TYPEFACE,
} from "./library/area-drawings.tsx";

/* --- State and controls ------------------------------------------------------------------------------------------- */

export type ElementState = Record<string, string>;
/** A control the Design view draws for a kind: a choice, a number or words. */
export type ElementControl =
  | { key: string; label: string; type: "choice"; options: ReadonlyArray<{ value: string; label: string }> }
  | { key: string; label: string; type: "range"; min: number; max: number; step: number; unit?: string }
  | { key: string; label: string; type: "text"; multiline?: boolean };

/** What a drawing may borrow: the saved references' pictures (References) and the app's light or dark. */
export interface DrawContext {
  image: (index: number) => string | undefined; theme: string;
  /** A saved picture's own width over height, when the library knows it (a Flow card takes its shape). */
  ratio?: (index: number) => number | undefined;
  /** False while the saved pictures are still being read: their shapes are not known yet (a Flow view waits for them). */
  ready?: boolean;
}

/** What fills a card's frame. */
export type Picture =
  | { type: "paint"; color: string; ink: string; image?: string }
  | { type: "image"; src?: string; fit?: "cover" | "contain"; ratio?: number }
  | { type: "group"; items: Array<ReactNode | string> }
  | { type: "part"; node: ReactNode; focus?: "center" | "top" | "start" }
  | { type: "screen"; node: ReactNode }
  | { type: "phone"; node: ReactNode }
  | { type: "cell"; node: ReactNode; large: ReactNode };

export interface Drawing {
  /** Where its state starts; a function when it depends on what the element names (a family's tile and its props). */
  initial: ElementState | ((state: ElementState) => ElementState);
  /** The Design view's controls; a function when they depend on what the element names (a family's playground). */
  controls?: readonly ElementControl[] | ((state: ElementState) => readonly ElementControl[]);
  picture: (state: ElementState, context: DrawContext) => Picture;
  /** The one fact after the name. */
  detail: (state: ElementState) => string;
  /** What it is kept as: tokens, SVG, React, Markdown. */
  code: (state: ElementState) => { language: string; text: string };
  /** The thing drawn to fill any box it is given (a figure that fits itself), for a place too small for its true size:
   *  a group card's mosaic cell. Unset, the picture is placed by its card's rule. */
  fill?: (state: ElementState, context: DrawContext) => ReactNode;
  /** The thing on its element page's stage when that is more than the card's picture (a document read whole); unset or
   *  undefined, the stage draws the picture. */
  stage?: (state: ElementState, context: DrawContext) => ReactNode;
  /** A set's members as tiles (owner's set containers, 2026-12-04: a palette's colours, an icon set's icons, a face's
   *  glyphs, nine in a 3 × 3 grid): what a gallery frame shows for a set. Unset, the frame shows the picture. */
  set?: (state: ElementState) => SetTile[];
}
/** One member of a set: a colour paints its tile; anything else stands in it at its own size. */
export interface SetTile { key: string; paint?: string; node?: ReactNode; label: string }

/* --- Shared values ------------------------------------------------------------------------------------------------ */

const scale = (id: string) => SCALES.find(entry => entry.id === id)?.steps ?? [];
/** A scale's step at a level, else its nearest (the scales have 23 steps, 25 to 975). */
const step = (id: string, level: number) => stepAt(id, level);
const HUES = ["blue", "violet", "green", "orange", "red", "teal", "pink", "neutral"] as const;
const hueOptions = HUES.map(value => ({ value, label: value[0]!.toUpperCase() + value.slice(1) }));
const svgUrl = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;
const ICONS = [HomeIcon, SearchIcon, AddIcon, BookmarkIcon, FolderIcon, ImageIcon, LayersIcon, GridIcon, TagIcon, CalendarIcon, ChatIcon, MailIcon,
  SendIcon, BellIcon, PersonIcon, LockIcon, LinkIcon, ShareIcon, CopyIcon, CodeIcon, GlobeIcon, PlayIcon, HeartIcon, StarIcon, SparkleIcon, SettingsIcon] as const;
export const ICON_NAMES = ["home", "search", "add", "bookmark", "folder", "image", "layers", "grid", "tag", "calendar", "chat", "mail",
  "send", "bell", "person", "lock", "link", "share", "copy", "code", "globe", "play", "heart", "star", "sparkle", "settings"] as const;
const FACES: Record<string, { name: string; stack: string }> = {
  geist: { name: "Geist", stack: "var(--area-font-sans)" },
  fraunces: { name: "Fraunces", stack: "'Fraunces Variable', var(--area-font-serif, serif)" },
  newsreader: { name: "Newsreader", stack: "'Newsreader Variable', var(--area-font-serif, serif)" },
  mono: { name: "Geist Mono", stack: "var(--area-font-mono)" },
};
const faceOptions = Object.entries(FACES).map(([value, face]) => ({ value, label: face.name }));
/** A ramp's picture: the titles large to small, then body text. */
const RAMP_ROLES = [...TYPE_ROLES.filter(role => role.group === "title").sort((a, b) => b.metrics[DEFAULT_TYPE]!.size - a.metrics[DEFAULT_TYPE]!.size).slice(0, 3),
  ...TYPE_ROLES.filter(role => role.group === "text").sort((a, b) => b.metrics[DEFAULT_TYPE]!.size - a.metrics[DEFAULT_TYPE]!.size).slice(0, 2)];
const roleOf = (id: string) => TYPE_ROLES.find(role => role.id === id) ?? TYPE_ROLES[0]!;
const roleStyle = (id: string): CSSProperties => {
  const role = roleOf(id);
  return { fontSize: `var(--area-${role.group}-${role.step}-size)`, lineHeight: `var(--area-${role.group}-${role.step}-leading)`, letterSpacing: `var(--area-${role.group}-${role.step}-tracking)`, fontWeight: role.group === "text" ? 400 : 500 };
};

/** Area's lockup: the system's mark and its name in Area's face. */
function Logo({ layout, tone }: { layout: string; tone: string }) {
  const color = tone === "action" ? "var(--area-action-solid)" : "var(--area-fg-default)";
  return (
    <span className="el-logo" data-layout={layout} style={{ color }}>
      {layout !== "wordmark" ? <SystemIcon size={layout === "mark" ? 48 : 32} aria-hidden="true" /> : null}
      {layout !== "mark" ? <span className="el-logo__word">Area</span> : null}
    </span>
  );
}

/**
 * A motion on its element page: the curve, and a mark that travels a track on it, again and again with a pause at each
 * end, so the easing and the time are seen, not only drawn. Still under reduced motion (elements.css).
 */
export function MotionDemo({ easing, duration = "600ms" }: { easing: string; duration?: string }) {
  const mark = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = mark.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The move takes the motion's own time (its transition); each end is held a beat before the next run.
    const time = parseFloat(getComputedStyle(node).transitionDuration) * 1000 || 600;
    let out = false;
    const run = () => { out = !out; node.toggleAttribute("data-out", out); };
    const first = setTimeout(run, 400);
    const timer = setInterval(run, time + 900);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [easing, duration]);
  return (
    <span className="el-motion-demo" style={{ "--_ease": easing, "--_time": duration } as CSSProperties}>
      <span className="el-motion"><EasingCurve value={easing} /></span>
      <span className="el-motion-demo__track" aria-hidden="true"><span ref={mark} className="el-motion-demo__mark" /></span>
    </span>
  );
}

/** A window drawn small: its bar and three lines, for a flow's steps. */
function MiniWindow({ title }: { title: string }) {
  return (
    <Card className="el-mini" size="sm">
      <CardTitle>{title}</CardTitle>
      <Skeleton lines={3} animated={false} />
    </Card>
  );
}

/** A document's first lines: its title and its real words, at reading size. */
function Page({ title, children }: { title: string; children: ReactNode }) {
  return <article className="el-page"><h3 className="el-page__title">{title}</h3>{children}</article>;
}

const BUTTON_CODE = (state: ElementState) => `import { Button } from "@area/react";

export function Example() {
  return <Button variant="${state.variant}"${state.tone !== "action" ? ` tone="${state.tone}"` : ""} size="${state.size}">${state.label}</Button>;
}`;

/* --- One drawing per kind ----------------------------------------------------------------------------------------- */

const tokens = (lines: string[]) => ({ language: "css", text: `:root {\n${lines.map(line => `  ${line}`).join("\n")}\n}` });
const markdown = (text: string) => ({ language: "markdown", text });

/* The owner's own values (owner's container references, 2026-12-05): a colour by its hex, a palette of hexes, a page of
   notes, a wordmark in a face. */
/** The ink that reads on a colour (WCAG relative luminance against black and white). */
const inkOn = (hex: string) => {
  const n = parseInt(hex.slice(1, 7), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! > 0.179 ? "#000" : "#fff";
};
const HEX_COLOR: Drawing = {
  initial: {},
  picture: state => ({ type: "paint", color: state.hex!, ink: inkOn(state.hex!) }),
  detail: state => state.hex!.toUpperCase(),
  code: state => tokens([`--color-brand: ${state.hex!.toLowerCase()};`]),
};
const hexesOf = (state: ElementState) => state.colors!.split(",").map(hex => hex.trim()).filter(Boolean);
const HEX_PALETTE: Drawing = {
  initial: {},
  picture: state => ({ type: "part", node: <span className="el-steps el-steps--palette">{hexesOf(state).map(hex => <span key={hex} style={{ background: hex }} />)}</span> }),
  set: state => hexesOf(state).map(hex => ({ key: hex, paint: hex, label: hex.toUpperCase() })),
  detail: state => `${hexesOf(state).length} colors`,
  code: state => tokens(hexesOf(state).map((hex, index) => `--palette-${index + 1}: ${hex.toLowerCase()};`)),
};
/** Notes as markdown's list: "- " a point, "  - " a point under it. */
function notesOf(text: string): ReactNode {
  const points: Array<{ text: string; under: string[] }> = [];
  for (const line of text.split("\n")) {
    const under = /^\s+- /.test(line), words = line.replace(/^\s*- /, "");
    if (under && points.length) points[points.length - 1]!.under.push(words);
    else if (words.trim()) points.push({ text: words, under: [] });
  }
  return <ul className="el-notes">{points.map((point, index) => <li key={index}>{point.text}{point.under.length ? <ul>{point.under.map((words, at) => <li key={at}>{words}</li>)}</ul> : null}</li>)}</ul>;
}
const NOTES: Drawing = {
  initial: {},
  picture: state => ({ type: "part", focus: "top", node: <Page title={state.title!}>{notesOf(state.notes!)}</Page> }),
  detail: () => "Markdown",
  code: state => markdown(`# ${state.title}\n\n${state.notes}`),
};
const WORDMARK: Drawing = {
  initial: {},
  picture: state => ({ type: "part", node: <span className="el-wordmark" style={{ fontFamily: `"area-face-${state.face}", var(--area-font-serif, serif)`, color: state.ink, fontWeight: state.weight ? Number(state.weight) : undefined }}>{state.text}</span> }),
  detail: () => "Wordmark",
  code: state => ({ language: "html", text: `<span class="wordmark">${state.text}</span>` }),
};

export const DRAWINGS: Record<string, Drawing> = {
  // A scale's step ({ hue, level }), or a semantic role or series ({ token }, library/area-drawings.tsx).
  color: either(state => Boolean(state.hex), HEX_COLOR, either(state => Boolean(state.token), ROLE_COLOR, {
    initial: { hue: "blue", level: "500" },
    controls: [{ key: "hue", label: "Hue", type: "choice", options: hueOptions }, { key: "level", label: "Step", type: "range", min: 25, max: 975, step: 25 }],
    picture: state => { const entry = step(state.hue!, Number(state.level)); return { type: "paint", color: entry.hex, ink: entry.contrast.fg }; },
    detail: state => step(state.hue!, Number(state.level)).hex.toUpperCase(),
    code: state => tokens([`--area-${state.hue}-${step(state.hue!, Number(state.level)).level}: ${step(state.hue!, Number(state.level)).hex};`]),
  })),
  ramp: {
    initial: { hue: "blue" },
    controls: [{ key: "hue", label: "Hue", type: "choice", options: hueOptions }],
    picture: state => ({ type: "part", node: <span className="el-steps el-steps--ramp">{scale(state.hue!).map(entry => <span key={entry.level} style={{ background: entry.hex }} />)}</span> }),
    detail: state => `${scale(state.hue!).length} steps`,
    code: state => tokens(scale(state.hue!).map(entry => `--area-${state.hue}-${entry.level}: ${entry.hex};`)),
  },
  palette: either(state => Boolean(state.colors), HEX_PALETTE, either(state => Boolean(state.set), PALETTE, {
    initial: {},
    picture: () => ({ type: "part", node: <span className="el-steps el-steps--palette">{["blue", "violet", "green", "orange", "neutral"].map(hue => <span key={hue} style={{ background: step(hue, 500).hex }} />)}</span> }),
    detail: () => "5 colors",
    code: () => tokens(["blue", "violet", "green", "orange", "neutral"].map(hue => `--palette-${hue}: ${step(hue, 500).hex};`)),
  })),
  gradient: {
    initial: { from: "blue", to: "violet", angle: "135" },
    controls: [{ key: "from", label: "From", type: "choice", options: hueOptions }, { key: "to", label: "To", type: "choice", options: hueOptions }, { key: "angle", label: "Angle", type: "range", min: 0, max: 360, step: 15, unit: "°" }],
    picture: state => {
      const radians = (Number(state.angle) - 90) * Math.PI / 180, x = Math.cos(radians) / 2, y = Math.sin(radians) / 2;
      void x; void y;
      return { type: "paint", color: step(state.from!, 500).hex, ink: step(state.from!, 500).contrast.fg, image: `linear-gradient(${state.angle}deg, ${step(state.from!, 500).hex}, ${step(state.to!, 400).hex})` };
    },
    detail: state => `${state.angle}°`,
    code: state => tokens([`--gradient-hero: linear-gradient(${state.angle}deg, ${step(state.from!, 500).hex}, ${step(state.to!, 400).hex});`]),
  },
  // A face of the typeface library ({ face }); the sample's four faces are in it too.
  typeface: either(isFace, TYPEFACE, {
    initial: { face: "geist", sample: "Aa" },
    controls: [{ key: "face", label: "Face", type: "choice", options: faceOptions }, { key: "sample", label: "Sample", type: "text" }],
    picture: state => ({ type: "part", node: <span className="el-typeface" style={{ fontFamily: FACES[state.face!]?.stack, fontWeight: state.weight ? Number(state.weight) : undefined, fontStyle: state.style }}>{state.sample}</span> }),
    detail: () => "9 weights",
    code: state => ({ language: "css", text: `:root {\n  --font-sans: ${FACES[state.face!]?.stack};\n}` }),
  }),
  "type-style": {
    initial: { role: TYPE_ROLES.find(role => role.group === "title")?.id ?? TYPE_ROLES[0]!.id, text: "Title" },
    controls: [{ key: "role", label: "Role", type: "choice", options: TYPE_ROLES.map(role => ({ value: role.id, label: role.name })) }, { key: "text", label: "Words", type: "text" }],
    picture: state => ({ type: "part", focus: "start", node: <span className="el-sample" style={roleStyle(state.role!)}>{state.text}</span> }),
    detail: state => { const metrics = roleOf(state.role!).metrics[DEFAULT_TYPE]!; return `${metrics.size} / ${metrics.leading}`; },
    code: state => { const role = roleOf(state.role!); const metrics = role.metrics[DEFAULT_TYPE]!; return tokens([`--${role.group}-${role.step}-size: ${metrics.size}px;`, `--${role.group}-${role.step}-leading: ${metrics.leading}px;`, `--${role.group}-${role.step}-tracking: ${metrics.tracking};`]); },
  },
  "type-ramp": {
    initial: {},
    picture: () => ({ type: "part", focus: "start", node: <span className="el-ramp">{RAMP_ROLES.map(role => <span key={role.id} style={roleStyle(role.id)}>{role.name}</span>)}</span> }),
    detail: () => `${TYPE_ROLES.length} styles`,
    code: () => tokens(TYPE_ROLES.slice(0, 6).map(role => `--${role.group}-${role.step}-size: ${role.metrics[DEFAULT_TYPE]!.size}px;`)),
  },
  glyph: {
    initial: { char: "g", face: "geist" },
    picture: state => ({ type: "cell", node: <span className="el-char" style={{ fontFamily: FACES[state.face!]?.stack }}>{state.char}</span>, large: <span className="el-char el-char--large" style={{ fontFamily: FACES[state.face!]?.stack }}>{state.char}</span> }),
    detail: state => `U+${state.char!.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`,
    code: state => ({ language: "text", text: `${state.char}  U+${state.char!.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}` }),
  },
  spacing: FOUNDATIONS.spacing({
    initial: {},
    picture: () => ({ type: "part", node: <span className="el-bars">{[4, 8, 12, 16, 24, 32, 48, 64].map(value => <span key={value} style={{ inlineSize: `var(--area-space-${value}, ${value}px)` }} />)}</span> }),
    detail: () => "8 steps",
    code: () => tokens([4, 8, 12, 16, 24, 32, 48, 64].map(value => `--space-${value}: ${value}px;`)),
  }),
  corner: FOUNDATIONS.corner({
    initial: {},
    picture: () => ({ type: "part", node: <span className="el-shapes">{[0, 4, 10, 16, 999].map(value => <span key={value} style={{ borderRadius: value }} />)}</span> }),
    detail: () => "5 steps",
    code: () => tokens([0, 4, 10, 16].map(value => `--radius-${value}: ${value}px;`).concat("--radius-full: 999px;")),
  }),
  elevation: FOUNDATIONS.elevation({
    initial: {},
    picture: () => ({ type: "part", node: <span className="el-shapes el-shapes--raised">{["var(--area-shadow-2)", "var(--area-shadow-3)", "var(--area-shadow-4)", "var(--area-shadow-float)"].map(shadow => <span key={shadow} style={{ boxShadow: shadow }} />)}</span> }),
    detail: () => "4 levels",
    code: () => tokens([1, 2, 3, 4].map(level => `--shadow-${level}: var(--area-shadow-${level});`)),
  }),
  stroke: FOUNDATIONS.stroke({
    initial: {},
    picture: () => ({ type: "part", node: <span className="el-strokes">{[1, 1.5, 2, 3].map(width => <span key={width} style={{ blockSize: width }} />)}</span> }),
    detail: () => "4 widths",
    code: () => tokens([1, 1.5, 2, 3].map(width => `--stroke-${String(width).replace(".", "-")}: ${width}px;`)),
  }),
  motion: FOUNDATIONS.motion({
    initial: { easing: "cubic-bezier(0.2, 0, 0, 1)" },
    controls: [{ key: "easing", label: "Easing", type: "choice", options: [{ value: "cubic-bezier(0.2, 0, 0, 1)", label: "Out" }, { value: "cubic-bezier(0.4, 0, 0.2, 1)", label: "In and out" }, { value: "cubic-bezier(0.34, 1.56, 0.64, 1)", label: "Spring" }, { value: "linear", label: "Linear" }] }],
    picture: state => ({ type: "part", node: <span className="el-motion"><EasingCurve value={state.easing!} /></span> }),
    detail: () => "200 ms",
    code: state => tokens([`--ease-out: ${state.easing};`, "--duration-base: 200ms;"]),
    stage: state => <MotionDemo easing={state.easing!} />,
  }),
  grid: {
    initial: { columns: "12" },
    controls: [{ key: "columns", label: "Columns", type: "range", min: 2, max: 12, step: 1 }],
    picture: state => ({ type: "part", node: <span className="el-grid">{Array.from({ length: Number(state.columns) }, (_, index) => <span key={index} />)}</span> }),
    detail: state => `${state.columns} columns`,
    code: state => tokens([`--grid-columns: ${state.columns};`, "--grid-gutter: 16px;", "--grid-margin: 32px;"]),
  },
  material: either(state => Boolean(state.bundle), MATERIAL, {
    initial: { blur: "16" },
    controls: [{ key: "blur", label: "Blur", type: "range", min: 0, max: 40, step: 2, unit: "px" }],
    picture: state => ({ type: "part", node: <span className="el-material"><span className="el-material__blob" /><span className="el-material__blob el-material__blob--two" /><span className="el-material__glass" style={{ backdropFilter: `blur(${state.blur}px)` }} /></span> }),
    detail: state => `Blur ${state.blur}`,
    code: state => tokens([`--material-blur: ${state.blur}px;`, "--material-fill: color-mix(in oklab, var(--bg-page) 60%, transparent);"]),
  }),
  // Any icon of @area/icons ({ icon }, outline or filled).
  icon: either(isIcon, ICON, {
    initial: { icon: "sparkle" },
    controls: [{ key: "icon", label: "Icon", type: "choice", options: ICON_NAMES.map(value => ({ value, label: value[0]!.toUpperCase() + value.slice(1) })) }],
    picture: state => { const Icon = ICONS[ICON_NAMES.indexOf(state.icon as typeof ICON_NAMES[number])] ?? SparkleIcon; return { type: "cell", node: <Icon size={20} aria-hidden="true" />, large: <Icon size={96} aria-hidden="true" /> }; },
    detail: () => "20",
    code: state => ({ language: "tsx", text: `import { ${state.icon![0]!.toUpperCase()}${state.icon!.slice(1)}Icon } from "@area/icons";` }),
  }),
  "icon-set": ICON_SET,
  emoji: {
    initial: { char: "✦" },
    picture: state => ({ type: "cell", node: <span className="el-char">{state.char}</span>, large: <span className="el-char el-char--large">{state.char}</span> }),
    detail: () => "Symbol",
    code: state => ({ language: "text", text: state.char! }),
  },
  logo: either(state => Boolean(state.text), WORDMARK, {
    initial: { layout: "lockup", tone: "ink" },
    controls: [{ key: "layout", label: "Layout", type: "choice", options: [{ value: "lockup", label: "Lockup" }, { value: "mark", label: "Mark" }, { value: "wordmark", label: "Wordmark" }] },
      { key: "tone", label: "Color", type: "choice", options: [{ value: "ink", label: "Ink" }, { value: "action", label: "Action" }] }],
    picture: state => ({ type: "part", node: <Logo layout={state.layout!} tone={state.tone!} /> }),
    detail: state => state.layout === "mark" ? "Mark" : state.layout === "wordmark" ? "Wordmark" : "Lockup",
    code: state => ({ language: "html", text: renderToStaticMarkup(<Logo layout={state.layout!} tone={state.tone!} />).replace(/></g, ">\n<") }),
  }),
  "app-icon": {
    initial: { hue: "blue", corner: "22" },
    controls: [{ key: "hue", label: "Fill", type: "choice", options: hueOptions }, { key: "corner", label: "Corner", type: "range", min: 0, max: 48, step: 2, unit: "px" }],
    picture: state => ({ type: "part", node: <span className="el-app-icon" style={{ background: step(state.hue!, 500).hex, borderRadius: `${state.corner}px`, color: step(state.hue!, 500).contrast.fg }}><SystemIcon size={48} aria-hidden="true" /></span> }),
    detail: () => "96 × 96",
    code: state => ({ language: "svg", text: `<svg viewBox="0 0 96 96"><rect width="96" height="96" rx="${state.corner}" fill="${step(state.hue!, 500).hex}"/></svg>` }),
  },
  texture: {
    initial: { hue: "neutral" },
    controls: [{ key: "hue", label: "Ink", type: "choice", options: hueOptions }],
    picture: state => ({ type: "paint", color: step(state.hue!, 50).hex, ink: step(state.hue!, 50).contrast.fg, image: `url("${svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><circle cx="8" cy="8" r="1.5" fill="${step(state.hue!, 400).hex}"/></svg>`)}")` }),
    detail: () => "16 tile",
    code: () => ({ language: "svg", text: `<svg width="16" height="16"><circle cx="8" cy="8" r="1.5"/></svg>` }),
  },
  // A figure of the Illustrations page ({ section, item }).
  illustration: either(isIllustration, ILLUSTRATION, imageDrawing(2, "SVG")),
  "illustration-style": either(isIllustration, ILLUSTRATION, groupDrawing([3, 4, 5, 6], "4 examples")),
  photo: imageDrawing(7, "JPG"),
  "photo-style": either(state => state.library === "brand", IMAGERY_LIBRARY, groupDrawing([8, 9, 10, 11], "4 examples")),
  render: imageDrawing(12, "PNG"),
  video: { ...imageDrawing(13, "0:12"), code: () => ({ language: "text", text: "clip.mp4 · 1920 × 1080 · 0:12" }) },
  // A family's gallery tile ({ family, tile }), live, with its playground's props; the sample draws a Button.
  component: either(state => Boolean(state.family), COMPONENT, {
    initial: { variant: "solid", tone: "action", size: "md", label: "Button" },
    controls: [
      { key: "variant", label: "Variant", type: "choice", options: [{ value: "solid", label: "Solid" }, { value: "soft", label: "Soft" }, { value: "outline", label: "Outline" }, { value: "ghost", label: "Ghost" }] },
      { key: "tone", label: "Tone", type: "choice", options: [{ value: "action", label: "Action" }, { value: "neutral", label: "Neutral" }, { value: "danger", label: "Danger" }] },
      { key: "size", label: "Size", type: "choice", options: [{ value: "sm", label: "Small" }, { value: "md", label: "Medium" }, { value: "lg", label: "Large" }] },
      { key: "label", label: "Label", type: "text" },
    ],
    picture: state => ({ type: "part", node: <Button variant={state.variant as "solid"} tone={state.tone === "action" ? undefined : state.tone as "neutral"} size={state.size as "md"}>{state.label}</Button> }),
    detail: state => ({ sm: "Small", md: "Medium", lg: "Large" } as Record<string, string>)[state.size!] ?? "",
    code: state => ({ language: "tsx", text: BUTTON_CODE(state) }),
  }),
  // A kit's part ({ kit, part }).
  pattern: either(isKitPart, KIT_PART, {
    initial: {},
    picture: () => ({ type: "part", node: (
      <Card className="el-pattern">
        <CardTitle>Title</CardTitle>
        <CardDescription>Description</CardDescription>
        <Input aria-label="Label" placeholder="Placeholder" />
        <div className="el-pattern__actions"><Button variant="soft" tone="neutral" size="sm">Cancel</Button><Button size="sm">Action</Button></div>
      </Card>
    ) }),
    detail: () => "Card, Input, Button",
    code: () => ({ language: "tsx", text: `<Card>\n  <CardTitle>Title</CardTitle>\n  <Input placeholder="Placeholder" />\n  <Button>Action</Button>\n</Card>` }),
  }),
  chart: {
    initial: { hue: "blue" },
    controls: [{ key: "hue", label: "Series", type: "choice", options: hueOptions }],
    picture: state => ({ type: "part", node: <span className="el-chart">{[40, 64, 52, 88, 72, 96, 80].map((value, index) => <span key={index} style={{ blockSize: value, background: step(state.hue!, index === 5 ? 500 : 300).hex }} />)}</span> }),
    detail: () => "Bars",
    code: () => ({ language: "tsx", text: `<Chart type="bar" series={series} />` }),
  },
  // A Patterns screen ({ pattern }), else a product screen ({ screen }).
  screen: either(isPattern, PATTERN_SCREEN, screenDrawing("workspace")),
  phone: either(isPattern, PATTERN_SCREEN, {
    initial: {},
    picture: () => ({ type: "phone", node: <MobileScreen /> }),
    detail: () => "390 wide",
    code: () => ({ language: "tsx", text: `import { MobileScreen } from "./screens/mobile";` }),
  }),
  page: screenDrawing("analytics"),
  template: screenDrawing("settings"),
  flow: {
    initial: {},
    picture: () => ({ type: "part", node: <span className="el-flow"><MiniWindow title="Step one" /><span className="el-flow__join" /><MiniWindow title="Step two" /><span className="el-flow__join" /><MiniWindow title="Step three" /></span> }),
    detail: () => "3 screens",
    code: () => ({ language: "json", text: `{ "steps": ["step-one", "step-two", "step-three"] }` }),
  },
  slide: {
    initial: { title: "Title", text: "Description" },
    controls: [{ key: "title", label: "Title", type: "text" }, { key: "text", label: "Words", type: "text" }],
    picture: state => ({ type: "screen", node: <div className="el-slide"><SystemIcon size={96} aria-hidden="true" /><h2>{state.title}</h2><p>{state.text}</p></div> }),
    detail: () => "1920 × 1080",
    code: state => ({ language: "markdown", text: `# ${state.title}\n\n${state.text}` }),
  },
  email: {
    initial: {},
    picture: () => ({ type: "part", focus: "top", node: (
      <div className="el-email">
        <Logo layout="lockup" tone="ink" />
        <h3>Title</h3>
        <p>Body text that says what happened and what to do next, in one or two short lines.</p>
        <Button size="sm">Action</Button>
      </div>
    ) }),
    detail: () => "360 wide",
    code: () => ({ language: "html", text: `<table width="600">…</table>` }),
  },
  poster: imageDrawing(14, "A3", "contain"),
  social: imageDrawing(15, "1080 × 1080"),
  ad: imageDrawing(16, "1200 × 628"),
  mockup: imageDrawing(17, "PNG"),
  print: {
    initial: {},
    picture: () => ({ type: "part", node: (
      <span className="el-print"><SystemIcon size={24} aria-hidden="true" /><span className="el-print__name">David Tee</span><span className="el-print__role">Title</span></span>
    ) }),
    detail: () => "85 × 55 mm",
    code: () => ({ language: "text", text: "business-card.pdf" }),
  },
  voice: {
    initial: {},
    picture: () => ({ type: "part", focus: "top", node: <Page title="Voice"><ul><li>Name an action with a verb.</li><li>Use the shortest word that is right.</li><li>Say what happened, then what to do.</li></ul></Page> }),
    detail: () => "3 rules",
    code: () => markdown("# Voice\n\n- Name an action with a verb.\n- Use the shortest word that is right.\n- Say what happened, then what to do."),
  },
  copy: {
    initial: {},
    picture: () => ({ type: "part", node: <dl className="el-copy">{[["save", "Save changes"], ["cancel", "Cancel"], ["empty", "Nothing yet"]].map(([key, text]) => <div key={key}><dt>{key}</dt><dd>{text}</dd></div>)}</dl> }),
    detail: () => "3 strings",
    code: () => ({ language: "json", text: `{\n  "save": "Save changes",\n  "cancel": "Cancel",\n  "empty": "Nothing yet"\n}` }),
  },
  // A system document ({ doc }).
  guideline: either(state => Boolean(state.notes), NOTES, either(isDocument, DOCUMENT, {
    initial: { body: "Use it for one action on the page. Name the action with a verb. Keep one primary action per group." },
    controls: [{ key: "body", label: "Words", type: "text", multiline: true }],
    picture: state => ({ type: "part", focus: "top", node: <Page title="Button"><p>{state.body}</p></Page> }),
    detail: () => "Markdown",
    code: state => markdown(`# Button\n\n${state.body}`),
  })),
  research: {
    initial: {},
    picture: () => ({ type: "part", focus: "top", node: <Page title="Measured"><dl className="el-copy">{[["Height", "32"], ["Corner", "10"], ["Label", "13 / 18"]].map(([key, text]) => <div key={key}><dt>{key}</dt><dd>{text}</dd></div>)}</dl></Page> }),
    detail: () => "3 sources",
    code: () => markdown("# Measured\n\n| Part | Value |\n|---|---|\n| Height | 32 |\n| Corner | 10 |\n| Label | 13 / 18 |"),
  },
  data: {
    initial: {},
    picture: () => ({ type: "part", focus: "top", node: <Page title="tokens.csv"><table className="el-table"><thead><tr><th>Token</th><th>Value</th></tr></thead><tbody>{[["space-8", "8"], ["space-16", "16"], ["radius-10", "10"], ["shadow-2", "0 1 2"]].map(([key, value]) => <tr key={key}><td>{key}</td><td>{value}</td></tr>)}</tbody></table></Page> }),
    detail: () => "CSV",
    code: () => ({ language: "text", text: "token,value\nspace-8,8\nspace-16,16\nradius-10,10" }),
  },
  code: {
    initial: {},
    picture: () => ({ type: "part", focus: "top", node: <Page title="Button.tsx"><pre className="el-pre">{BUTTON_CODE({ variant: "solid", tone: "action", size: "md", label: "Button" })}</pre></Page> }),
    detail: () => "TSX",
    code: () => ({ language: "tsx", text: BUTTON_CODE({ variant: "solid", tone: "action", size: "md", label: "Button" }) }),
  },
  instructions: {
    initial: {},
    picture: () => ({ type: "part", focus: "top", node: <Page title="For agents"><p>When you change Button, check Input and Select at every size. Keep labels in sentence case.</p></Page> }),
    detail: () => "Markdown",
    code: () => markdown("# For agents\n\nWhen you change Button, check Input and Select at every size. Keep labels in sentence case."),
  },
  brief: {
    initial: {},
    picture: () => ({ type: "part", focus: "top", node: <Page title="Brief"><dl className="el-copy">{[["Change", "Corner 10 to 16"], ["Applies to", "Button, Input"], ["Check", "Light and dark"]].map(([key, text]) => <div key={key}><dt>{key}</dt><dd>{text}</dd></div>)}</dl></Page> }),
    detail: () => "Ready",
    code: () => markdown("# Brief\n\n- Change: corner 10 to 16\n- Applies to: Button, Input\n- Check: light and dark"),
  },
  link: imageDrawing(18, "Website"),
  system: { initial: {}, picture: () => ({ type: "group", items: systemMembers() }), detail: () => "56 elements", code: folderCode },
  project: { ...groupDrawing([19, 20, 21, 22], "12 elements"), code: folderCode },
  campaign: { ...groupDrawing([23, 24, 25, 26], "8 elements"), code: folderCode },
  board: { ...groupDrawing([27, 28, 29, 30], "24 elements"), code: folderCode },
};

/** A kind's drawing of the real thing its state names (`when`), else its sample drawing. */
function either(when: (state: ElementState) => boolean, real: Drawing, sample: Drawing): Drawing {
  const pick = (state: ElementState) => when(state) ? real : sample;
  return {
    initial: state => startOf(pick(state), state),
    controls: state => controlsOf(pick(state), state),
    picture: (state, context) => pick(state).picture(state, context),
    detail: state => pick(state).detail(state),
    code: state => pick(state).code(state),
    fill: (state, context) => pick(state).fill?.(state, context),
    stage: (state, context) => pick(state).stage?.(state, context),
    set: state => pick(state).set?.(state) ?? [],
  };
}
const startOf = (drawing: Drawing, state: ElementState) => typeof drawing.initial === "function" ? drawing.initial(state) : drawing.initial;
const controlsOf = (drawing: Drawing, state: ElementState) => typeof drawing.controls === "function" ? drawing.controls(state) : drawing.controls ?? [];
function folderCode() { return { language: "text", text: "folder/\n  elements/\n  files/" }; }
/** A picture: the saved picture its state names (`image`, an index of the imagery library), else the kind's own. */
const pictureOf = (state: ElementState, index: number) => state.image !== undefined && Number.isFinite(Number(state.image)) ? Number(state.image) : index;
function imageDrawing(index: number, detail: string, fit: "cover" | "contain" = "cover"): Drawing {
  return {
    initial: {},
    picture: (state, context) => { const at = pictureOf(state, index); return { type: "image", fit, src: context.image(at), ratio: context.ratio?.(at) }; },
    detail: () => detail,
    code: state => ({ language: "text", text: `image ${pictureOf(state, index) + 1}` }),
  };
}
function groupDrawing(indexes: number[], detail: string): Drawing {
  return { initial: {}, picture: (_, context) => ({ type: "group", items: indexes.map(index => context.image(index) ?? <FileImage key={index} size="md" />) }), detail: () => detail, code: () => ({ language: "text", text: `${indexes.length} images` }) };
}
function screenDrawing(screen: ScreenId): Drawing {
  return {
    initial: { screen },
    controls: [{ key: "screen", label: "Screen", type: "choice", options: [{ value: "workspace", label: "Workspace" }, { value: "analytics", label: "Analytics" }, { value: "settings", label: "Settings" }, { value: "area", label: "Area" }] }],
    picture: (state, context) => ({ type: "screen", node: <ScreenFigure className="studio-theme-card" screen={state.screen as ScreenId} scope={{ "data-area-theme": context.theme }} /> }),
    detail: () => "1920 × 1080",
    code: state => ({ language: "tsx", text: `import { ${state.screen![0]!.toUpperCase()}${state.screen!.slice(1)}Screen } from "./screens";` }),
  };
}
/** What a system's folder card shows: one of its colors, its face, a component and an icon. */
function systemMembers(): ReactNode[] {
  return [
    <span key="color" className="el-mosaic-paint" style={{ background: step("blue", 500).hex }} />,
    <span key="type" className="el-mosaic-mark el-typeface">Aa</span>,
    <span key="part" className="el-mosaic-mark"><Button size="lg">Button</Button></span>,
    <span key="icon" className="el-mosaic-mark"><SparkleIcon size={48} aria-hidden="true" /></span>,
  ];
}

/* --- The card ----------------------------------------------------------------------------------------------------- */

export interface ElementItem {
  id: string;
  kind: string;
  name: string;
  state: ElementState;
}

/** An item's picture, fact and code, from its kind's drawing. */
export function drawItem(item: ElementItem, context: DrawContext) {
  const drawing = DRAWINGS[item.kind]!;
  const state = { ...startOf(drawing, item.state), ...item.state };
  return { kind: KIND.get(item.kind)!, picture: drawing.picture(state, context), detail: drawing.detail(state), code: drawing.code(state), controls: controlsOf(drawing, state), state };
}
/** A set's tiles (a palette's colours, an icon set's icons, a face's glyphs), when its kind draws one; else undefined. */
export function setOf(item: ElementItem): SetTile[] | undefined {
  const drawing = DRAWINGS[item.kind];
  const tiles = drawing?.set?.({ ...startOf(drawing, item.state), ...item.state });
  return tiles?.length ? tiles : undefined;
}
/** The item drawn to fill a box of any size, when its kind draws so (an Illustrations figure); else undefined. */
export function fillOf(item: ElementItem, context: DrawContext): ReactNode {
  const drawing = DRAWINGS[item.kind];
  if (!drawing?.fill) return undefined;
  return drawing.fill({ ...startOf(drawing, item.state), ...item.state }, context) ?? undefined;
}
/** What an element's page puts on its stage when its kind draws more there than on a card (a document); else undefined. */
export function stageOf(item: ElementItem, context: DrawContext): ReactNode {
  const drawing = DRAWINGS[item.kind];
  if (!drawing?.stage) return undefined;
  return drawing.stage({ ...startOf(drawing, item.state), ...item.state }, context) ?? undefined;
}
/** Where a kind's state starts; with the element's own state, where that element's starts (a family tile's props). */
export const initialState = (kind: string, state: ElementState = {}): ElementState => {
  const drawing = DRAWINGS[kind];
  return drawing ? { ...startOf(drawing, state) } : {};
};

/**
 * One element in its card: the Design card for a drawing (paint, part, screen, phone), the Asset card for a picture or a
 * group. A cell kind is drawn in a card too when it stands alone (the Library's detail view, a folder of one icon), at
 * the Design card's whole multiple; in a sheet it is a cell (ElementCells).
 */
export function ElementCard({ item, context, label, detail, selected, onSelect, onOpen, large, groupOf, ratio, opens, whole }: {
  item: ElementItem; context: DrawContext; label?: ReactNode; detail?: ReactNode; selected?: boolean;
  onSelect?: () => void; onOpen?: (newTab: boolean) => void;
  /** The detail view's one card: the element at its true size in the Canvas's whole width. */
  large?: boolean;
  /** A folder's members, drawn small, for its mosaic (the Library's folder cards). */
  groupOf?: ReactNode[];
  /** The frame at its own shape (a gallery's Flow view, `shapeOf`): a picture is cropped to it; a drawing's frame takes it
   *  from the host's `--area-design-card-ratio`. Unset, the kind's size (square or 16:9). */
  ratio?: number;
  /** `onSelect` opens the element (a gallery's card, a link to its page) rather than choosing it: the card is a plain
   *  button, never a pressed toggle. */
  opens?: boolean;
  /** A part is seen whole, shrunk to fit, never held at 50% and cropped (Design card's `focus="whole"`): an element's
   *  variants, each beside its siblings (final pass, 2026-11-25). */
  whole?: boolean;
}) {
  const drawn = drawItem(item, context);
  if (groupOf?.length) drawn.picture = { type: "group", items: groupOf };
  // A Light or Dark variant draws in that mode: the card's ground and the drawing take it (Tile's scope).
  const scope = drawn.state.__theme ? { "data-area-theme": drawn.state.__theme } : undefined;
  const kind = drawn.kind;
  // `label={null}`: the frame alone, no caption (a gallery's Sheet view; owner, 2026-11-29: "no text below its just a
  // grid gallery"); the card is still named by its element's name.
  const captionless = label === null;
  const name = captionless ? null : label ?? item.name;
  // One fact: a value, a size, a count. A longer line (a figure's description) is not a fact and would push the name
  // out of the caption, so the card leaves it to the element's page and the list. `detail=""` leaves the name alone.
  const fact = captionless ? "" : detail ?? (drawn.detail.length > 24 ? "" : drawn.detail);
  const wide = kind.size === "wide" || (large && drawn.picture.type !== "phone" && drawn.picture.type !== "cell");
  // The card's name is its own name and fact, never the words of the live design drawn inside it.
  const named = name ?? item.name;
  const ariaLabel = typeof named === "string" ? (fact ? `${named}, ${fact}` : named) : undefined;
  const handlers = opens && onSelect
    ? { scope, onOpen: () => onSelect(), openOnClick: true, inert: true, "data-key": item.id, "data-name": item.name, "aria-label": ariaLabel }
    : { scope, selected, onSelect, onOpen: onOpen ? (how: { newTab: boolean }) => onOpen(how.newTab) : undefined, inert: true, "data-key": item.id, "data-name": item.name, "aria-label": ariaLabel };
  const picture = drawn.picture;
  if (picture.type === "image" || picture.type === "group") {
    return (
      <AssetCard {...CARD_SCOPE} container="basic" caption="outside" aspect={wide ? "screen" : "square"} interactive={Boolean(onSelect || onOpen)} selected={selected}
        name={name} actions={fact ? <span className="el-fact">{fact}</span> : undefined} headProps={{ className: "gallery-tile__caption" }} data-key={item.id}
        role={onSelect ? "button" : undefined} tabIndex={onSelect ? 0 : undefined} aria-pressed={onSelect && !opens ? selected : undefined} aria-label={onSelect ? ariaLabel : undefined}
        onClick={onSelect} onDoubleClick={onOpen ? event => onOpen(event.metaKey || event.ctrlKey) : undefined}
        onKeyDown={onSelect ? event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(); } } : undefined}
        badge={item.kind === "video" ? <Badge variant="plain" iconOnly icon={<PlayIcon />} aria-label="Video" /> : undefined}
        {...(picture.type === "group" ? { group: picture.items } : picture.src ? (ratio ? { media: picture.src, fit: "natural" as const, mediaRatio: ratio } : { media: picture.src, fit: picture.fit ?? "cover" }) : { children: <span className="el-placeholder"><FileImage size="lg" /></span> })}
        // A picture not (yet) there holds its own shape in Flow, so the card is the box its place was made for.
        {...(ratio && picture.type === "image" && !picture.src ? { frameProps: { style: { aspectRatio: String(ratio) } } } : {})} />
    );
  }
  const value = fact ? <span className="el-fact">{fact}</span> : null;
  if (picture.type === "paint") {
    return <Tile {...handlers} span="wide" stage="none" design="color" shape={wide ? "wide" : "square"} label={name} paint={{ background: picture.color, color: picture.ink, image: picture.image }} detail={value} />;
  }
  if (picture.type === "screen") {
    return <Tile {...handlers} span="wide" stage="screen" design="screen" label={name} detail={value}>{picture.node}</Tile>;
  }
  if (picture.type === "phone") {
    return <Tile {...handlers} span="wide" stage="center" design="phone" shape="square" label={name} detail={value}>{picture.node}</Tile>;
  }
  if (picture.type === "cell") {
    return <Tile {...handlers} span="wide" stage="center" design="icon" shape="square" label={name} detail={value}>{picture.large}</Tile>;
  }
  return <Tile {...handlers} span="wide" stage="center" design="part" focus={whole ? "whole" : picture.focus} shape={wide ? "wide" : "square"} label={name} detail={value}>{picture.node}</Tile>;
}

/**
 * A kind's own shape, width over height (the Library's Flow and Plain views; owner, 2026-11-25: "there are so many ways to
 * show individual things"): a photo at a photo's ratio, a phone tall, a screen or a video 16:9, a document as a page, a
 * colour square. Read from the kind and the picture's type only, so every card's size is known before it mounts.
 */
const NATURAL: Record<string, number> = {
  photo: 4 / 5, render: 1, illustration: 290 / 322, poster: 1 / Math.SQRT2, social: 1, ad: 1200 / 628, mockup: 4 / 3, link: 16 / 9, video: 16 / 9,
  ramp: 2, palette: 2, "type-style": 2, "type-ramp": 1, typeface: 1, logo: 4 / 3, "app-icon": 1, component: 4 / 3, chart: 4 / 3, grid: 4 / 3, material: 4 / 3,
  corner: 4 / 3, elevation: 4 / 3, stroke: 4 / 3, spacing: 1, motion: 1, copy: 4 / 3, print: 85 / 55, flow: 16 / 9, slide: 16 / 9,
};
/** A page's ratio: a document, an email, a kit's panel. */
const PAGE = 3 / 4; /* pick: a page held upright, between A4 (0.71) and a letter (0.77) */
/** A phone standing whole (Design card's phone rule, 60% of the width from the top): 390 × 844 at 0.6 is 1.3 widths tall. */
const PHONE = 0.7; /* pick: the phone whole with its top margin under it */
export type Shape = { type: Picture["type"]; ratio: number };
/** An element's own ratio when its state names one ("9/16", "1.5"): a picture whose shape the catalog knows. */
const ratioOf = (value: string | undefined) => {
  if (!value) return undefined;
  const [w, h] = value.split("/").map(Number);
  const ratio = h ? w! / h : w;
  return ratio && Number.isFinite(ratio) && ratio > 0 ? ratio : undefined;
};
const shapes = new WeakMap<DrawContext, WeakMap<ElementItem, Shape>>();
export function shapeOf(item: ElementItem, context: DrawContext): Shape {
  let cache = shapes.get(context);
  if (!cache) shapes.set(context, cache = new WeakMap());
  const known = cache.get(item);
  if (known) return known;
  const drawing = DRAWINGS[item.kind];
  const picture = drawing ? drawing.picture({ ...startOf(drawing, item.state), ...item.state }, context) : { type: "part" as const, node: null };
  const ratio = picture.type === "paint" || picture.type === "group" || picture.type === "cell" ? 1
    : picture.type === "screen" ? 16 / 9
    : picture.type === "phone" ? PHONE
    : picture.type === "image" ? (item.kind === "video" ? 16 / 9 : ratioOf(item.state.ratio) ?? picture.ratio ?? NATURAL[item.kind] ?? 1)
    : picture.type === "part" && picture.focus === "top" ? PAGE
    : NATURAL[item.kind] ?? (KIND.get(item.kind)?.size === "wide" ? 16 / 9 : 1);
  const shape = { type: picture.type, ratio };
  cache.set(item, shape);
  return shape;
}

/**
 * One element alone, with no card (the Library's Plain view and a list row's picture): a colour as a swatch, a picture as
 * the picture, a mark as the mark, a drawing on the page (Design card, bare) and whole. It fills the box its host gives it.
 */
export function ElementFigure({ item, context }: { item: ElementItem; context: DrawContext }) {
  const drawing = DRAWINGS[item.kind];
  if (!drawing) return null;
  const state = { ...startOf(drawing, item.state), ...item.state };
  const picture = drawing.picture(state, context);
  const scope = state.__theme ? { "data-area-theme": state.__theme } : undefined;
  switch (picture.type) {
    case "paint": return <span className="el-figure el-figure--paint" style={{ background: picture.color, backgroundImage: picture.image }} />;
    case "image": return (
      <span className="el-figure el-figure--image">
        {picture.src ? <img src={picture.src} alt="" loading="lazy" decoding="async" draggable={false} /> : <FileImage size="lg" />}
        {item.kind === "video" ? <span className="el-figure__play"><PlayIcon size={16} aria-hidden="true" /></span> : null}
      </span>
    );
    case "group": return (
      <span className="el-figure el-figure--group">
        {picture.items.slice(0, 4).map((member, index) => <span key={index}>{typeof member === "string" ? <img src={member} alt="" loading="lazy" draggable={false} /> : member}</span>)}
      </span>
    );
    case "cell": return <span className="el-figure el-figure--mark">{picture.large}</span>;
    case "screen": return <Tile bare inert scope={scope} span="wide" stage="screen" design="screen" label={null} detail={null}>{picture.node}</Tile>;
    case "phone": return <Tile bare inert scope={scope} span="wide" stage="center" design="phone" shape="square" label={null} detail={null}>{picture.node}</Tile>;
    default: return <Tile bare inert scope={scope} span="wide" stage="center" design="part" focus={picture.focus} shape="square" label={null} detail={null}>{picture.node}</Tile>;
  }
}

/** A sheet of cells (icons, glyphs, emoji): the one small container, 64 square, named on hover. */
export function ElementCells({ label, value, onChoose, onOpen, items, context, size = 20, cell = 64 }: {
  label: string; value: string | null; onChoose: (id: string) => void; onOpen?: (id: string, newTab: boolean) => void; items: readonly ElementItem[]; context: DrawContext;
  /** The mark's size and the cell's side (a gallery's Small, Medium and Large). */
  size?: number; cell?: number;
}) {
  return (
    <GlyphSheet grid label={label} value={value} onChoose={onChoose} onOpen={onOpen} size={size} cell={cell}>
      <GlyphGrid>
        {items.map(item => {
          const drawn = drawItem(item, context);
          const picture = drawn.picture;
          if (picture.type !== "cell") return null;
          return <GlyphCell key={item.id} value={item.id} label={item.name} card={() => ({ name: item.name, meta: `${drawn.kind.name} · ${drawn.detail}`, preview: picture.large })}>{picture.node}</GlyphCell>;
        })}
      </GlyphGrid>
    </GlyphSheet>
  );
}

/** Every kind's own example, for the kit: one item a kind, named after the kind. */
export const KIT_ITEMS: readonly ElementItem[] = [...KIND.values()].map((kind: ElementKind) => ({ id: `kit-${kind.id}`, kind: kind.id, name: kind.name, state: {} }));
/** The cells the kit's sheets show beside the kind's own: a row of icons, a face's letters and a few symbols. */
export const KIT_CELLS: readonly ElementItem[] = [
  ...ICON_NAMES.slice(0, 16).map(icon => ({ id: `kit-icon-${icon}`, kind: "icon", name: icon[0]!.toUpperCase() + icon.slice(1), state: { icon } })),
  ..."AaBbGgQq&?".split("").map(char => ({ id: `kit-glyph-${char.codePointAt(0)}`, kind: "glyph", name: char, state: { char } })),
  ..."✦★✓→".split("").map(char => ({ id: `kit-emoji-${char.codePointAt(0)}`, kind: "emoji", name: char, state: { char } })),
];
