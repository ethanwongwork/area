import { forwardRef, useRef, useState } from "react";
import { useControllableValue } from "./controllable-value.ts";
import type { AriaAttributes, CSSProperties, HTMLAttributes, KeyboardEvent, PointerEvent, SyntheticEvent } from "react";
import { sliderRangeVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { composing } from "./composing.ts";
import { fieldControl, useFieldControl } from "./field-context.ts";
import { clampNumber, ratioOf, snapToStep, steppedNumber } from "./number-math.ts";
import { Input } from "./Input.tsx";
import { Slider } from "./Slider.tsx";
import { useFormReset } from "./form-value.tsx";

export type SliderRangeValue = [number, number];

export interface SliderRangeProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** The chosen pair, start then end, controlled with `onValueChange`. */
  value?: SliderRangeValue;
  /** The pair at first, uncontrolled; the whole range, `min` to `max`, by default. */
  defaultValue?: SliderRangeValue;
  /** Called with the new pair (start never above end) and the input, key or pointer event that moved it. */
  onValueChange?: (value: SliderRangeValue, event: SyntheticEvent) => void;
  /**
   * Called once a change is final, as Slider's: when the pointer lets go of the rail (if the pair changed), on every
   * keyboard step, and on each typed end. A costly change applies here and keeps the rail responsive while it drags.
   */
  onValueCommit?: (value: SliderRangeValue) => void;
  /** The lowest value either end can take; 0 by default. */
  min?: number;
  /** The highest value either end can take; 100 by default. */
  max?: number;
  /** The amount each end moves by, by key or by drag; 1 by default. */
  step?: number;
  /** The height, knobs and type size, as Slider's; `md` by default. */
  size?: VariantProps<typeof MANIFESTS.sliderRange>["size"];
  /** The rail's treatment, as Slider's: `rail` (default), `track` (a pill under round knobs) or `bar` (full height, grips). */
  variant?: VariantProps<typeof MANIFESTS.sliderRange>["variant"] | "rail";
  /** Number fields either side of the rail, to type each end; on by default. */
  inputs?: boolean;
  /** Names the start (the group's own name is its `aria-label` or its Field's): its slider takes it, and its number field adds “value” (“Minimum value”); “Minimum” by default. */
  minLabel?: string;
  /** Names the end: its slider takes it, and its number field adds “value” (“Maximum value”); “Maximum” by default. */
  maxLabel?: string;
  /** Both range inputs submit under this name, start then end. */
  name?: string;
  /** The id of a form elsewhere on the page that both range inputs submit with. */
  form?: string;
  /** Neither end can be changed, and the range is drawn dimmed; off by default. */
  disabled?: boolean;
}

type Handle = "start" | "end";

/** How long the longest number a range shows is: its ends, the steps next to them (where the decimals are) and the pair,
 * which a host may set off the grid. The number fields are this wide (`--_range-digits`, slider.css). */
const digitsOf = (min: number, max: number, step: number, pair: SliderRangeValue) =>
  Math.max(...[min, max, snapToStep(min + step, min, max, step), snapToStep(max - step, min, max, step), ...pair].map(number => String(number).length));

interface EndFieldProps extends Pick<AriaAttributes, "aria-invalid" | "aria-errormessage"> {
  label: string; value: number; min: number; max: number; step: number; size: SliderRangeProps["size"]; disabled?: boolean;
  onCommit: (value: number, event: SyntheticEvent) => void;
}

/** One end's number field. What is typed is a draft until Enter or leaving the field, so a number on its way ("9" of
 * "90") never moves an end; the arrow keys and the browser's own stepper change it at once (fields/F-01). */
function EndField({ label, value, min, max, step, size, disabled, onCommit, ...aria }: EndFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = (text: string | null, event: SyntheticEvent) => {
    if (text === null) return;
    setDraft(null);
    if (text.trim() && Number.isFinite(Number(text))) onCommit(Number(text), event);
  };
  const keys = (event: KeyboardEvent<HTMLInputElement>) => {
    if (composing(event)) return;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      commit(String(steppedNumber(draft?.trim() ? Number(draft) : value, event.key === "ArrowUp" ? 1 : -1, step, min, max)), event);
    } else if (event.key === "Enter") commit(draft, event); // the form it is in still submits, with the end typed
    else if (event.key === "Escape" && draft !== null) { event.preventDefault(); event.stopPropagation(); setDraft(null); }
  };
  return <Input {...aria} className="area-slider-range__input" size={size} aria-label={label} type="number" min={min} max={max} step={step}
    value={draft ?? value} disabled={disabled} onKeyDown={keys} onBlur={event => commit(draft, event)}
    onChange={event => {
      // A typed character comes with its inputType; the stepper's buttons don't.
      if ((event.nativeEvent as InputEvent).inputType) setDraft(event.currentTarget.value);
      else commit(event.currentTarget.value, event);
    }} />;
}

