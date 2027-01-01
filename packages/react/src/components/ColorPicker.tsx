import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import { composing } from "./composing.ts";
import { useControllableValue } from "./controllable-value.ts";
import { useValueView } from "./value-view.ts";
import { FormValue, useFormReset } from "./form-value.tsx";
import { useMergedRefs } from "./merge-refs.ts";
import type { CSSProperties, HTMLAttributes, KeyboardEvent, PointerEvent, ReactNode, SyntheticEvent } from "react";
import { normalizeHexColor } from "./ColorField.tsx";
import { ColorSwatchPicker, type ColorSwatchOption } from "./ColorSwatchPicker.tsx";
import { Button } from "./Button.tsx";
import { Input } from "./Input.tsx";
import { InputGroup } from "./InputGroup.tsx";
import { NumberField } from "./NumberField.tsx";
import { Select } from "./Select.tsx";
import { Segmented } from "./Segmented.tsx";
import { ratioOf } from "./number-math.ts";
import { Glyph } from "./Glyph.tsx";
import { useAnnouncement } from "./announce.ts";
import { AREA_COLOR_GRID } from "./color-grid.ts";
import { clamp, contrastBand, contrastRatio, hslToHsv, hsvToRgb, inSrgb, oklchToRgb, rgbToHsl, rgbToHsv, rgbToOklch, type Rgb } from "./color-math.ts";
import { colorPickerVariants, MANIFESTS, type VariantProps } from "../variants.ts";

const byte = (n: number) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, "0").toUpperCase();
const hexToRgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as Rgb;

/** HSV conversion keeps hue/saturation state separate from the serialized RGB value. */
export function hexToHsv(hex: string): [number, number, number, number] {
  const color = normalizeHexColor(hex) ?? "#000000";
  return [...rgbToHsv(hexToRgb(color)), parseInt(color.slice(7) || "FF", 16) / 255 * 100];
}
export function hsvToHex(h: number, s: number, v: number, a = 100): string {
  return `#${hsvToRgb(h, s, v).map(byte).join("")}${a < 100 ? byte(a / 100 * 255) : ""}`;
}

/** The color models the value row and sliders edit in. */
export type ColorModel = "hex" | "rgb" | "css" | "hsl" | "hsb" | "oklch";
/** Ways to choose a color: the saturation/brightness area, a palette grid, channel sliders. */
export type ColorView = "spectrum" | "grid" | "sliders";
const MODELS: readonly [ColorModel, string][] = [["hex", "Hex"], ["rgb", "RGB"], ["css", "CSS"], ["hsl", "HSL"], ["hsb", "HSB"], ["oklch", "OKLCH"]];
/** The names of what the tracks, fields and area edit, as they follow the picker's own name ("Fill hue"). */
export type ColorChannelName = "hue" | "saturation" | "lightness" | "brightness" | "chroma" | "red" | "green" | "blue" | "opacity";
/** The picker's own words, to translate them; each keeps its English default when left out. */
export interface ColorPickerLabels {
  /** The view switcher's options. */
  views?: Partial<Record<ColorView, string>>;
  /** The channels' names. */
  channels?: Partial<Record<ColorChannelName, string>>;
  /** How a part is named after the picker: "Fill hue" from "Fill" and "hue" by default. */
  part?: (picker: string, part: string) => string;
  /** The parts' names: the view switcher, the palette, the value's hex and CSS fields, the opacity field and the color model. */
  view?: string; palette?: string; hex?: string; css?: string; opacityPercent?: string; model?: string;
  /** The area: its name, its role ("2D slider") and what it says of its two values. */
  area?: (x: string, y: string) => string; plane?: string; areaValue?: (first: string, second: string) => string;
  /** The eyedropper, the preview's two halves and the button that saves a color. */
  sample?: (picker: string) => string; newColor?: (color: string) => string; restore?: (color: string) => string; save?: (color: string, list: string) => string;
  /** The contrast check as it is read, and as it is said when it changes. */
  contrast?: (ratio: string, background: string, passes: boolean, level: string) => string; contrastChange?: (passes: boolean, level: string) => string;
  /** The note under the fields when an OKLCH color is outside sRGB. */
  gamutNote?: string;
}
const WORDS = {
  views: { spectrum: "Spectrum", grid: "Grid", sliders: "Sliders" },
  channels: { hue: "hue", saturation: "saturation", lightness: "lightness", brightness: "brightness", chroma: "chroma", red: "red", green: "green", blue: "blue", opacity: "opacity" },
  part: (picker: string, part: string) => `${picker} ${part}`,
  view: "view", palette: "palette", hex: "hex", css: "CSS color", opacityPercent: "opacity percent", model: "color model",
  area: (x: string, y: string) => `${x} and ${y}`, plane: "2D slider",
  areaValue: (first: string, second: string) => { const text = `${first}, ${second}`; return text.charAt(0).toUpperCase() + text.slice(1); },
  sample: (picker: string) => `Sample ${picker.toLowerCase()} from screen`,
  newColor: (color: string) => `New ${color}`, restore: (color: string) => `Restore original ${color}`,
  save: (color: string, list: string) => `Save ${color} to ${list.toLowerCase()}`,
  contrast: (ratio: string, background: string, passes: boolean, level: string) => `Contrast ${ratio} to 1 against ${background}, ${passes ? "passes" : "fails"} ${level}`,
  contrastChange: (passes: boolean, level: string) => `Contrast ${passes ? "passes" : "fails"} ${level}`,
  gamutNote: "Outside sRGB: showing the nearest color with less chroma.",
};
const wordsOf = (labels: ColorPickerLabels = {}) => ({ ...WORDS, ...labels, views: { ...WORDS.views, ...labels.views }, channels: { ...WORDS.channels, ...labels.channels } });
/** OKLCH chroma is shown as a percentage of 0.4, the reference CSS Color 4 uses for `C%`. */
const CHROMA_PERCENT = 0.004;
type Hsva = [number, number, number, number];
const editOf = (hex: string) => ({ hsva: hexToHsv(hex) as Hsva, mapped: false });

