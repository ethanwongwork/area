/**
 * An element's page (plan decision 8; owner, 2026-11-25: "allow each item or thing to be iterated on, isolated in view so
 * you can see something in context, up close, in full view, and if its a button, you can interact with it"):
 *
 *   the bar      what it is now: In system or In progress, which sub-element the stage shows, what changed, and what
 *                can be done (Keep, Keep as alternate, Reset; Make current, Bring back; Add to system), with the
 *                stage's own light or dark
 *   the stage    Isolated: the element alone, live, at true size (a screen fitted), zoomed by the View menu or + − ⇧0 ⇧1;
 *                In context: inside a real screen that uses it, its instances outlined, changed live with it;
 *                Code: what it is kept as, with its file's path
 *   under it     its variants, alternates and versions (library-parts.tsx `SubStrip`), then its files
 *
 * Full view (`elementView.full`) leaves the stage alone in the Canvas. Each part reads only its own slices of the store.
 */
import { ChangedMark } from "./changed-mark.tsx";
import { Component, cloneElement, createElement, isValidElement, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { Badge, Button, Code as InlineCode, CodeBlock, Count, Menu, MenuItem, MenuLabel, MenuSeparator, Nav, NavItem, Select, Table, TableCell, TableHeaderCell, Tabs, Toolbar, Tooltip, useToaster } from "@area/react";
import { AddIcon, ArrowLeftIcon, CheckIcon, ChevronDownIcon, CollapseIcon, CopyIcon, ExpandIcon, FolderAddIcon, FolderIcon, LayersIcon, MoonIcon, MoreHorizontalIcon, SearchIcon, SettingsIcon, SunIcon } from "@area/icons";
import { MANIFESTS } from "@area/styles/manifest";
// @ts-expect-error — the highlighter is authored in JavaScript.
import { highlight } from "../content/highlight.mjs";
import { Stage as FrameStage } from "../stage.tsx";
import { FEED_CODE, FEED_TABLE, STATUS } from "../tile.tsx";
import { morph } from "../morph.ts";
import { feedScale } from "../app-scale.ts";
import { drawItem, initialState, stageOf, type DrawContext, type ElementItem, type ElementState, type Picture } from "../element-kit.tsx";
import { KIND, SOURCES, SUBS, type SubId } from "../element-kinds.ts";
import { AddFileButton, FileRows, SubStrip, type SubEntries, type SubEntry } from "../library-parts.tsx";
import { PATTERNS } from "../pages/examples.tsx";
import { factsOf, stackOf, typefaceOf } from "../pages/typefaces.tsx";
import { SCALES, TYPE_ROLES } from "../tokens.ts";
import { stepAt } from "./area-drawings.tsx";
import { TOKEN_BY_NAME } from "../token-catalog.ts";
import { familyOf } from "./area-build.ts";
import { AREA_ROOT, element, folder, isWithin, locationOf, nameOf, parentOf, pathOf } from "./catalog.ts";
import { DISCOVER_ROOT } from "./catalog-discover.ts";
import { addedTo, FolderRows, useAddTo } from "./discover.tsx";
import { useDraw } from "./draw.tsx";
import { useAfterPaint } from "./shown.tsx";
import { CodeBody, DocsBody, familyOfElement, InfoBody, LayersBody, shownVariant } from "./element-facts.tsx";
import type { LibraryElement } from "./model.ts";
import {
  alternatesOf, filesOf, go, itemOf, keep, keepAsAlternate, makeCurrent, moveTo, reset, setElementView, statusOf,
  shallow, useLibrary, versionsOf, type LibraryState,
} from "./store.ts";

/* --- Sub-elements ------------------------------------------------------------------------------------------------- */

/** A family tile's label is "Group / Value" ("Size / Large"); its group is the axis it shows. */
const splitLabel = (name: string): { group?: string; name: string } => {
  const at = name.indexOf(" / ");
  return at < 0 ? { name } : { group: name.slice(0, at), name: name.slice(at + 3) };
};

/** Each variant's state: the catalog's own variants when it lists them, else from the kind's variant names. */
export function variantsOf(base: LibraryElement, state: ElementState): SubEntry[] {
  if (base.variants?.length) {
    let found = false;
    const grouped = base.variants.some(seed => seed.name.includes(" / "));
    return base.variants.map((seed, index) => {
      const current = !found && Object.entries(seed.state).every(([key, value]) => (state[key] ?? "") === value);
      if (current) found = true;
      const label = splitLabel(seed.name);
      return { id: `${base.id}:variant:${index}`, name: label.name, group: grouped ? label.group ?? "Default" : undefined, state: { ...state, ...seed.state }, current };
    });
  }
  const kind = KIND.get(base.kind)!;
  const forName = (name: string): ElementState => {
    const lower = name.toLowerCase();
    if (lower === "light" || lower === "dark") return { __theme: lower };
    if (base.kind === "component") return { size: ({ small: "sm", medium: "md", large: "lg" } as Record<string, string>)[lower] ?? state.size! };
    if (base.kind === "logo") return lower === "on dark" ? { __theme: "dark" } : lower === "one color" ? { tone: "ink" } : { layout: lower };
    if (base.kind === "typeface") return lower === "italic" ? { style: "italic" } : { weight: ({ regular: "400", medium: "500", bold: "700" } as Record<string, string>)[lower] ?? "400" };
    if (base.kind === "app-icon" && lower === "tinted") return { hue: "neutral" };
    return {};
  };
  // The first variant the element's state already matches is the current one.
  let found = false;
  return kind.variants.map(name => {
    const own = forName(name);
    const current = !found && Object.keys(own).length > 0 && Object.entries(own).every(([key, value]) => (state[key] ?? "") === value);
    if (current) found = true;
    return { id: `${base.id}:variant:${name}`, name, state: { ...state, ...own }, current };
  });
}

/** The element's sub-elements as the strip shows them; the same object until one of them changes. */
function useSubs(id: string, item: ElementItem): SubEntries {
  const alternates = useLibrary(s => alternatesOf(id, s));
  const versions = useLibrary(s => versionsOf(id, s));
  const base = element(id)!;
  return useMemo(() => ({
    variants: variantsOf(base, item.state),
    alternates,
    versions: [{ id: `${id}:now`, name: "Now", state: item.state, current: true }, ...versions],
  }), [base, id, item.state, alternates, versions]);
}

const findSub = (subs: SubEntries, id: string | null) => id ? [...subs.variants, ...subs.alternates, ...subs.versions].find(sub => sub.id === id) : undefined;
const tabOfSub = (subs: SubEntries, id: string): SubId | undefined => (["variants", "alternates", "versions"] as const).find(tab => subs[tab].some(sub => sub.id === id));

/* --- What changed ------------------------------------------------------------------------------------------------- */

/** The state the catalog gives an element (what Reset after Keep never reaches, and what In context finds). */
const startOf = (base: LibraryElement): ElementState => ({ ...initialState(base.kind, base.state), ...base.state });
/** A state key as words: "prop.fullWidth" → "full width". */
const keyWords = (key: string) => key.replace(/^prop\./, "").replace(/([a-z])([A-Z])/g, "$1 $2").replaceAll(/[-_]/g, " ").toLowerCase();
/** "Changed variant and size": the unkept changes, named by their controls' labels where the drawing has them. */
function changedWords(item: ElementItem, changes: ElementState, context: DrawContext): string {
  const controls = drawItem(item, context).controls;
  const names = Object.keys(changes).map(key => (controls.find(control => control.key === key)?.label ?? keyWords(key)).toLowerCase());
  const unique = [...new Set(names)];
  const list = unique.length <= 1 ? unique.join("") : `${unique.slice(0, -1).join(", ")} and ${unique.at(-1)}`;
  return `Changed ${list}`;
}

/* --- In context: which screen, which instances, what follows a change --------------------------------------------- */

type Pattern = (typeof PATTERNS)[number];
const DESKTOP = 1440; /* pick: examples.tsx's desktop width */
const widthOfPattern = (entry: Pattern) => "width" in entry ? entry.width : DESKTOP;

/** Where an element is seen in use: the screens that can show it, how its instances are found in one, and what a change
 *  does to them while it is unkept or kept. */
interface ContextPlan {
  /** Screens to choose from (the first is shown); empty when the context is composed. */
  screens: readonly Pattern[];
  /** A small composed context (a nav and a toolbar for an icon, a header for a logo), when no screen is the place. */
  composed?: (item: ElementItem, context: DrawContext) => ReactNode;
  /** The composed context's name and its width at true size (it fits the stage as a screen does). */
  place?: string;
  width?: number;
  /** Its instances in the drawn screen; undefined when they can't be traced (the screen shows without marks). */
  find?: (root: HTMLElement) => Element[];
  /** Applies the element's change to its instances; answers how to take it back. */
  preview?: (instances: Element[], root: HTMLElement) => (() => void) | void;
  /** Set on the screen's holder (a face's stack). */
  scope?: CSSProperties;
  /** What the marks are, after the count ("3 buttons"). */
  noun: string;
}

/** The screens in the order a reader best sees one thing in: desktop screens before the phone, the fewest families first
 *  (a settings page before a dashboard). */
const BY_FOCUS = [...PATTERNS].sort((a, b) => Number("bare" in a) - Number("bare" in b) || a.families.length - b.families.length);
/** Screens for a token: the ones with the most paint first. */
const FOR_TOKENS = ["analytics", "settings", "workspace", "product-docs", "product-chat", "product-editor", "product-assistant", "abstract-board", "mobile", "chat"]
  .map(id => PATTERNS.find(entry => entry.id === id)).filter((entry): entry is Pattern => Boolean(entry));

/** Every element under `root` (itself left out), a bounded number so a huge screen can't stall a change. */
const everyElement = (root: HTMLElement) => [...root.querySelectorAll("*")].slice(0, 6000);
const hasOwnText = (node: Element) => [...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE && child.textContent!.trim());

/** What a CSS value resolves to in this screen's scope: a probe painted with it, read back, removed. */
function probe(root: HTMLElement, property: string, value: string): string {
  const span = document.createElement("span");
  span.style.setProperty(property, value);
  span.style.position = "absolute";
  span.style.visibility = "hidden";
  if (property === "border-top-color") span.style.borderTop = `1px solid ${value}`;
  root.append(span);
  const resolved = getComputedStyle(span).getPropertyValue(property);
  span.remove();
  return resolved;
}

/** A computed color as RGBA bytes, however the engine writes it (rgb(), color(srgb …), oklab() from a color-mix): drawn
 *  on a one-pixel canvas and read back. Cached, so a screen of thousands of parts reads a few dozen distinct colors. */
const rgbaCache = new Map<string, number>();
let pixel: CanvasRenderingContext2D | null = null;
function rgbaOf(color: string): number {
  let value = rgbaCache.get(color);
  if (value !== undefined) return value;
  pixel ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  if (!pixel) return -1;
  pixel.clearRect(0, 0, 1, 1);
  pixel.fillStyle = "rgba(0, 0, 0, 0)";
  pixel.fillStyle = color;
  pixel.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
  value = a! < 8 ? -1 : (r! << 16) | (g! << 8) | b!;
  rgbaCache.set(color, value);
  return value;
}
/** Two colors equal within a step a channel (a color-mix rounds). */
const near = (a: number, b: number) => a >= 0 && b >= 0 && [16, 8, 0].every(shift => Math.abs(((a >> shift) & 255) - ((b >> shift) & 255)) <= 2);

type Paint = "background-color" | "border-color" | "color" | "fill" | "stroke";
/** Parts painted with a color: a fill, an edge, the ink of their own words, or a drawing's fill or line. */
function paintedWith(root: HTMLElement, value: string): Array<{ node: Element; property: Paint }> {
  const want = rgbaOf(probe(root, "background-color", value));
  if (want < 0) return [];
  const out: Array<{ node: Element; property: Paint }> = [];
  for (const node of everyElement(root)) {
    const style = getComputedStyle(node);
    if (near(rgbaOf(style.backgroundColor), want)) out.push({ node, property: "background-color" });
    else if (parseFloat(style.borderTopWidth) > 0 && near(rgbaOf(style.borderTopColor), want)) out.push({ node, property: "border-color" });
    else if (node instanceof SVGElement && style.fill !== "none" && !(node instanceof SVGSVGElement) && near(rgbaOf(style.fill), want)) out.push({ node, property: "fill" });
    else if (node instanceof SVGElement && style.stroke !== "none" && !(node instanceof SVGSVGElement) && near(rgbaOf(style.stroke), want)) out.push({ node, property: "stroke" });
    else if (hasOwnText(node) && near(rgbaOf(style.color), want)) out.push({ node, property: "color" });
  }
  return out;
}

/** The manifest of a family's component, and its axes (variant, tone, size…) and flags (pill, full width…). */
const manifestOf = (key: string | undefined) => key ? (MANIFESTS as unknown as Record<string, { block: string; variants: Record<string, readonly string[]>; booleans?: readonly string[] }>)[key] : undefined;
const kebab = (name: string) => name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);