/**
 * Picks a range with two native range inputs, so keyboard and form behaviour stay native. The
 * shared rail resolves pointer input so the nearer handle moves; otherwise the upper input would
 * capture every drag. Promoted from the docs composition (audit C-12, owner 2026-09-30).
 * A group, named by its `aria-label` or by the Field around it (SF-46).
 */
export const SliderRange = /* @__PURE__ */ fieldControl(/* @__PURE__ */ forwardRef<HTMLDivElement, SliderRangeProps>(function SliderRange(props, ref) {
  const { value, defaultValue, onValueChange, onValueCommit, min = 0, max = 100, step = 1, size, variant = "rail", inputs = true,
    minLabel = "Minimum", maxLabel = "Maximum", name, form, disabled, className, style,
    // An invalid range is said on each control: a group can't carry it. No range input takes `required`: it always has a value.
    "aria-invalid": ariaInvalid, "aria-errormessage": errorMessage, required: _required, ...rest } = useFieldControl(SliderRange, props) as SliderRangeProps & { required?: boolean };
  const first: SliderRangeValue = defaultValue ?? [min, max];
  const [range, setRange, putRange] = useControllableValue(value, first, onValueChange);
  const track = useRef<HTMLDivElement>(null);
  // A form reset puts back the first pair (plan C3).
  const initial = useRef(first);
  useFormReset(track, () => putRange(initial.current));
  const startInput = useRef<HTMLInputElement>(null);
  const endInput = useRef<HTMLInputElement>(null);
  const active = useRef<Handle | null>(null);
  // The handle the pointer holds (`data-pressed`: its knob lifts) and whether it has moved (`data-dragging`: the drawing
  // follows the pointer instead of easing). A click on the rail eases the nearer handle to it.
  const [pressed, setPressed] = useState<Handle | null>(null);
  const [dragging, setDragging] = useState(false);
  const pressedAt = useRef(0);
  // The latest pair (a key step commits right after its change, before React re-renders), the pair when the pointer
  // pressed, and the pair last committed, so a release and the handle's own commit report a change once.
  const latest = useRef<SliderRangeValue>(range);
  latest.current = range;
  const atPress = useRef<SliderRangeValue>(range);
  const committed = useRef<SliderRangeValue>(range);
  // Between gestures the pair shown is the pair committed (a host may set it from outside).
  if (!active.current) committed.current = range;
  const same = (a: SliderRangeValue, b: SliderRangeValue) => a[0] === b[0] && a[1] === b[1];
  const final = (next: SliderRangeValue) => {
    if (same(next, committed.current)) return;
    committed.current = next;
    onValueCommit?.(next);
  };

  const commit = (next: SliderRangeValue, event: SyntheticEvent) => {
    if (same(next, latest.current)) return;
    latest.current = next;
    setRange(next, event);
  };
  const snap = (next: number) => snapToStep(next, min, max, step);
  const setStart = (next: number, event: SyntheticEvent) => {
    const start = snap(next);
    commit([start, Math.max(start, latest.current[1])], event);
  };
  const setEnd = (next: number, event: SyntheticEvent) => {
    const end = snap(next);
    commit([Math.min(latest.current[0], end), end], event);
  };

  // The thumbs' centres travel the rail less one thumb, as the native inputs' and the fill (slider.css), and read from the
  // right in right-to-left text (audit C-11). `grab` is where in the thumb the pointer took it, so a press never moves it.
  const grab = useRef(0);
  const travel = () => {
    const node = track.current;
    const bounds = node?.getBoundingClientRect();
    if (!node || !bounds?.width) return null;
    const thumb = node.querySelector<HTMLElement>(".area-slider__thumb")?.offsetWidth ?? 0;
    const rtl = getComputedStyle(node).direction === "rtl";
    const length = Math.max(1, bounds.width - thumb);
    return { thumb, along: (clientX: number) => (rtl ? bounds.right - clientX : clientX - bounds.left) - thumb / 2, at: (n: number) => ratioOf(n, max, min) * length, length };
  };
  const valueAt = (clientX: number) => {
    const rail = travel();
    return rail ? min + clampNumber((rail.along(clientX) - grab.current) / rail.length, 0, 1) * (max - min) : min;
  };
  const release = () => {
    if (active.current && !same(latest.current, atPress.current)) final(latest.current);
    active.current = null; setPressed(null); setDragging(false);
  };
  const move = (event: PointerEvent<HTMLDivElement>, handle = active.current) => {
    if (!handle) return;
    if (!dragging && Math.abs(event.clientX - pressedAt.current) > 2) setDragging(true);
    if (handle === "start") setStart(valueAt(event.clientX), event);
    else setEnd(valueAt(event.clientX), event);
  };
  const begin = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    const rail = travel();
    if (!rail) return;
    const place = rail.along(event.clientX), [toStart, toEnd] = range.map(end => place - rail.at(end)) as SliderRangeValue;
    const handle: Handle = Math.abs(toStart) <= Math.abs(toEnd) ? "start" : "end";
    const off = handle === "start" ? toStart : toEnd, onThumb = Math.abs(off) <= rail.thumb / 2;
    grab.current = onThumb ? off : 0;
    active.current = handle;
    atPress.current = latest.current;
    pressedAt.current = event.clientX;
    setPressed(handle);
    event.currentTarget.setPointerCapture(event.pointerId);
    (handle === "start" ? startInput : endInput).current?.focus({ preventScroll: true });
    // A press beside a thumb brings it there; one on a thumb takes hold of it where it is.
    if (!onThumb) move(event, handle);
  };

  const digits = digitsOf(min, max, step, range);
  const ratio = (n: number) => ratioOf(n, max, min);
  const invalid = { "aria-invalid": ariaInvalid, "aria-errormessage": errorMessage };
  const field = (label: string, handle: Handle) => inputs
    // A typed end stops at the other one, never pushing it.
    ? <EndField {...invalid} label={`${label} value`} size={size} step={step} disabled={disabled} value={range[handle === "start" ? 0 : 1]}
      min={handle === "start" ? min : range[0]} max={handle === "start" ? range[1] : max}
      onCommit={(next, event) => {
        const [start, end] = latest.current;
        if (handle === "start") setStart(clampNumber(next, min, end), event); else setEnd(clampNumber(next, start, max), event);
        final(latest.current);
      }} />
    : null;

  return <div ref={ref} role="group" {...rest} className={sliderRangeVariants({ size, variant }, className)}
    data-overlap={range[0] === range[1] ? "" : undefined} data-disabled={disabled ? "" : undefined}
    data-pressed={pressed ?? undefined} data-dragging={dragging ? "" : undefined}
    // The two ends as ratios, registered in slider.css so the fill eases between them as the thumbs do.
    style={{ ...style, "--_slider-range-start": ratio(range[0]), "--_slider-range-end": ratio(range[1]),
      ...(inputs && digits > 3 && { "--_range-digits": digits }) } as CSSProperties}>
    {field(minLabel, "start")}
    <div ref={track} className="area-slider-range__track"
      onPointerDown={begin}
      // Keep focus on the handle the pointer chose: the rail's own mousedown would blur it.
      onMouseDown={event => event.preventDefault()}
      onPointerMove={event => move(event)}
      onPointerUp={release}
      onPointerCancel={release}>
      <Slider {...invalid} ref={startInput} size={size} variant={variant} aria-label={minLabel} min={min} max={max} step={step} value={range[0]} name={name} form={form}
        disabled={disabled} onValueChange={setStart} onValueCommit={() => { if (!active.current) final(latest.current); }} className="area-slider-range__start" />
      <Slider {...invalid} ref={endInput} size={size} variant={variant} aria-label={maxLabel} min={min} max={max} step={step} value={range[1]} name={name} form={form}
        disabled={disabled} onValueChange={setEnd} onValueCommit={() => { if (!active.current) final(latest.current); }} className="area-slider-range__end" />
    </div>
    {field(maxLabel, "end")}
  </div>;
}));