/** CSS text in hex, rgb()/rgba(), hsl()/hsla() or oklch(). */
function parseCss(text: string, hue: number): Hsva | null {
  const hex = normalizeHexColor(text);
  if (hex) return hexToHsv(hex);
  const match = /^(rgba?|hsla?|oklch)\(\s*([^)]*)\)$/i.exec(text.trim());
  if (!match) return null;
  const fn = (match[1] ?? "").toLowerCase();
  const parts = (match[2] ?? "").split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3 || parts.length > 4) return null;
  const nums = parts.map(p => parseFloat(p));
  if (nums.some(Number.isNaN)) return null;
  const [x = 0, y = 0, z = 0, w = 1] = nums;
  const pct = (i: number) => parts[i]?.endsWith("%") ?? false;
  const alpha = clamp(parts[3] === undefined ? 100 : pct(3) ? w : w * 100, 0, 100);
  if (fn.startsWith("rgb")) return [...rgbToHsv([x, y, z].map((n, i) => clamp(pct(i) ? n * 2.55 : n, 0, 255)) as Rgb, hue), alpha];
  if (fn === "oklch") {
    const { rgb } = oklchToRgb([pct(0) ? x / 100 : x, pct(1) ? y * CHROMA_PERCENT : y, z]);
    return [...rgbToHsv(rgb, hue), alpha];
  }
  return [...hslToHsv(((x % 360) + 360) % 360, clamp(y, 0, 100), clamp(z, 0, 100)), alpha];
}
function formatCss([h, s, v, a]: Hsva, alpha: boolean) {
  const [r = 0, g = 0, b = 0] = hsvToRgb(h, s, v).map(Math.round);
  return alpha && Math.round(a) < 100 ? `rgba(${r}, ${g}, ${b}, ${+(a / 100).toFixed(2)})` : `rgb(${r}, ${g}, ${b})`;
}

/** A text entry that shows a draft while typing and commits on Enter or blur; Escape restores. */
function DraftInput({ value, valid, onCommit, ...rest }: { value: string; valid: (text: string) => boolean; onCommit: (text: string, event: SyntheticEvent) => void } & Omit<Parameters<typeof Input>[0], "value" | "onChange">) {
  // The draft exists only while editing; otherwise the field shows the committed value.
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? value;
  const commit = (event: SyntheticEvent) => { if (draft !== null && draft !== value && valid(draft)) onCommit(draft, event); setDraft(null); };
  return <Input {...rest} value={shown} spellCheck={false} autoCapitalize="off" invalid={!valid(shown)}
    onChange={event => setDraft(event.target.value)} onBlur={commit}
    onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
      // Enter and Escape are the field's only while a draft waits: otherwise Enter submits the form and Escape closes
      // the popover the picker stands in, as from any other control (SF-47).
      if (composing(event) || draft === null || draft === value) return;
      if (event.key === "Enter") { commit(event); event.preventDefault(); }
      if (event.key === "Escape") { setDraft(null); event.preventDefault(); }
    }} />;
}

interface EyeDropperResult { sRGBHex: string }
type EyeDropperConstructor = new () => { open: () => Promise<EyeDropperResult> };

/** One editable channel of a color model, for both the value fields and the sliders. */
interface Channel { id: string; name: ColorChannelName; short: string; max: number; value: number; set: (n: number, event?: SyntheticEvent) => void }