/**
 * A change to a component's props shown on its instances: each changed axis swaps the instance's modifier class for the
 * new value's, each changed flag adds or drops its class, as the component's own variants function writes them
 * (@area/react variants.ts). Words (a label) are each instance's own and stay. A re-render that writes the class back
 * is answered at once, so the change holds while the screen is used.
 */
function previewClasses(block: string, axes: Record<string, readonly string[]>, flags: readonly string[], changed: Record<string, string>) {
  const swaps: Array<{ remove: string[]; add?: string }> = [];
  for (const [prop, value] of Object.entries(changed)) {
    const axis = axes[prop];
    if (axis) { if (axis.includes(value)) swaps.push({ remove: axis.map(entry => `${block}--${entry}`), add: `${block}--${value}` }); continue; }
    const flag = kebab(prop);
    if (flags.includes(flag)) swaps.push(value === "true" ? { remove: [], add: `${block}--${flag}` } : { remove: [`${block}--${flag}`] });
  }
  if (!swaps.length) return undefined;
  return (instances: Element[]) => {
    const before = new Map(instances.map(node => [node, node.className]));
    const apply = (node: Element) => {
      for (const swap of swaps) {
        if (swap.add && node.classList.contains(swap.add) && swap.remove.every(name => name === swap.add || !node.classList.contains(name))) continue;
        node.classList.remove(...swap.remove);
        if (swap.add) node.classList.add(swap.add);
      }
    };
    instances.forEach(apply);
    const observer = new MutationObserver(records => { for (const record of records) if (before.has(record.target as Element)) apply(record.target as Element); });
    for (const node of instances) observer.observe(node, { attributes: true, attributeFilter: ["class"] });
    return () => {
      observer.disconnect();
      for (const [node, name] of before) if (node.isConnected) node.className = name;
    };
  };
}

/** A token's paint in its scope's terms, for the color kinds: the step's own token, a role or a series. */
const colorTokenOf = (state: ElementState) => state.token ?? (state.hue && state.level ? `--area-${state.hue}-${state.level}` : undefined);
const hexOf = (hue: string, level: string) => stepAt(hue, Number(level)).hex;

function contextOf(id: string, item: ElementItem): ContextPlan | null {
  const base = element(id);
  if (!base) return null;
  const start = startOf(base);
  const now = item.state;
  switch (item.kind) {
    case "component": {
      const family = start.family ? familyOf(start.family) : undefined;
      const manifest = manifestOf(family ? family.manifest : "button");
      const name = family?.name ?? "Button";
      const screens = BY_FOCUS.filter(entry => (entry.families as readonly string[]).includes(name));
      if (!manifest || !screens.length) return null;
      // A family's props are `prop.<name>`; the sample Button names its own.
      const changed: Record<string, string> = {};
      for (const [key, value] of Object.entries(now)) {
        if (value === start[key]) continue;
        const prop = family ? (key.startsWith("prop.") ? key.slice(5) : null) : (["variant", "tone", "size"].includes(key) ? key : null);
        if (prop) changed[prop] = family ? value : prop === "tone" && value === "action" ? "neutral" : value;
      }
      const preview = previewClasses(manifest.block, manifest.variants, manifest.booleans ?? [], changed);
      return { screens, find: root => [...root.querySelectorAll(`.${manifest.block}`)], preview, noun: name.toLowerCase() };
    }
    case "color": case "ramp": case "palette": {
      if (item.kind === "palette") return { screens: FOR_TOKENS, noun: "" };
      const tokens = item.kind === "ramp" ? (SCALES.find(scale => scale.id === start.hue)?.steps ?? []).map(step => step.hex) : [colorTokenOf(start)!];
      const startHex = !start.token && start.hue && start.level ? hexOf(start.hue, start.level) : undefined;
      const nowHex = !now.token && now.hue && now.level ? hexOf(now.hue, now.level) : undefined;
      let painted: Array<{ node: Element; property: string }> = [];
      return {
        screens: FOR_TOKENS,
        // A scale's steps are their hex; a role or a series is its token, resolved in the screen's own scope.
        find: root => { painted = tokens.flatMap(token => paintedWith(root, startHex ?? (token.startsWith("--") ? `var(${token})` : token))); return painted.map(entry => entry.node); },
        // A step changed (hue or level) repaints the parts that painted with it.
        preview: item.kind === "color" && startHex && nowHex && startHex !== nowHex ? () => {
          const touched = painted.map(({ node, property }) => { const style = (node as HTMLElement).style; const was = style.getPropertyValue(property); style.setProperty(property, nowHex); return () => style.setProperty(property, was); });
          return () => touched.forEach(undo => undo());
        } : undefined,
        noun: "parts",
      };
    }
    case "type-style": {
      const role = TYPE_ROLES.find(entry => entry.id === now.role);
      if (!role) return null;
      const size = `var(--area-${role.group}-${role.step}-size)`, leading = `var(--area-${role.group}-${role.step}-leading)`;
      return {
        screens: FOR_TOKENS,
        find: root => {
          const wantSize = probe(root, "font-size", size), wantLeading = probe(root, "line-height", leading);
          return everyElement(root).filter(node => { if (!hasOwnText(node)) return false; const style = getComputedStyle(node); return style.fontSize === wantSize && style.lineHeight === wantLeading; });
        },
        noun: "texts",
      };
    }
    case "typeface": {
      const face = typefaceOf(now.face);
      if (!face) return null;
      const stack = stackOf(face, factsOf(face, undefined));
      return { screens: FOR_TOKENS, scope: { ["--area-font-sans" as string]: stack, fontFamily: stack }, noun: "" };
    }
    case "corner": case "elevation": case "stroke": case "spacing": {
      const token = now.token;
      const measure = token ? TOKEN_BY_NAME.get(token)?.measure : undefined;
      const property = item.kind === "corner" ? "border-top-left-radius" : item.kind === "elevation" && /shadow/.test(token ?? "") ? "box-shadow"
        : item.kind === "stroke" && measure === "color" ? "border-top-color" : undefined;
      if (!token || !property) return { screens: FOR_TOKENS, noun: "" };
      return {
        screens: FOR_TOKENS,
        find: root => {
          const want = probe(root, property, `var(${token})`);
          if (!want || want === "none" || want === "0px") return [];
          return everyElement(root).filter(node => {
            const style = getComputedStyle(node);
            if (property === "border-top-color") return parseFloat(style.borderTopWidth) > 0 && near(rgbaOf(style.borderTopColor), rgbaOf(want));
            return style.getPropertyValue(property) === want;
          });
        },
        noun: "parts",
      };
    }
    case "icon": return { screens: [], place: "Nav and toolbar", width: 320 /* spec: .el-context-kit, border-box */, composed: (live, context) => <IconContext item={live} context={context} />, find: root => [...root.querySelectorAll("[data-el-instance]")], noun: "uses" };
    case "logo": return { screens: [], place: "Header", width: 768 /* spec: .el-context-kit--header, border-box */, composed: (live, context) => <LogoContext item={live} context={context} />, find: root => [...root.querySelectorAll("[data-el-instance]")], noun: "uses" };
    default: return null;
  }
}

/** An icon where icons live: a nav's rows and a toolbar's buttons, the icon in one of each. */
function IconContext({ item, context }: { item: ElementItem; context: DrawContext }) {
  const picture = drawItem(item, context).picture;
  const mark = picture.type === "cell" && isValidElement(picture.node) ? cloneElement(picture.node as ReactElement<Record<string, unknown>>, { size: undefined, "data-el-instance": "" }) : null;
  return (
    <div className="el-context-kit">
      <Nav aria-label="Item one" className="el-context-kit__nav">
        <NavItem href="#" icon={<LayersIcon />} onClick={event => event.preventDefault()}>Item one</NavItem>
        <NavItem href="#" icon={mark} current onClick={event => event.preventDefault()}>{item.name}</NavItem>
        <NavItem href="#" icon={<FolderIcon />} onClick={event => event.preventDefault()}>Item two</NavItem>
        <NavItem href="#" icon={<SettingsIcon />} onClick={event => event.preventDefault()}>Item three</NavItem>
      </Nav>
      <Toolbar aria-label="Actions">
        <Button variant="ghost" tone="neutral" size="sm" iconOnly icon={<SearchIcon />} aria-label="Search" />
        <Button variant="ghost" tone="neutral" size="sm" iconOnly icon={mark} aria-label={item.name} />
        <Button variant="ghost" tone="neutral" size="sm" iconOnly icon={<AddIcon />} aria-label="Add" />
        <Button variant="soft" tone="neutral" size="sm" icon={mark}>{item.name}</Button>
      </Toolbar>
    </div>
  );
}

/** A logo where a logo lives: a site's header, before its links and its action. */
function LogoContext({ item, context }: { item: ElementItem; context: DrawContext }) {
  const picture = drawItem(item, context).picture;
  return (
    <div className="el-context-kit el-context-kit--header">
      <span data-el-instance="" className="el-context-kit__logo">{picture.type === "part" ? picture.node : null}</span>
      <Nav aria-label="Item one" orientation="horizontal" className="el-context-kit__links">
        <NavItem href="#" current onClick={event => event.preventDefault()}>Item one</NavItem>
        <NavItem href="#" onClick={event => event.preventDefault()}>Item two</NavItem>
        <NavItem href="#" onClick={event => event.preventDefault()}>Item three</NavItem>
      </Nav>
      <Button size="sm">Action</Button>
    </div>
  );
}

/** One screen failing to render says so in its place instead of taking the page down. */
class Boundary extends Component<{ children: ReactNode }, { error?: Error }> {
  override state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) { return { error }; }
  override render() { return this.state.error ? <p className="el-stage__note">This screen couldn't be drawn: {this.state.error.message}</p> : this.props.children; }
}

/* --- Zoom --------------------------------------------------------------------------------------------------------- */