export interface ColorPickerProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** `surface` (default): a floating plate. `plain`: no plate, for a picker inside a Popover or Panel. */
  variant?: VariantProps<typeof MANIFESTS.colorPicker>["variant"];
  /** Names the picker and its parts for assistive tech; an `aria-label` takes its place. */
  label?: string;
  /** The picker's own words (views, channels, contrast, buttons), to translate them. */
  labels?: ColorPickerLabels;
  /** The color as hex, controlled. */
  value?: string;
  /** The color at first as hex, uncontrolled. */
  defaultValue?: string;
  /** Called with the new hex, and the event behind it when there is one (none for the eyedropper or a held stepper's repeats). */
  onValueChange?: (value: string, event?: SyntheticEvent) => void;
  /** Submits the hex with a form under this name. */
  name?: string;
  /** The id of a form elsewhere on the page that the hex submits with. */
  form?: string;
  /** Nothing can be changed, and the picker is drawn dimmed. */
  disabled?: boolean;
  /** Edit opacity: an opacity track and a percentage beside the color value. */
  alpha?: boolean;
  /** The color model of the value row and sliders. Controlled with `onModelChange`. */
  model?: ColorModel;
  /** The color model at first, uncontrolled. */
  defaultModel?: ColorModel;
  /** Called with the color model chosen in the value row. */
  onModelChange?: (model: ColorModel) => void;
  /** Ways to choose, in tab order. More than one shows a view switcher. */
  views?: readonly ColorView[];
  /** The way to choose that is shown, controlled. */
  view?: ColorView;
  /** The way to choose shown at first, uncontrolled; the first of `views` by default. */
  defaultView?: ColorView;
  /** Called with the view chosen in the view switcher. */
  onViewChange?: (view: ColorView) => void;
  /** Colors of the grid view, row by row. Defaults to the Area palette. */
  grid?: { columns: number; options: readonly ColorSwatchOption[] };
  /** Check contrast against a background: ratio, pass/fail and the threshold on the area. */
  contrast?: { background: string; level?: "AA" | "AAA" };
  /** Show the new color beside the original, which restores it when chosen. */
  preview?: boolean;
  /** Offer screen sampling where the browser supports the EyeDropper API. */
  eyedropper?: boolean;
  /** A row above the editor, divided from it, for a title, tabs or a close action. */
  header?: ReactNode;
  /** Saved colors in a row under the editor; choosing one sets the value. */
  swatches?: readonly ColorSwatchOption[];
  /** The saved colors' heading. */
  swatchesLabel?: string;
  /** Adds a button by the saved colors' heading that saves the current color, called with its hex. */
  onAddSwatch?: (value: string) => void;
  /**
   * Picks in OKLCH inside a region: the area is lightness (up) by chroma (right) at the hue on the track, drawn only
   * where `reach` allows, so every point offered is a color the product will paint. The value is exact: `oklch` /
   * `defaultOklch` in, `onOklchChange` out (`onValueChange` still gets the nearest hex). Views, models, opacity,
   * contrast and the eyedropper don't apply.
   */
  gamut?: ColorGamut;
  /** With `gamut`, the exact color, controlled. */
  oklch?: OklchValue;
  /** With `gamut`, the exact color at first, uncontrolled. */
  defaultOklch?: OklchValue;
  /** With `gamut`, called with the exact color and the event behind it. */
  onOklchChange?: (value: OklchValue, event?: SyntheticEvent) => void;
}

/** An exact OKLCH colour: lightness 0-1, chroma, hue in degrees. */
export interface OklchValue { l: number; c: number; h: number }
/** The region a gamut picker offers. */
export interface ColorGamut {
  /** Lightness at the area's bottom and top. */
  lightness: readonly [number, number];
  /** Chroma at the area's right edge. */
  chroma: number;
  /** The most chroma offered at a lightness and hue; sRGB's own limit when left out. */
  reach?: (l: number, h: number) => number;
}

/** A color editor with spectrum, grid and slider views, six color models, a contrast check, a
 * before/after preview and saved swatches; or, with `gamut`, an exact OKLCH picker over the colors
 * a region allows. */
export const ColorPicker = /* @__PURE__ */ forwardRef<HTMLDivElement, ColorPickerProps>(function ColorPicker(props, ref) {
  return props.gamut ? <GamutPicker {...props} gamut={props.gamut} ref={ref} /> : <SpectrumPicker {...props} ref={ref} />;
});