const STEPS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4];
/** The room the stage's view has for what it shows (its width less its margins), followed as the Canvas resizes. */
function useRoom(ref: React.RefObject<HTMLElement | null>) {
  const [room, setRoom] = useState(0);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setRoom(node.clientWidth - 2 * 32 /* spec: .studio-stage__view's 32 sides */ - 2);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return room;
}
/** The scale the stage draws at: fitted to the room (never past true size), or the zoom chosen. */
function useScale(width: number | undefined, room: number) {
  const zoom = useLibrary(s => s.elementView.zoom);
  const fit = useLibrary(s => s.elementView.fit);
  if (!fit) return zoom;
  return width && room > 0 ? Math.min(1, room / width) : 1;
}

/** + and − step the zoom, ⇧0 is 100%, ⇧1 fits, as the design viewer's keys; never while a field or a menu has focus. */
function useZoomKeys(scale: number, enabled: boolean) {
  const current = useRef(scale);
  current.current = scale;
  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("input, textarea, select, [contenteditable], [role='menu'], [role='listbox'], [role='dialog'], dialog")) return;
      const at = current.current;
      if (event.key === "+" || event.key === "=") setElementView({ zoom: STEPS.find(step => step > at + 0.001) ?? STEPS.at(-1)! });
      else if (event.key === "-" || event.key === "_") setElementView({ zoom: [...STEPS].reverse().find(step => step < at - 0.001) ?? STEPS[0]! });
      else if (event.shiftKey && (event.key === ")" || event.code === "Digit0")) setElementView({ zoom: 1 });
      else if (event.shiftKey && (event.key === "!" || event.code === "Digit1")) setElementView({ fit: true });
      else return;
      event.preventDefault();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [enabled]);
}

/* --- The stage ---------------------------------------------------------------------------------------------------- */

/** How wide what the picture shows is at true size, when it has a width of its own (a screen, a phone). */
function naturalWidth(item: ElementItem, picture: Picture): number | undefined {
  if (picture.type === "screen") { const entry = PATTERNS.find(p => p.id === item.state.pattern); return entry ? widthOfPattern(entry) : DESKTOP; }
  if (picture.type === "phone") { const entry = PATTERNS.find(p => p.id === item.state.pattern); return entry ? widthOfPattern(entry) : 390; /* spec: examples.tsx mobile width */ }
  return undefined;
}

/** The picture as itself, live: a component that presses, a field that takes text, a screen that can be used. */
function Live({ item, picture, scale }: { item: ElementItem; picture: Picture; scale: number }) {
  const zoom: CSSProperties = { zoom: scale };
  switch (picture.type) {
    case "paint":
      return (
        <div className="el-stage__thing" style={zoom}>
          <div className="el-swatch" style={{ backgroundColor: picture.color, backgroundImage: picture.image, color: picture.ink }}>
            <span className="el-swatch__name">{item.name}</span>
          </div>
        </div>
      );
    case "image":
      return picture.src ? <div className="el-stage__thing" style={zoom}><img className="el-stage__image" src={picture.src} alt={item.name} /></div> : <p className="el-stage__note">No picture yet.</p>;
    case "group":
      return (
        <div className="el-stage__thing el-stage__group" style={zoom}>
          {picture.items.map((entry, index) => typeof entry === "string" ? <img key={index} src={entry} alt="" /> : <span key={index} className="el-stage__member">{entry}</span>)}
        </div>
      );
    case "cell": return <div className="el-stage__thing" style={zoom}>{picture.large}</div>;
    case "screen": {
      const width = naturalWidth(item, picture)!;
      const fromPattern = Boolean(item.state.pattern);
      return <div className="el-stage__thing el-stage__screen" style={{ ...zoom, inlineSize: width, aspectRatio: fromPattern ? undefined : "16 / 9" }}>{picture.node}</div>;
    }
    case "phone": return <div className="el-stage__thing" style={{ ...zoom, inlineSize: naturalWidth(item, picture) }}>{picture.node}</div>;
    case "part": return <div className="el-stage__thing" style={zoom}>{picture.node}</div>;
  }
}

/** The stage's own ground: the app's light or dark, or the other, for the stage alone. */
const themeOf = (context: DrawContext, flipped: boolean) => flipped ? (context.theme === "dark" ? "light" : "dark") : context.theme;

/** Isolated: the element (or the sub-element shown) alone on the stage. */
function Isolated({ staged, label, context, room: whole, width, onWidth, onScale }: { staged: ElementItem; label: ReactNode; context: DrawContext; room: number; width: number | null; onWidth: (width: number | null) => void; onScale: (scale: number) => void }) {
  const picture = useMemo(() => drawItem(staged, context).picture, [staged, context]);
  // A kind that draws more on its page than on its card (a document, read whole) puts that on the stage instead.
  const own = useMemo(() => stageOf(staged, context), [staged, context]);
  // A stage narrowed to a width (a preset or its edge) fits what it shows to that width.
  const room = width === null ? whole : Math.min(whole, width - 2 * 32 - 2);
  const scale = useScale(own ? undefined : naturalWidth(staged, picture), room);
  useZoomKeys(scale, true);
  useEffect(() => onScale(scale), [scale, onScale]);
  return (
    <FrameStage label={label} zoom="1" replays={0} width={width} onWidthChange={onWidth}>
      {own ? <div className="el-stage__thing" style={{ zoom: scale }}>{own}</div> : <Live item={staged} picture={picture} scale={scale} />}
    </FrameStage>
  );
}

/** The outlines over a context's instances, placed from their boxes and kept in step as the screen changes. */
function useMarks(root: React.RefObject<HTMLDivElement | null>, layer: React.RefObject<HTMLDivElement | null>, plan: ContextPlan | null, key: string) {
  const [count, setCount] = useState<number | null>(null);
  useLayoutEffect(() => {
    const host = root.current, marks = layer.current;
    setCount(null);
    if (!host || !marks || !plan) return;
    let frame = 0, instances: Element[] = [], undo: (() => void) | void;
    const draw = () => {
      frame = 0;
      const origin = marks.getBoundingClientRect();
      const boxes = instances.filter(node => node.isConnected).map(node => node.getBoundingClientRect()).filter(box => box.width > 0 && box.height > 0).slice(0, 120);
      marks.replaceChildren(...boxes.map(box => {
        const mark = document.createElement("span");
        mark.className = "el-context__mark";
        mark.style.cssText = `inset-inline-start:${box.left - origin.left}px;inset-block-start:${box.top - origin.top}px;inline-size:${box.width}px;block-size:${box.height}px`;
        return mark;
      }));
    };
    const later = () => { if (!frame) frame = requestAnimationFrame(draw); };
    // Find, change and mark; again when the screen adds or drops parts (a list drawn late, a menu opened).
    let finding = 0, finds = 0;
    const find = () => {
      finding = 0;
      undo?.();
      instances = plan.find ? plan.find(host) : [];
      undo = plan.preview?.(instances, host);
      setCount(plan.find ? instances.length : null);
      draw();
    };
    const findLater = () => { if (!finding && finds++ < 40) finding = window.setTimeout(find, 120); };
    const start = requestAnimationFrame(find);
    const resize = new ResizeObserver(later);
    resize.observe(host);
    const mutate = new MutationObserver(records => {
      if (records.some(record => record.type === "childList" && [...record.addedNodes, ...record.removedNodes].some(node => node instanceof Element && !node.matches("span[style*='visibility: hidden']")))) findLater();
      else later();
    });
    mutate.observe(host, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "style", "open", "aria-expanded"] });
    host.addEventListener("transitionend", later, true);
    return () => { cancelAnimationFrame(start); cancelAnimationFrame(frame); clearTimeout(finding); resize.disconnect(); mutate.disconnect(); host.removeEventListener("transitionend", later, true); undo?.(); marks.replaceChildren(); };
  }, [root, layer, plan, key]);
  return count;
}

/** In context: the element inside a screen that uses it, its instances outlined. */
function InContext({ id, item, context, room, screen, onIsolated, onNothing }: { id: string; item: ElementItem; context: DrawContext; room: number; screen: number; onIsolated: () => void; onNothing: (count: number) => void }) {
  const plan = useMemo(() => contextOf(id, item), [id, item]);
  const entry = plan?.screens[Math.min(screen, plan.screens.length - 1)];
  const width = entry ? widthOfPattern(entry) : plan?.width;
  const scale = useScale(width, room);
  useZoomKeys(scale, Boolean(plan));
  const root = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null);
  const count = useMarks(root, layer, plan, `${entry?.id}:${scale}:${context.theme}`);
  // Nothing traced on this screen: the next one that may use it is tried, until the owner picks one.
  const screens = plan?.screens.length ?? 0;
  useEffect(() => { if (count === 0) onNothing(screens); }, [count, screens, onNothing]);
  if (!plan || (!entry && !plan.composed)) {
    return (
      <div className="el-stage__empty">
        <p className="el-stage__note">Nothing in Area uses {item.name} yet, so it has no context to show.</p>
        <Button size="sm" variant="soft" tone="neutral" onClick={onIsolated}>Show isolated</Button>
      </div>
    );
  }
  const where = entry ? entry.label : plan.place;
  const marked = count === null ? (plan.find ? "" : " · No marks: it can't be traced") : count === 0 ? ` · Nothing here uses it` : ` · ${count} marked`;
  return (
    <FrameStage label={<>{where}<span className="el-stage__count">{marked}</span></>} zoom="1" replays={0}>
      <div className="el-context">
        <div ref={root} className="el-stage__thing el-context__screen" data-area-theme={context.theme}
          style={{ zoom: scale, inlineSize: entry ? width : undefined, ...plan.scope }}>
          <Boundary key={entry?.id}>{entry ? createElement(entry.Screen) : plan.composed!(item, context)}</Boundary>
        </div>
        <div ref={layer} className="el-context__marks" aria-hidden="true" />
      </div>
    </FrameStage>
  );
}

/** Code: what it is kept as, under its file's path when it has one. */
function Code({ id, staged, context }: { id: string; staged: ElementItem; context: DrawContext }) {
  const code = useMemo(() => drawItem(staged, context).code, [staged, context]);
  const files = useLibrary(s => filesOf(id, s));
  const path = files.find(file => file.kind === "code" && file.path)?.path ?? files.find(file => file.path)?.path;
  const html = ["tsx", "jsx", "html", "svg"].includes(code.language) ? highlight(code.text) : undefined;
  return <CodeBlock title={path} language={code.language} {...(html ? { html } : { code: code.text })} {...FEED_CODE} {...feedScale()} />;
}

/** The stage: Isolated, In context or Code, at the Canvas's width (all of it in Full view). */
const ElementStage = memo(function ElementStage({ id, item, subs, flipped, screen, onNothing, width, onWidth, onScale }: { id: string; item: ElementItem; subs: SubEntries; flipped: boolean; screen: number; onNothing: (count: number) => void; width: number | null; onWidth: (width: number | null) => void; onScale: (scale: number) => void }) {
  const face = useLibrary(s => s.elementView.face);
  const shownId = useLibrary(s => s.elementView.shown);
  const base = useDraw();
  const context = useMemo<DrawContext>(() => ({ ...base, theme: themeOf(base, flipped) }), [base, flipped]);
  const showing = findSub(subs, shownId);
  const staged = useMemo<ElementItem>(() => showing ? { ...item, name: `${item.name}: ${showing.name}`, state: showing.state } : item, [item, showing]);
  const holder = useRef<HTMLDivElement>(null);
  const room = useRoom(holder);
  const toIsolated = useCallback(() => setElementView({ face: "isolated" }), []);
  return (
    <div id="library-element" className="el-play__stage">
      <div ref={holder} className="el-stage" data-area-theme={context.theme}>
        {face === "context" ? <InContext id={id} item={item} context={context} room={room} screen={screen} onIsolated={toIsolated} onNothing={onNothing} />
          : <Isolated staged={staged} label={staged.name} context={context} room={room} width={width} onWidth={onWidth} onScale={onScale} />}
      </div>
    </div>
  );
});

/* --- The bar ------------------------------------------------------------------------------------------------------ */

/** Area's folders an element can be added to: its top folders, and a family group's under Components. */
function systemFolders(): Array<{ id: string; name: string; group: string }> {
  const out: Array<{ id: string; name: string; group: string }> = [];
  for (const top of folder(AREA_ROOT)?.folders ?? []) {
    out.push({ id: top, name: nameOf(top), group: "Area" });
  }
  return out;
}
/** Where an element of this kind would be kept in Area, first in the menu. */
const SUGGEST: Record<string, string> = {
  color: "area-color", ramp: "area-color", palette: "area-color", gradient: "area-color", typeface: "area-type", "type-style": "area-type", "type-ramp": "area-type",
  icon: "area-icons", "icon-set": "area-icons", logo: "area-icons", "app-icon": "area-icons", component: "area-components", pattern: "area-patterns", screen: "area-patterns",
  phone: "area-patterns", page: "area-patterns", template: "area-patterns", illustration: "area-imagery", photo: "area-imagery", guideline: "area-guidelines",
};

function AddToSystem({ id }: { id: string }) {
  const toaster = useToaster();
  const kind = element(id)?.kind ?? "";
  const folders = systemFolders();
  const suggested = SUGGEST[kind];
  const ordered = suggested ? [...folders.filter(entry => entry.id === suggested), ...folders.filter(entry => entry.id !== suggested)] : folders;
  const add = (to: string) => {
    const name = nameOf(id);
    moveTo(id, to);
    toaster.show({
      message: `${name} is in ${pathOf(to).slice(1).map(nameOf).join(" › ")}.`,
      duration: 6000,
      actions: <Button size="sm" variant="ghost" tone="neutral" onClick={() => go(locationOf(to))}>Open folder</Button>,
    });
  };
  return (
    <Menu aria-label="Add to system" align="end"
      trigger={<Button size="sm" variant="soft" icon={<AddIcon />}>Add to system</Button>}>
      <MenuLabel>Add to a folder of Area</MenuLabel>
      {ordered.map(entry => <MenuItem key={entry.id} icon={<FolderIcon />} onClick={() => add(entry.id)}>{entry.name}</MenuItem>)}
    </Menu>
  );
}

/** Add to, for someone else's work (Discover's): Discover's own list of the owner's folders and its notice. */
function AddTo({ id }: { id: string }) {
  const onAdd = useAddTo();
  const added = useLibrary(s => addedTo(id, s), shallow);
  const name = nameOf(id);
  return (
    <Menu aria-label={`Add “${name}” to`} align="end"
      trigger={<Button size="sm" variant="soft" tone="neutral" icon={added.length ? <CheckIcon /> : <FolderAddIcon />}>{added.length ? "Added" : "Add to"}</Button>}>
      <FolderRows id={id} added={added} onAdd={onAdd} />
    </Menu>
  );
}

/** The changes not yet kept, or none (the same object while they don't change). */
const selectChanges = (id: string) => (s: LibraryState) => s.changes[id];

/**
 * The page's one bar, under the header: its status, what the stage shows, what changed and what can be done. Changes
 * come first: Keep, Keep as alternate, Reset while a property differs from what is kept.
 */