const SpectrumPicker = /* @__PURE__ */ forwardRef<HTMLDivElement, ColorPickerProps>(function SpectrumPicker(
  { variant, label = "Color", labels, value, defaultValue = "#8D4DF3", onValueChange, name, form, disabled, alpha = true,
    model: modelProp, defaultModel = "hex", onModelChange, views = ["spectrum"], view: viewProp, defaultView, onViewChange,
    grid = AREA_COLOR_GRID, contrast, preview, eyedropper = true, header,
    swatches = [], swatchesLabel = "Saved colors", onAddSwatch, className, style,
    gamut: _gamut, oklch: _oklch, defaultOklch: _defaultOklch, onOklchChange: _onOklchChange, ...rest }, ref,
) {
  // A consumer's aria-label names the group and its parts; `label` is the fallback (audit S17, F-19).
  const groupName = (rest as { "aria-label"?: string })["aria-label"] ?? label;
  const words = wordsOf(labels);
  const partName = (part: string) => words.part(groupName, part);
  const id = useId();
  const initial = normalizeHexColor(defaultValue) ?? "#8D4DF3";
  const given = value === undefined ? undefined : normalizeHexColor(value) ?? initial;
  const [color, setColor, putColor] = useControllableValue(given, initial, onValueChange);
  const [original] = useState(color);
  // The color as it is edited: a gray keeps its hue, and a color the page refused gives way to the one it holds (C7C-03).
  // `mapped`: the last edit was outside sRGB.
  const [{ hsva, mapped: gamutMapped }, setEdited, ask] = useValueView<string, { hsva: Hsva; mapped: boolean }>(given, () => editOf(color), editOf);
  const [localModel, setLocalModel] = useState<ColorModel>(defaultModel);
  const model = modelProp ?? localModel;
  const [localView, setLocalView] = useState<ColorView>(defaultView ?? views[0] ?? "spectrum");
  const view = viewProp ?? (views.includes(localView) ? localView : views[0] ?? "spectrum");
  const [canSample, setCanSample] = useState(false);
  const [sampling, setSampling] = useState(false);
  const root = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRefs(root, ref);
  const [h, s, v, a] = hsva;

  useEffect(() => { setCanSample(typeof window !== "undefined" && "EyeDropper" in window); }, []);
  useFormReset(root, () => { putColor(initial); if (given === undefined) setEdited(editOf(initial)); }, { form });

  function emit(next: Hsva, mapped = false, event?: SyntheticEvent) {
    if (disabled) return;
    const channels: Hsva = [((next[0] % 360) + 360) % 360, clamp(next[1], 0, 100), clamp(next[2], 0, 100), alpha ? clamp(next[3], 0, 100) : 100];
    const hex = hsvToHex(...channels);
    ask(hex, { hsva: channels, mapped });
    if (hex !== color) setColor(hex, event);
  }
  const set = (index: 0 | 1 | 2 | 3, n: number, event?: SyntheticEvent) => { const next = [...hsva] as Hsva; next[index] = n; emit(next, false, event); };

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    emit([h, (event.clientX - box.left) / box.width * 100, 100 - (event.clientY - box.top) / box.height * 100, a], false, event);
  }
  // One tab stop moves in two dimensions: Left/Right is saturation, Up/Down brightness.
  function areaKey(event: KeyboardEvent<HTMLInputElement>) {
    const step = event.shiftKey ? 10 : 1;
    const delta: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowDown: [0, -step], ArrowUp: [0, step], PageDown: [0, -10], PageUp: [0, 10] };
    const move = delta[event.key];
    if (!move) return;
    event.preventDefault();
    // The area is colour space, not reading order: it stays left-to-right (audit F-16).
    emit([h, s + move[0], v + move[1], a], false, event);
  }
  async function sample() {
    const Dropper = (window as unknown as { EyeDropper?: EyeDropperConstructor }).EyeDropper;
    if (!Dropper || disabled) return;
    setSampling(true);
    try {
      const picked = normalizeHexColor((await new Dropper().open()).sRGBHex);
      if (picked) emit([...hexToHsv(picked).slice(0, 3), a] as Hsva);
    } catch { /* Escape or dismissal leaves the color unchanged. */ }
    finally { setSampling(false); }
  }
  function chooseModel(next: ColorModel) {
    if (modelProp === undefined) setLocalModel(next);
    onModelChange?.(next);
  }
  function chooseView(next: ColorView) {
    if (viewProp === undefined) setLocalView(next);
    onViewChange?.(next);
  }

  const rgb = hsvToRgb(h, s, v);
  const opaque = hsvToHex(h, s, v);
  const hsl = rgbToHsl(rgb, h);
  const oklch = rgbToOklch(rgb, h);

  // Channels of the current model. Hex and CSS edit through RGB in the slider view.
  const channels: Channel[] = (() => {
    const setRgb = (i: number) => (n: number, event?: SyntheticEvent) => { const next = [...rgb] as Rgb; next[i] = n; emit([...rgbToHsv(next, h), a], false, event); };
    const setHsl = (i: number) => (n: number, event?: SyntheticEvent) => { const next = [...hsl] as [number, number, number]; next[i] = n; emit([...hslToHsv(...next), a], false, event); };
    const setOk = (i: number) => (n: number, event?: SyntheticEvent) => {
      const next: [number, number, number] = [oklch[0] * 100, oklch[1] / CHROMA_PERCENT, oklch[2]];
      next[i] = n;
      const result = oklchToRgb([next[0] / 100, next[1] * CHROMA_PERCENT, next[2]]);
      emit([...rgbToHsv(result.rgb, h), a], result.mapped, event);
    };
    if (model === "hsl") return [
      { id: "hsl-h", name: "hue", short: "H", max: 360, value: hsl[0], set: setHsl(0) },
      { id: "hsl-s", name: "saturation", short: "S", max: 100, value: hsl[1], set: setHsl(1) },
      { id: "hsl-l", name: "lightness", short: "L", max: 100, value: hsl[2], set: setHsl(2) },
    ];
    if (model === "hsb") return [
      { id: "hsb-h", name: "hue", short: "H", max: 360, value: h, set: (n, event) => set(0, n, event) },
      { id: "hsb-s", name: "saturation", short: "S", max: 100, value: s, set: (n, event) => set(1, n, event) },
      { id: "hsb-b", name: "brightness", short: "B", max: 100, value: v, set: (n, event) => set(2, n, event) },
    ];
    if (model === "oklch") return [
      { id: "ok-l", name: "lightness", short: "L", max: 100, value: oklch[0] * 100, set: setOk(0) },
      { id: "ok-c", name: "chroma", short: "C", max: 100, value: oklch[1] / CHROMA_PERCENT, set: setOk(1) },
      { id: "ok-h", name: "hue", short: "H", max: 360, value: oklch[2], set: setOk(2) },
    ];
    return [
      { id: "rgb-r", name: "red", short: "R", max: 255, value: rgb[0], set: setRgb(0) },
      { id: "rgb-g", name: "green", short: "G", max: 255, value: rgb[1], set: setRgb(1) },
      { id: "rgb-b", name: "blue", short: "B", max: 255, value: rgb[2], set: setRgb(2) },
    ];
  })();

  // Contrast of the composited color (opacity over the background) against the background.
  const background = contrast ? normalizeHexColor(contrast.background) : null;
  const check = useMemo(() => {
    if (!background) return null;
    const bg = hexToRgb(background);
    const shown = rgb.map((c, i) => c * a / 100 + (bg[i] ?? 0) * (1 - a / 100)) as Rgb;
    const threshold = contrast?.level === "AAA" ? 7 : 4.5;
    return { ratio: contrastRatio(shown, bg), threshold, band: contrastBand(h, bg, threshold) };
  }, [background, contrast?.level, rgb[0], rgb[1], rgb[2], a, h]); // eslint-disable-line react-hooks/exhaustive-deps -- rgb is a new array on every render; its three channels are in the list
  // Said through the shared announcer when it changes (components audit D1): whether contrast passes, not every
  // ratio while dragging, and the gamut note when the color leaves sRGB.
  const passes = check ? check.ratio >= check.threshold : null;
  useAnnouncement(passes === null ? null : words.contrastChange(passes, contrast?.level ?? "AA"));
  useAnnouncement(gamutMapped ? words.gamutNote : null);
  const bandPath = check && (() => {
    const steps = check.band.length - 1;
    const x = (i: number) => (i / steps * 100).toFixed(2);
    const light = check.band.map(([, top], i) => `${x(i)},${(100 - top).toFixed(2)}`);
    const dark = check.band.map(([bottom], i) => `${x(i)},${(100 - bottom).toFixed(2)}`).reverse();
    return { region: `M${light.join("L")}L${dark.join("L")}Z`, edges: [
      `M${check.band.map(([, top], i) => `${x(i)},${(100 - top).toFixed(2)}`).join("L")}`,
      `M${check.band.map(([bottom], i) => `${x(i)},${(100 - bottom).toFixed(2)}`).join("L")}`] };
  })();

  const field = (channel: Channel) => (
    <NumberField key={channel.id} size="sm" variant="soft" aria-label={partName(words.channels[channel.name])}
      min={0} max={channel.max} step={1} fractionDigits={0} value={Math.round(channel.value)} disabled={disabled}
      onValueChange={(n, event) => { if (n !== null) channel.set(n, event); }} />
  );
  const valueFields = (): ReactNode => {
    if (model === "css") return <DraftInput className="area-color-picker__text-field" size="sm" variant="soft" aria-label={partName(words.css)} disabled={disabled}
      value={formatCss(hsva, alpha)} valid={text => parseCss(text, h) !== null} onCommit={(text, event) => { const next = parseCss(text, h)!; emit(alpha ? next : [next[0], next[1], next[2], 100], false, event); }} />;
    if (model === "hex") return <DraftInput className="area-color-picker__text-field" size="sm" variant="soft" aria-label={partName(words.hex)} disabled={disabled} maxLength={7}
      value={opaque.slice(1)} valid={text => normalizeHexColor(text)?.length === 7} onCommit={(text, event) => emit([...hexToHsv(normalizeHexColor(text)!).slice(0, 3), a] as Hsva, false, event)} />;
    return channels.map(field);
  };

  const alphaTrack = alpha && <input className="area-color-picker__slider area-color-picker__alpha" type="range" aria-label={partName(words.channels.opacity)} min={0} max={100} step={1}
    value={Math.round(a)} disabled={disabled} onChange={event => set(3, +event.target.value, event)} />;
  const sliderRow = (short: string, input: ReactNode) => <div className="area-color-picker__channel-row" key={short}>
    <span className="area-color-picker__channel-label" aria-hidden="true">{short}</span>{input}</div>;
  const tracks = view === "spectrum"
    ? <>
      <input className="area-color-picker__slider area-color-picker__hue" type="range" aria-label={partName(words.channels.hue)} min={0} max={360} step={1}
        value={Math.round(h)} disabled={disabled} onChange={event => set(0, +event.target.value, event)}
        style={{ "--_thumb-color": `hsl(${h} 100% 50%)` } as CSSProperties} />
      {alphaTrack}
    </>
    : view === "sliders"
      ? <>
        {channels.map(channel => sliderRow(channel.short, <input className="area-color-picker__slider" data-channel={channel.id} type="range"
          aria-label={partName(words.channels[channel.name])} min={0} max={channel.max} step={channel.max > 100 ? 1 : 0.5} value={+channel.value.toFixed(1)} disabled={disabled}
          onChange={event => channel.set(+event.target.value, event)} />))}
        {alphaTrack && sliderRow("A", alphaTrack)}
      </>
      : alphaTrack;
  const hasControls = (eyedropper && canSample) || preview || !!tracks;

  const rootStyle = {
    "--_hue": h, "--_saturation": `${s}%`, "--_brightness": `${100 - v}%`, "--_swatch-color": opaque,
    // Channel slider gradients are built in CSS from these numbers.
    "--_r": Math.round(rgb[0]), "--_g": Math.round(rgb[1]), "--_b": Math.round(rgb[2]),
    "--_hsl-s": `${hsl[1]}%`, "--_hsl-l": `${hsl[2]}%`,
    "--_hwb-w": `${(1 - s / 100) * v}%`, "--_hwb-b": `${100 - v}%`, "--_hsv-v": `${v}%`, "--_hwb-w-top": `${100 - s}%`,
    "--_ok-l": oklch[0], "--_ok-c": oklch[1], "--_ok-h": oklch[2],
    ...style,
  } as CSSProperties;

  return <div {...rest} ref={mergedRef}
    role="group" aria-label={groupName} aria-disabled={disabled || undefined} className={colorPickerVariants({ variant }, className)} style={rootStyle}>
    {header && <div className="area-color-picker__header">{header}</div>}
    <div className="area-color-picker__body">
      {views.length > 1 && <Segmented className="area-color-picker__views" size="sm" fullWidth aria-label={partName(words.view)} value={view}
        items={views.map(item => ({ value: item, label: words.views[item], disabled }))} onValueChange={next => chooseView(next as ColorView)} />}
      {check && <div className="area-color-picker__contrast" data-pass={check.ratio >= check.threshold || undefined}>
        <span className="area-color-picker__contrast-pair" aria-hidden="true"><span style={{ "--_swatch-color": background } as CSSProperties} /></span>
        <span className="area-sr-only">{words.contrast(check.ratio.toFixed(2), background!, check.ratio >= check.threshold, contrast?.level ?? "AA")}</span>
        <span className="area-color-picker__contrast-ratio" aria-hidden="true">
          {check.ratio.toFixed(2)}<span className="area-color-picker__contrast-unit"> : 1</span></span>
        <span className="area-color-picker__contrast-level" aria-hidden="true">
          <Glyph name={check.ratio >= check.threshold ? "check" : "dismiss"} />{contrast?.level ?? "AA"}</span>
      </div>}
      {/* Colour geometry is physical in every script, as AlignmentPicker's grid (audit F-16): the
          area's white sits left and the tracks' gradients run left to right, so both stay LTR. */}
      {view === "spectrum" && <div className="area-color-picker__area" dir="ltr"
        onPointerDown={event => { if (disabled || event.button !== 0) return; event.preventDefault(); /* the press's own default would take the focus back off the slider */ event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.querySelector("input")?.focus(); point(event); }}
        onPointerMove={event => { if (!disabled && event.currentTarget.hasPointerCapture(event.pointerId)) point(event); }}>
        {bandPath && <svg className="area-color-picker__band" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <defs><pattern id={`${id}-dots`} width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="0.4" /></pattern></defs>
          <path className="area-color-picker__band-region" d={bandPath.region} fill={`url(#${id}-dots)`} />
          {bandPath.edges.map(d => <path key={d} className="area-color-picker__band-edge" d={d} />)}
        </svg>}
        <span className="area-color-picker__thumb" aria-hidden="true" />
        <input className="area-color-picker__channel" type="range" aria-roledescription={words.plane} aria-label={partName(words.area(words.channels.saturation, words.channels.brightness))}
          aria-valuetext={words.areaValue(`${words.channels.saturation} ${Math.round(s)}%`, `${words.channels.brightness} ${Math.round(v)}%`)} min={0} max={100} value={Math.round(s)} disabled={disabled}
          onKeyDown={areaKey} onChange={event => set(1, +event.target.value, event)} />
      </div>}
      {view === "grid" && <ColorSwatchPicker className="area-color-picker__grid" label={partName(words.palette)} layout="palette" columns={grid.columns}
        items={grid.options} value={opaque} disabled={disabled}
        onValueChange={(next, event) => { const picked = normalizeHexColor(next); if (picked) emit([...hexToHsv(picked).slice(0, 3), a] as Hsva, false, event); }} />}
      {hasControls && <div className="area-color-picker__controls" data-view={view}>
        {eyedropper && canSample && <Button variant="ghost" size="sm" iconOnly icon={<Glyph name="eyedropper" />}
          aria-label={words.sample(groupName)} selected={sampling} disabled={disabled} onClick={sample} />}
        {tracks && <div className="area-color-picker__tracks" dir="ltr">{tracks}</div>}
        {preview && <div className="area-color-picker__preview">
          <span className="area-color-picker__preview-new" role="img" aria-label={words.newColor(color)} />
          <button type="button" className="area-color-picker__preview-original" style={{ "--_swatch-color": original } as CSSProperties}
            aria-label={words.restore(original)} disabled={disabled || original === color} onClick={event => emit(hexToHsv(original), false, event)} />
        </div>}
      </div>}
      <div className="area-color-picker__values">
        <Select className="area-color-picker__model" size="sm" variant="soft" aria-label={partName(words.model)} value={model} disabled={disabled}
          onChange={event => chooseModel(event.target.value as ColorModel)}>
          {MODELS.map(([item, text]) => <option key={item} value={item}>{text}</option>)}
        </Select>
        <InputGroup className="area-color-picker__fields" variant="soft" size="sm" data-model={model}>
          {valueFields()}
          {alpha && model !== "css" && <NumberField className="area-color-picker__opacity" size="sm" variant="soft" aria-label={partName(words.opacityPercent)}
            min={0} max={100} step={1} fractionDigits={0} unit="%" value={Math.round(a)} disabled={disabled}
            onValueChange={(n, event) => { if (n !== null) set(3, n, event); }} />}
        </InputGroup>
      </div>
      {gamutMapped && <p className="area-color-picker__note">{words.gamutNote}</p>}
    </div>
    {(swatches.length > 0 || onAddSwatch) && <div className="area-color-picker__swatches">
      <div className="area-color-picker__heading"><span>{swatchesLabel}</span>
        {onAddSwatch && <Button variant="ghost" size="sm" iconOnly icon={<Glyph name="add" />} aria-label={words.save(color, swatchesLabel)}
          disabled={disabled || swatches.some(item => normalizeHexColor(item.value) === color)} onClick={() => onAddSwatch(color)} />}</div>
      {swatches.length > 0 && <ColorSwatchPicker label={partName(swatchesLabel.toLowerCase())} size="md" columns={9} items={swatches} value={color} disabled={disabled}
        onValueChange={(next, event) => { const picked = normalizeHexColor(next); if (picked) emit(hexToHsv(picked), false, event); }} />}
    </div>}
    <FormValue name={name} form={form} disabled={disabled} value={color} />
  </div>;
});