const ElementBar = memo(function ElementBar({ id, item, subs, screen, onScreen }: {
  id: string; item: ElementItem; subs: SubEntries; screen: number; onScreen: (index: number) => void;
}) {
  useLibrary(s => s.catalogVersion);
  const changes = useLibrary(useMemo(() => selectChanges(id), [id]));
  const face = useLibrary(s => s.elementView.face);
  const shownId = useLibrary(s => s.elementView.shown);
  const context = useDraw();
  const status = statusOf(id);
  // Someone else's work (Discover's): who made it, and Add to, never Add to system. The status is the toolbar's.
  const others = isWithin(id, DISCOVER_ROOT);
  const showing = findSub(subs, shownId);
  const showingTab = showing ? tabOfSub(subs, showing.id) : undefined;
  const plan = useMemo(() => face === "context" ? contextOf(id, item) : null, [face, id, item]);
  const screens = plan?.screens ?? [];
  return (
    <div className="el-bar" role="toolbar" aria-label={`${item.name}: status and actions`} {...feedScale()}>
      <span className="el-bar__start">
        {others ? <span className="el-bar__text">{element(id)?.by ? `By ${element(id)!.by}` : "Work by others"}</span> : null}
        {changes ? <span className="el-bar__text">{changedWords(item, changes, context)}</span>
          : showing && !showing.current ? <span className="el-bar__text">Showing {showing.name}</span> : null}
        {showing && !changes ? <Button size="sm" variant="ghost" tone="neutral" onClick={() => setElementView({ shown: null })}>Back to current</Button> : null}
      </span>
      <span className="el-bar__end">
        {face === "context" && screens.length > 1 ? (
          <Select size="sm" variant="soft" aria-label="Screen" value={String(Math.min(screen, screens.length - 1))} onChange={event => onScreen(Number(event.currentTarget.value))}>
            {screens.map((entry, index) => <option key={entry.id} value={index}>{entry.label}</option>)}
          </Select>
        ) : null}
        {changes ? <>
          <Button size="sm" variant="ghost" tone="neutral" onClick={() => reset(id)}>Reset</Button>
          <Button size="sm" variant="soft" tone="neutral" onClick={() => keepAsAlternate(id)}>Keep as alternate</Button>
          <Button size="sm" onClick={() => keep(id)}>Keep</Button>
        </> : showing && !showing.current && showingTab !== "variants" ? (
          <Button size="sm" variant="soft" onClick={() => makeCurrent(id, showing)}>{showingTab === "versions" ? "Bring back" : "Make current"}</Button>
        ) : others ? <AddTo id={id} /> : status === "progress" && !id.includes(":alt:") ? <AddToSystem id={id} /> : null}
      </span>
    </div>
  );
});

/* --- Under the stage ---------------------------------------------------------------------------------------------- */

const onTab = (sub: SubId) => setElementView({ sub });
const onShow = (shown: string | null) => setElementView({ shown });

/** Its files, then Add file: the drawer's Files. */
function FilesBody({ id }: { id: string }) {
  const files = useLibrary(s => filesOf(id, s));
  return (
    <div className="studio-feed__column el-files-block">
      {files.length ? <FileRows files={files} /> : <p className="el-subs__empty">No files yet. Guidelines, research, data and code kept here travel with it to every agent.</p>}
      <span className="el-files-block__add"><AddFileButton owner={id} /></span>
    </div>
  );
}

/* --- The panel under the stage (owner's mock, 2026-12-07: a white panel under the stage, always open, its tabs on a
   44 row with a seam under it; it was a drawer closed by default, 2026-12-05) ------------------------------------- */

type PeekTab = "layers" | "docs" | "variants" | "history" | "info" | "code";
const PEEK_NAMES: Record<PeekTab, string> = { layers: "Layers", docs: "Docs", variants: "Variants", history: "History", info: "Info", code: "Code" };

/**
 * What is known about the element, under its stage (owner's mock and note, 2026-12-08: Layers, Docs, Variants, History,
 * Info, Code; "this should provide all the context as much as possible"): the shown variant among its siblings and the
 * components nearest it; its documentation and files; its variants and alternates; its versions; what it is, its props,
 * tokens and measurements; and its code (element-facts.tsx). The variant on the stage stays while the tabs change, so
 * every tab reads about what is shown. The page's bar (what changed, Keep, Add to system) sits at the tab row's end.
 * Always open: the stage takes three parts of the page's height and this two.
 */
const Peek = memo(function Peek({ id, item, subs, bar }: { id: string; item: ElementItem; subs: SubEntries; bar: ReactNode }) {
  const shownId = useLibrary(s => s.elementView.shown);
  const context = useDraw();
  const [tab, setTab] = useState<PeekTab>(() => subs.variants.length > 1 ? "variants" : "info");
  const family = useMemo(() => familyOfElement(id, item), [id, item]);
  const variant = shownVariant(subs, shownId);
  // The code and the facts are the shown variant's, as the stage's.
  const staged = useMemo<ElementItem>(() => { const showing = findSub(subs, shownId); return showing ? { ...item, state: showing.state } : item; }, [item, subs, shownId]);
  // A count only where it says something (owner, 2026-12-07: counts are not needed everywhere): how many variants and
  // versions there are, in the label's own text, right after the name.
  const items = useMemo(() => (Object.keys(PEEK_NAMES) as PeekTab[]).map(value => {
    const count = value === "variants" ? subs.variants.length : value === "history" ? subs.versions.length : 0;
    return { value, label: count > 1 ? <>{PEEK_NAMES[value]} <span className="el-peek__count">{count}</span></> : PEEK_NAMES[value] };
  }), [subs]);
  const strip = (which: SubId, actions?: ReactNode) => <SubStrip item={item} subs={subs} tab={which} onTab={onTab} shown={shownId} onShow={onShow} context={context} bar={false} actions={actions} />;
  const body = tab === "layers" ? <LayersBody id={id} item={item} subs={subs} shown={shownId} onShow={onShow} context={context} />
    : tab === "docs" ? <DocsBody family={family} files={<FilesBody id={id} />} />
    : tab === "info" ? <><ElementInfo id={id} item={item} family={Boolean(family)} />{family ? <InfoBody family={family} variant={variant} item={staged} /> : null}</>
    : tab === "code" ? <CodeBody family={family} usage={<Code id={id} staged={staged} context={context} />} />
    : tab === "history" ? strip("versions")
    : <>
        {strip("variants")}
        <div className="el-peek__more" role="group" aria-label="Alternates">
          <p className="el-subs__group-name">Alternates{subs.alternates.length ? ` ${subs.alternates.length}` : ""}</p>
          {strip("alternates", <Button size="sm" variant="ghost" tone="neutral" icon={<AddIcon />} onClick={() => keepAsAlternate(id)}>New alternate</Button>)}
        </div>
      </>;
  return (
    <section className="el-peek" aria-label={`${item.name}: details`} {...feedScale()}>
      {/* The row and the body are the app's own boxes, so the page lays them out without restyling Tabs. */}
      <div className="el-peek__row">
        <div className="el-peek__tabs"><Tabs size="sm" selection="plate" aria-label={`${item.name}: details`} value={tab} onValueChange={next => setTab(next as PeekTab)} items={items} /></div>
        <span className="el-peek__end">{bar}</span>
      </div>
      <div className="el-peek__body" role="region" aria-label={PEEK_NAMES[tab]} data-tab={tab}>{body}</div>
    </section>
  );
});

/* --- The page ----------------------------------------------------------------------------------------------------- */

/** The open element's page. */
export const LibraryElementView = memo(function LibraryElementView({ id }: { id: string }) {
  const live = useLibrary(s => itemOf(id, s));
  if (!live) return null;
  return <ElementPage id={id} live={live} />;
});

/* --- The playground and what is under it (owner, 2026-12-01) ------------------------------------------------------ */