/** sRGB's own reach: the most chroma in gamut at a lightness and hue. */
function srgbReach(l: number, h: number): number {
  let low = 0, high = 0.4;
  for (let i = 0; i < 20; i++) { const mid = (low + high) / 2; if (inSrgb([l, mid, h])) low = mid; else high = mid; }
  return low;
}
const round = (n: number, places: number) => Number(n.toFixed(places));
/** Lightness and chroma to four places (a screen shows no finer step), hue to a tenth of a degree. */
const tidy = ({ l, c, h }: OklchValue): OklchValue => ({ l: round(l, 4), c: round(c, 4), h: round(((h % 360) + 360) % 360, 1) });
const hexOf = ({ l, c, h }: OklchValue) => `#${oklchToRgb([l, c, h]).rgb.map(byte).join("")}`;
/** The area's resolution in canvas pixels: smooth enough under the browser's own scaling, cheap to repaint as the hue moves. */
const PLANE = 128;

/**
 * The gamut picker: lightness × chroma at a hue, painted only where the region reaches, with the hue on a track and the
 * value as three exact fields. A point past the reach is held at it, so the thumb never leaves what can be painted.
 */
const GamutPicker = /* @__PURE__ */ forwardRef<HTMLDivElement, ColorPickerProps & { gamut: ColorGamut }>(function GamutPicker(
  { variant, label = "Color", labels, gamut, oklch, defaultOklch, onOklchChange, onValueChange, name, form, disabled, header,
    swatches = [], swatchesLabel = "Saved colors", className, style,
    value: _value, defaultValue: _defaultValue, alpha: _alpha, model: _model, defaultModel: _defaultModel, onModelChange: _onModelChange,
    views: _views, view: _view, defaultView: _defaultView, onViewChange: _onViewChange, grid: _grid, contrast: _contrast, preview: _preview,
    eyedropper: _eyedropper, onAddSwatch: _onAddSwatch, ...rest }, ref,
) {
  const groupName = (rest as { "aria-label"?: string })["aria-label"] ?? label;
  const words = wordsOf(labels);
  const partName = (part: string) => words.part(groupName, part);
  const [low, high] = gamut.lightness;
  const reach = gamut.reach ?? srgbReach;
  const hold = (next: OklchValue): OklchValue => {
    const l = clamp(next.l, low, high), h = ((next.h % 360) + 360) % 360;
    return tidy({ l, h, c: clamp(next.c, 0, Math.min(gamut.chroma, Math.floor(reach(l, h) * 1e4) / 1e4)) });
  };
  const first = () => hold(defaultOklch ?? { l: high, c: 0, h: 0 });
  const [color, setColor, putColor] = useControllableValue(oklch && hold(oklch), first, onOklchChange);
  const root = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRefs(root, ref);
  useFormReset(root, () => putColor(first()), { form });
  const canvas = useRef<HTMLCanvasElement | null>(null);

  function emit(next: OklchValue, event?: SyntheticEvent) {
    if (disabled) return;
    const held = hold(next);
    if (held.l === color.l && held.c === color.c && held.h === color.h) return;
    setColor(held, event);
    onValueChange?.(hexOf(held), event);
  }

  // The plane at the hue: each row's reach worked out once, every point past it left clear.
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    const image = context.createImageData(PLANE, PLANE);
    for (let y = 0; y < PLANE; y++) {
      const l = high - (y + 0.5) / PLANE * (high - low), most = reach(l, color.h);
      for (let x = 0; x < PLANE; x++) {
        // The reach's edge is covered in proportion, so the boundary stays a line however far the canvas is scaled.
        const c = (x + 0.5) / PLANE * gamut.chroma, cover = clamp((most - c) / (gamut.chroma / PLANE) + 0.5, 0, 1);
        if (cover === 0) continue;
        const [r, g, b] = oklchToRgb([l, Math.min(c, most), color.h]).rgb, at = (y * PLANE + x) * 4;
        image.data[at] = r; image.data[at + 1] = g; image.data[at + 2] = b; image.data[at + 3] = Math.round(cover * 255);
      }
    }
    context.putImageData(image, 0, 0);
  }, [color.h, low, high, gamut.chroma, reach]);

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = clamp((event.clientX - box.left) / box.width, 0, 1), y = clamp((event.clientY - box.top) / box.height, 0, 1);
    emit({ l: high - y * (high - low), c: x * gamut.chroma, h: color.h }, event);
  }
  // Left/Right move chroma a hundredth of the area, Up/Down lightness; Shift moves ten times as far.
  function areaKey(event: KeyboardEvent<HTMLInputElement>) {
    const step = event.shiftKey ? 10 : 1;
    const delta: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowDown: [0, -step], ArrowUp: [0, step], PageDown: [0, -10], PageUp: [0, 10] };
    const move = delta[event.key];
    if (!move) return;
    event.preventDefault();
    emit({ l: color.l + move[1] / 100 * (high - low), c: color.c + move[0] / 100 * gamut.chroma, h: color.h }, event);
  }

  const hex = hexOf(color);
  const rootStyle = {
    "--_saturation": `${ratioOf(color.c, gamut.chroma) * 100}%`, "--_brightness": `${ratioOf(high - color.l, high - low) * 100}%`, "--_swatch-color": hex,
    // The hue track's colours, at a lightness and chroma where every hue shows.
    "--_ok-l": 0.75, "--_ok-c": 0.12, "--_ok-h": color.h,
    ...style,
  } as CSSProperties;
  const field = (id: string, name: ColorChannelName, n: number, max: number, digits: number, unit: string | undefined, set: (n: number) => OklchValue) => (
    <NumberField key={id} size="sm" variant="soft" aria-label={partName(words.channels[name])} min={0} max={max} step={1 / 10 ** digits}
      fractionDigits={digits} unit={unit} value={n} disabled={disabled} onValueChange={(next, event) => { if (next !== null) emit(set(next), event); }} />
  );

  return <div {...rest} ref={mergedRef} role="group" aria-label={groupName} aria-disabled={disabled || undefined}
    className={colorPickerVariants({ variant }, className)} style={rootStyle} data-gamut="">
    {header && <div className="area-color-picker__header">{header}</div>}
    <div className="area-color-picker__body">
      <div className="area-color-picker__area area-color-picker__area--gamut" dir="ltr"
        onPointerDown={event => { if (disabled || event.button !== 0) return; event.preventDefault(); /* the press's own default would take the focus back off the slider */ event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.querySelector("input")?.focus(); point(event); }}
        onPointerMove={event => { if (!disabled && event.currentTarget.hasPointerCapture(event.pointerId)) point(event); }}>
        <canvas ref={canvas} className="area-color-picker__plane" width={PLANE} height={PLANE} aria-hidden="true" />
        <span className="area-color-picker__thumb" aria-hidden="true" />
        <input className="area-color-picker__channel" type="range" aria-roledescription={words.plane} aria-label={partName(words.area(words.channels.lightness, words.channels.chroma))}
          aria-valuetext={words.areaValue(`${words.channels.lightness} ${round(color.l * 100, 2)}%`, `${words.channels.chroma} ${color.c}`)} min={0} max={100} value={Math.round(color.c / gamut.chroma * 100)} disabled={disabled}
          onKeyDown={areaKey} onChange={event => emit({ ...color, c: +event.target.value / 100 * gamut.chroma }, event)} />
      </div>
      <div className="area-color-picker__controls">
        <div className="area-color-picker__tracks" dir="ltr">
          <input className="area-color-picker__slider" data-channel="ok-h" type="range" aria-label={partName(words.channels.hue)} min={0} max={359.9} step={0.1}
            value={color.h} disabled={disabled} onChange={event => emit({ ...color, h: +event.target.value }, event)} />
        </div>
      </div>
      <div className="area-color-picker__values">
        <InputGroup className="area-color-picker__fields" variant="soft" size="sm" data-model="oklch">
          {field("l", "lightness", round(color.l * 100, 2), 100, 2, "%", n => ({ ...color, l: n / 100 }))}
          {field("c", "chroma", color.c, gamut.chroma, 4, undefined, n => ({ ...color, c: n }))}
          {field("h", "hue", color.h, 360, 1, "°", n => ({ ...color, h: n }))}
        </InputGroup>
      </div>
    </div>
    {swatches.length > 0 && <div className="area-color-picker__swatches">
      <div className="area-color-picker__heading"><span>{swatchesLabel}</span></div>
      <ColorSwatchPicker label={partName(swatchesLabel.toLowerCase())} size="md" columns={9} items={swatches} value={hex} disabled={disabled}
        onValueChange={(next, event) => { const picked = normalizeHexColor(next); if (picked) { const [l, c, h] = rgbToOklch(hexToRgb(picked), color.h); emit({ l, c, h }, event); } }} />
    </div>}
    <FormValue name={name} form={form} disabled={disabled} value={`oklch(${color.l} ${color.c} ${color.h})`} />
  </div>;
});