/** Where the card that opened an element was, so the playground grows from it (morph.ts), or nothing. */
let openingFrom: DOMRect | null = null;
/** A gallery card is opening its element: the playground will grow from this card's box. */
export function openElementFrom(card: Element | null | undefined) { openingFrom = card ? card.getBoundingClientRect() : null; }

const FACES: ReadonlyArray<{ value: "isolated" | "context"; label: string }> = [{ value: "isolated", label: "Preview" }, { value: "context", label: "In context" }];

/** The stage's width presets (audit A8, 2026-12-05): the Canvas's own width, then a desktop, a tablet and a phone. */
const WIDTHS: ReadonlyArray<{ value: number | null; label: string }> = [
  { value: null, label: "Fill" }, { value: 1280, label: "Desktop 1280" }, { value: 768, label: "Tablet 768" }, { value: 390, label: "Phone 390" },
]; /* pick: examples.tsx's phone 390; common tablet and desktop breakpoints */
const ZOOM_MENU = [0.5, 1, 2];

/** Where an element is leaving to its card: the playground shrinks into it once the folder draws (gallery.tsx). */
let leaving: { id: string; from: DOMRect } | null = null;
/** The gallery takes the move for the card it just drew, once. */
export function takeLeaving(id: string): DOMRect | null {
  if (leaving?.id !== id) return null;
  const from = leaving.from;
  leaving = null;
  return from;
}
/** Back to the folder, the playground shrinking into its card there. */
export function backToFolder(id: string) {
  const up = parentOf(id);
  if (!up) return;
  const play = document.querySelector(".el-detail .el-play");
  leaving = play ? { id, from: play.getBoundingClientRect() } : null;
  go(locationOf(up));
}

/**
 * The stage's toolbar, over its top edge (owner's mock, 2026-12-07, measured: a card's head made the page's): what the
 * element is at its start, its name, its kind and its status; at its end what the stage shows (Preview or In context),
 * its zoom, Full view, the stage's own light or dark, Copy link and More (back to its folder, the stage's width). Code is
 * the panel's tab. It was a row of its own with back, a segmented control, a width menu and − % + (2026-12-05).
 */
const PlayTop = memo(function PlayTop({ id, item, scale, width, onWidth, flipped, onFlip }: {
  id: string; item: ElementItem; scale: number; width: number | null; onWidth: (width: number | null) => void; flipped: boolean; onFlip: () => void;
}) {
  useLibrary(s => s.catalogVersion);
  const face = useLibrary(s => s.elementView.face);
  const full = useLibrary(s => s.elementView.full);
  const fit = useLibrary(s => s.elementView.fit);
  const zoom = useLibrary(s => s.elementView.zoom);
  const context = useDraw();
  const up = parentOf(id);
  const kind = KIND.get(element(id)?.kind ?? "")?.name;
  const status = statusOf(id);
  const others = isWithin(id, DISCOVER_ROOT);
  const otherTheme = themeOf(context, !flipped) === "dark" ? "dark" : "light";
  const shown = fit ? scale : zoom;
  const percent = `${Math.round(shown * 100)}%`;
  const out = () => setElementView({ zoom: [...STEPS].reverse().find(step => step < shown - 0.001) ?? STEPS[0]! });
  const into = () => setElementView({ zoom: STEPS.find(step => step > shown + 0.001) ?? STEPS.at(-1)! });
  const inContext = face === "context";
  const tip = (label: string, button: ReactElement) => <Tooltip side="bottom" describes={false} trigger={button}>{label}</Tooltip>;
  return (
    <div className="el-play__top" role="toolbar" aria-label="Stage">
      <span className="el-play__start">
        <span className="el-play__name">{item.name}</span>
        <ChangedMark id={id} />
        {/* No kind beside the name (owner, 2026-12-07: nothing in the slot next to a title unless it is needed); Info has it. */}
        {others ? null : (
          <Badge variant="soft" size="sm" tone={status === "system" ? "success" : STATUS.progress.tone}>{status === "system" ? "In system" : "In progress"}</Badge>
        )}
      </span>
      <span className="el-play__end">
        <Menu aria-label="Show" align="end"
          trigger={<Button size="sm" variant="ghost" tone="neutral" trailingIcon={<ChevronDownIcon />} aria-label={`Show: ${inContext ? "In context" : "Preview"}`}>{inContext ? "In context" : "Preview"}</Button>}>
          {FACES.map(entry => <MenuItem key={entry.value} radio checked={inContext === (entry.value === "context")} onClick={() => setElementView({ face: entry.value })}>{entry.label}</MenuItem>)}
        </Menu>
        {inContext ? null : (
          <Menu aria-label="Zoom" align="end"
            trigger={<Button size="sm" variant="ghost" tone="neutral" className="el-play__percent" trailingIcon={<ChevronDownIcon />} aria-label={`Zoom: ${fit ? "Fit, " : ""}${percent}`}>{percent}</Button>}>
            <MenuItem shortcut="+" disabled={shown >= STEPS.at(-1)! - 0.001} onClick={into}>Zoom in</MenuItem>
            <MenuItem shortcut="−" disabled={shown <= STEPS[0]! + 0.001} onClick={out}>Zoom out</MenuItem>
            <MenuSeparator />
            <MenuItem radio checked={fit} shortcut="⇧1" onClick={() => setElementView({ fit: true })}>Fit</MenuItem>
            {ZOOM_MENU.map(step => <MenuItem key={step} radio checked={!fit && zoom === step} shortcut={step === 1 ? "⇧0" : undefined} onClick={() => setElementView({ zoom: step, fit: false })}>{`${step * 100}%`}</MenuItem>)}
          </Menu>
        )}
        {tip(full ? "Exit full view" : "Full view",
          <Button size="sm" variant="ghost" tone="neutral" iconOnly icon={full ? <CollapseIcon /> : <ExpandIcon />} aria-label={full ? "Exit full view" : "Full view"}
            aria-keyshortcuts={full ? "Escape" : undefined} aria-pressed={full} onClick={() => setElementView({ full: !full })} />)}
        {tip(otherTheme === "dark" ? "Dark stage" : "Light stage",
          <Button size="sm" variant="ghost" tone="neutral" iconOnly icon={otherTheme === "dark" ? <MoonIcon /> : <SunIcon />}
            aria-label={otherTheme === "dark" ? "Dark stage" : "Light stage"} aria-pressed={flipped} onClick={onFlip} />)}
        <CopyLink id={id} />
        <Menu aria-label="More" align="end" tooltip="More"
          trigger={<Button size="sm" variant="ghost" tone="neutral" iconOnly icon={<MoreHorizontalIcon />} aria-label="More" />}>
          {up ? <MenuItem icon={<ArrowLeftIcon />} onClick={() => backToFolder(id)}>{`Back to ${nameOf(up)}`}</MenuItem> : null}
          {inContext ? null : <>
            {up ? <MenuSeparator /> : null}
            <MenuLabel>Stage width</MenuLabel>
            {WIDTHS.map(entry => <MenuItem key={entry.label} radio checked={entry.value === width} onClick={() => onWidth(entry.value)}>{entry.label}</MenuItem>)}
            {width !== null && !WIDTHS.some(entry => entry.value === width) ? <MenuItem radio checked>{`${width}`}</MenuItem> : null}
          </>}
        </Menu>
      </span>
    </div>
  );
});

function CopyLink({ id }: { id: string }) {
  const toaster = useToaster();
  const copy = () => {
    const link = `${location.origin}${location.pathname}#labs/library/${encodeURIComponent(id)}`;
    navigator.clipboard?.writeText(link).then(() => toaster.show({ message: "Link copied.", duration: 3000 }), () => toaster.show({ message: "Couldn't copy the link. Copy it from the address bar.", duration: 5000 }));
  };
  return <Tooltip side="bottom" describes={false} trigger={<Button size="sm" variant="ghost" tone="neutral" iconOnly icon={<CopyIcon />} aria-label="Copy link" onClick={copy} />}>Copy link</Tooltip>;
}

/** One row of the properties table: its key, what it takes, its default and what it does. */
interface PropRow { name: string; type: string; value: string; about: string }

/** The element's properties as a table: a component's from its manifest (every axis and switch, with its default), any
 *  other kind's from the controls its Design view draws. */
function propRows(id: string, item: ElementItem, context: DrawContext): PropRow[] {
  const base = element(id);
  const family = base?.kind === "component" && typeof item.state.family === "string" ? familyOf(item.state.family) : undefined;
  const manifest = family?.manifest ? (MANIFESTS as unknown as Record<string, { variants: Record<string, readonly string[]>; booleans?: readonly string[]; defaults: Record<string, string> }>)[family.manifest] : undefined;
  if (manifest) {
    return [
      ...Object.entries(manifest.variants).map(([axis, values]) => ({ name: axis, type: values.map(value => `"${value}"`).join(" | "), value: manifest.defaults[axis] ?? values[0] ?? "", about: `One of ${values.length}.` })),
      ...(manifest.booleans ?? []).map(flag => ({ name: flag.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()), type: "boolean", value: "false", about: "On or off." })),
    ];
  }
  const drawn = drawItem(item, context);
  return drawn.controls.map(control => ({
    name: control.key,
    type: control.type === "choice" ? (control.options.length > 4 ? `${control.options.length} choices` : control.options.map(option => `"${option.value}"`).join(" | ")) : control.type === "range" ? "number" : "string",
    value: String(drawn.state[control.key] ?? "") + (control.type === "range" && control.unit ? control.unit : ""),
    about: control.type === "range" ? `${control.label}, from ${control.min} to ${control.max}${control.unit ?? ""}.` : `${control.label}.`,
  }));
}

/** What the element is, in a sentence: a component's manifest sentence, else its kind and what it is kept as. */
function aboutOf(id: string, item: ElementItem): string {
  const base = element(id);
  const kind = base ? KIND.get(base.kind) : undefined;
  const family = base?.kind === "component" && typeof item.state.family === "string" ? familyOf(item.state.family) : undefined;
  const manifest = family?.manifest ? (MANIFESTS as unknown as Record<string, { description: string }>)[family.manifest] : undefined;
  if (manifest) return manifest.description;
  return kind ? `${kind.name}, kept as ${SOURCES[kind.source].toLowerCase()}.` : "";
}

/** Under the playground: its name, what it is, its properties, then its variants, alternates and versions, then its files. */
const ElementInfo = memo(function ElementInfo({ id, item, family = false }: { id: string; item: ElementItem; /** A component: its props are the family's own tables under this (element-facts.tsx). */ family?: boolean }) {
  const context = useDraw();
  const rows = useMemo(() => family ? [] : propRows(id, item, context), [id, item, context, family]);
  const where = pathOf(id).slice(1, -1).map(nameOf).join(" › ");
  return (
    <section className="el-info" aria-label={`About ${item.name}`} {...feedScale()}>
      <h2 className="el-info__title">{item.name}</h2>
      <p className="el-info__about">{aboutOf(id, item)}</p>
      {where ? <p className="el-info__where">In {where}.</p> : null}
      {rows.length ? (
        <Table wrapperProps={FEED_TABLE} layout="fixed" aria-label={`${item.name} properties`}>
          <thead><tr><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell>Type</TableHeaderCell><TableHeaderCell>Default</TableHeaderCell><TableHeaderCell>Description</TableHeaderCell></tr></thead>
          <tbody>{rows.map(row => (
            <tr key={row.name}>
              <TableCell><InlineCode>{row.name}</InlineCode></TableCell>
              <TableCell className="el-info__type">{row.type}</TableCell>
              <TableCell>{row.value ? <InlineCode>{row.value}</InlineCode> : null}</TableCell>
              <TableCell className="studio-muted">{row.about}</TableCell>
            </tr>
          ))}</tbody>
        </Table>
      ) : null}
    </section>
  );
});

function ElementPage({ id, live }: { id: string; live: ElementItem }) {
  // What the page draws follows a property change a frame after the control that made it (shown.tsx `useAfterPaint`):
  // the Design view's control shows its own new value in the next frame, and the stage, its In context screen, the bar
  // and the variants redraw after it, interruptibly, so a dragged value or typed words never wait for them (a change
  // redrew the stage inside the control's frame: 0.8–1 s, final pass 2026-11-25). The store holds the value at once, so
  // nothing typed is lost.
  const item = useAfterPaint(live);
  const subs = useSubs(id, item);
  const full = useLibrary(s => s.elementView.full);
  const [flipped, setFlipped] = useState(false);
  const [screen, setScreen] = useState(0);
  const picked = useRef(false);
  const pick = useCallback((index: number) => { picked.current = true; setScreen(index); }, []);
  const next = useCallback((count: number) => { if (!picked.current) setScreen(at => at + 1 < count ? at + 1 : at); }, []);
  const flip = useCallback(() => setFlipped(value => !value), []);
  // A sub-element on the stage that its strip no longer holds (made current, kept) leaves the stage.
  const shownId = useLibrary(s => s.elementView.shown);
  useEffect(() => { if (shownId && !findSub(subs, shownId)) setElementView({ shown: null }); }, [shownId, subs]);
  // Opened by click or key from a card that is now gone, focus would fall to the page's start: it lands on the page.
  const page = useRef<HTMLDivElement>(null);
  const play = useRef<HTMLElement>(null);
  useEffect(() => {
    if (document.activeElement === document.body || !document.activeElement) page.current?.focus({ preventScroll: true });
  }, [id]);
  // Opened from a card: the playground grows from where the card was (morph.ts; Motion 0 and reduced motion skip it).
  useLayoutEffect(() => {
    const from = openingFrom;
    openingFrom = null;
    if (from) morph(play.current, from, "slow");
  }, [id]);
  const [width, setWidth] = useState<number | null>(null);
  const [scale, setScale] = useState(1);
  const bar = <ElementBar id={id} item={item} subs={subs} screen={screen} onScreen={pick} />;
  // The canvas (audit A5, 2026-12-05): opening an element is its playground, edge to edge in the Canvas, with the drawer
  // of what is known about it under it. Full view only takes the Sidebar and the Inspector away (library-lab.tsx).
  return (
    <div ref={page} className="studio-sections studio-feed el-detail" data-full={full ? "" : undefined} tabIndex={-1} aria-label={item.name}>
      <section ref={play} className="el-play" data-area-ground="well" aria-label={`${item.name} playground`}>
        <PlayTop id={id} item={item} scale={scale} width={width} onWidth={setWidth} flipped={flipped} onFlip={flip} />
        <ElementStage id={id} item={item} subs={subs} flipped={flipped} screen={screen} onNothing={next} width={width} onWidth={setWidth} onScale={setScale} />
      </section>
      <Peek id={id} item={item} subs={subs} bar={bar} />
    </div>
  );
}

/* --- For Chat ----------------------------------------------------------------------------------------------------- */

/**
 * The open element as the Chat's context chip and what the agent reads: its name, its kind and its file
 * ("Button · Component · packages/react/src/components/Button.tsx"). For studio.tsx's ChatProvider `selection` on the
 * Library's place, in place of the item's id read as words.
 */
export function elementSelection(id: string | undefined): string | undefined {
  const base = id ? element(id) : undefined;
  if (!base) return undefined;
  const kind = KIND.get(base.kind);
  const path = base.files.find(file => file.kind === "code" && file.path)?.path ?? base.files.find(file => file.path)?.path;
  return [base.name, kind?.name, path].filter(Boolean).join(" · ");
}
