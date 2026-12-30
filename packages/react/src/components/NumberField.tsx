import { useSystemDefault } from "./SystemDefaults.tsx";
import { FormValue, useFormReset } from "./form-value.tsx";
import { useControllableValue } from "./controllable-value.ts";
import { fieldControl, useFieldControl } from "./field-context.ts";
import { useMergedRefs } from "./merge-refs.ts";
import { forwardRef, useContext, useEffect, useId, useRef, useState } from "react";
import { InputGroupContext } from "./input-group-context.ts";
import type { InputHTMLAttributes, PointerEvent as ReactPointerEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode, SyntheticEvent } from "react";
import { numberFieldVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { calculateNumber, clampNumber, steppedNumber } from "./number-math.ts";
import { Glyph } from "./Glyph.tsx";
import { PRESS_REPEAT } from "./timing.ts";
import { composing } from "./composing.ts";

export interface NumberFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size" | "value" | "defaultValue" | "onChange" | "step" | "min" | "max"> {
  /** The number, controlled; `null` for an empty field. */
  value?: number | null;
  /** The number at first, uncontrolled; empty by default. */
  defaultValue?: number | null;
  /**
   * Called with the new value and the event behind it, also while a scrub drags. A held stepper's repeats and a scrub put
   * back with Escape, whose key the page hears and not the field, have none.
   */
  onValueChange?: (value: number | null, event?: SyntheticEvent) => void;
  /** Called with the value once it is final: a typed value on Enter or blur, a step, or the end of a scrub that moved it. */
  onValueCommit?: (value: number | null) => void;
  /** The least value; a typed or stepped value stops there. */
  min?: number;
  /** The greatest value; a typed or stepped value stops there. */
  max?: number;
  /** How far the arrow keys, the steppers and a scrub move the value; its precision sets the digits shown. */
  step?: number;
  /** The field's height and type: `md` (default), `sm` or `lg`. */
  size?: VariantProps<typeof MANIFESTS.numberField>["size"];
  /** The field's treatment: `outline` (default), an edge; `soft`, a fill. */
  variant?: VariantProps<typeof MANIFESTS.numberField>["variant"];
  /** The field fills its container's width. */
  fullWidth?: boolean;
  /** Trailing, non-editable unit text. */
  unit?: string;
  /**
   * Decrease and increase buttons. `true` puts both after the value; `"split"` puts minus before it and plus after,
   * with the value centred, for a count or a quantity.
   */
  steppers?: boolean | VariantProps<typeof MANIFESTS.numberField>["steppers"];
  /**
   * A control after the value, such as a ghost Custom select for a sizing mode ("360 Fill"). It sits in a nested
   * square at the field's end; a Custom select in it takes that height.
   */
  trailing?: ReactNode;
  /**
   * A leading drag handle; pointer movement changes the value by one step per 8px. Pass the field's letter or icon
   * (X, W or a rotation glyph) to make it the handle; `true` shows a grip. The whole square around it is the drag
   * target.
   */
  scrub?: boolean | ReactNode;
  /** Visible handle caption; aria-label still names the numeric input. */
  scrubLabel?: string;
  /** Empty mixed selection; the next step begins at zero or the nearest bound. */
  mixed?: boolean;
  /** The language and region the resting value is written in. */
  locale?: string;
  /**
   * Thousands separators in the resting display, by locale. Turn them off in an inspector, where 1202 reads better
   * than 1,202.
   */
  grouping?: boolean;
  /** Number of fraction digits in the resting display. Defaults to the step's precision. */
  fractionDigits?: number;
  /** Semantic validation paint, as Input's: `error`, `success` or `warning`. A Field passes its own. */
  validationStatus?: "error" | "success" | "warning";
  /** Error paint and `aria-invalid`, as Input, Select and Textarea take it. */
  invalid?: boolean;
  "data-validation-status"?: "error" | "success" | "warning";
}

const scrubMultiplier = (event: { shiftKey: boolean; altKey: boolean }) => event.shiftKey ? 10 : event.altKey ? 0.1 : 1;

/** Text-entry spinbutton with deliberate commit/cancel and bounded arithmetic entry. */
export const NumberField = /* @__PURE__ */ fieldControl(/* @__PURE__ */ forwardRef<HTMLInputElement, NumberFieldProps>(function NumberField(
  props, ref,
) {
  // A Field around it passes its id, description and state by context (field-context.ts).
  let { value, defaultValue = null, onValueChange, onValueCommit, min, max, step = 1,
    size, variant, fullWidth, unit, steppers, trailing, scrub, scrubLabel = "Drag to adjust",
    mixed, locale, grouping = true, fractionDigits, validationStatus: validationStatusProp, invalid, "data-validation-status": fieldValidationStatus,
    disabled: disabledProp, readOnly, required, name, id,
    className, style, onKeyDown, onBlur, onFocus, onPointerDown, onPointerMove, onPointerUp,
    "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid, ...rest } = useFieldControl(NumberField, props);
  variant = useSystemDefault("numberField", "variant", variant, numberFieldVariants.manifest.variants.variant); // the system's default (SystemDefaults) where the use gives none
  // Inside an InputGroup, the group's Field state reaches the control (audit B-14).
  const groupState = useContext(InputGroupContext);
  const disabled = disabledProp ?? groupState.disabled;
  const validationStatus = validationStatusProp ?? groupState.validationStatus;
  const [numeric, setNumeric, putNumeric] = useControllableValue(value, defaultValue, onValueChange, true);
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [hasScrubbed, setHasScrubbed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  // `value` is what Escape puts back; `from` is where the drag counts from, and it moves when Shift or Option changes.
  const scrubOrigin = useRef<{ x: number; value: number; from: number; multiplier: number; emitted: number } | null>(null);
  const removeEscape = useRef<(() => void) | null>(null);
  const generatedId = useId();
  const inputId = id ?? `area-number-${generatedId}`;
  useFormReset(inputRef, () => { putNumeric(defaultValue); setDraft(null); setError(false); });
  const validStep = Number.isFinite(step) && step > 0 ? step : 1;
  const digits = Math.min(10, Math.max(0, fractionDigits ?? Math.max((String(validStep).split(".")[1] ?? "").length, (String(numeric ?? 0).split(".")[1] ?? "").length)));
  const symbols = new Intl.NumberFormat(locale, { numberingSystem: "latn" }).formatToParts(12345.6);
  const decimal = symbols.find(part => part.type === "decimal")?.value ?? ".";
  const group = symbols.find(part => part.type === "group")?.value ?? ",";
  const formatter = new Intl.NumberFormat(locale, { numberingSystem: "latn", maximumFractionDigits: digits, minimumFractionDigits: 0, useGrouping: grouping });
  const display = draft ?? (mixed ? "" : numeric == null ? "" : formatter.format(numeric));
  const disabledState = disabled || readOnly;
  const invalidState = error || invalid || validationStatus === "error" || fieldValidationStatus === "error" || (ariaInvalid !== undefined && ariaInvalid !== false && ariaInvalid !== "false");
  const resolvedValidation = invalidState ? "error" : validationStatus ?? fieldValidationStatus;
  // A value that moves nothing (typed past the bound it stands at, a step there, or one smaller than the value's own
  // digits) is no change, so nobody is told (C5A-24, C7C-08).
  const commitValue = (next: number | null, event?: SyntheticEvent) => {
    const bounded = next == null ? null : clampNumber(next, min, max);
    if (mixed || bounded !== numeric) { setNumeric(bounded, event); onValueCommit?.(bounded); }
    setDraft(null);
    setError(false);
  };
  const commitDraft = (event?: SyntheticEvent) => {
    if (draft === null) return;
    if (!draft.trim()) { if (!required) commitValue(null, event); else setError(true); return; }
    const parsed = calculateNumber(draft, numeric ?? 0, decimal, group);
    if (parsed === null) { setError(true); return; }
    commitValue(parsed, event);
  };
  const stepBy = (delta: number, event?: SyntheticEvent) => {
    if (disabledState) return;
    const next = steppedNumber(mixed ? clampNumber(0, min, max) : numeric ?? clampNumber(0, min, max), delta, validStep, min, max);
    commitValue(next, event);
  };
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    // Keys while an input method is composing belong to the composition (audit B-13).
    if (!disabledState && !event.defaultPrevented && !composing(event)) {
      const multiplier = event.shiftKey ? 10 : event.altKey ? 0.1 : 1;
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        stepBy((event.key === "ArrowUp" ? 1 : -1) * multiplier, event);
      } else if (event.key === "PageUp" || event.key === "PageDown") {
        // The larger step (APG spinbutton): ten steps, as Shift with an arrow (Q18).
        event.preventDefault();
        stepBy((event.key === "PageUp" ? 10 : -10), event);
      } else if (event.key === "Home" && min !== undefined) {
        event.preventDefault(); commitValue(min, event);
      } else if (event.key === "End" && max !== undefined) {
        event.preventDefault(); commitValue(max, event);
      } else if (event.key === "Enter" && draft !== null) {
        // Enter commits an edit; with nothing to commit it submits the form, as Input (audit B-30).
        event.preventDefault(); commitDraft(event);
      } else if (event.key === "Escape" && (draft !== null || error)) {
        // Only an edit in progress claims Escape; otherwise it reaches the popover or dialog.
        event.preventDefault(); setDraft(null); setError(false);
      }
    }
    onKeyDown?.(event);
  };
  const startScrub = (event: ReactPointerEvent<HTMLSpanElement>) => {
    if (disabledState || event.button !== 0) return;
    const initial = mixed ? clampNumber(0, min, max) : numeric ?? clampNumber(0, min, max);
    scrubOrigin.current = { x: event.clientX, value: initial, from: initial, multiplier: scrubMultiplier(event), emitted: initial };
    event.currentTarget.setPointerCapture(event.pointerId);
    setHasScrubbed(true);
    // Escape during a drag restores the starting value, as the spec's "cancel restores" (audit B-30).
    const onEscape = (key: KeyboardEvent) => {
      if (key.key !== "Escape" || !scrubOrigin.current) return;
      key.preventDefault(); key.stopPropagation();
      cancelScrub();
    };
    removeEscape.current?.();
    addEventListener("keydown", onEscape, true);
    removeEscape.current = () => removeEventListener("keydown", onEscape, true);
  };
  const moveScrub = (event: ReactPointerEvent<HTMLSpanElement>) => {
    const origin = scrubOrigin.current;
    if (!origin) return;
    const multiplier = scrubMultiplier(event);
    // A modifier pressed or let go mid-drag changes the speed from here on, not of the distance already travelled (F-08).
    if (multiplier !== origin.multiplier) { origin.multiplier = multiplier; origin.from = origin.emitted; origin.x = event.clientX; }
    const ticks = Math.trunc((event.clientX - origin.x) / 8);
    const next = steppedNumber(origin.from, ticks * multiplier, validStep, min, max);
    if (next !== origin.emitted) {
      origin.emitted = next;
      setNumeric(next, event);
    }
  };
  const endScrub = () => {
    const origin = scrubOrigin.current;
    // A press that moved nothing commits nothing (C7C-09).
    if (origin && origin.emitted !== origin.value) onValueCommit?.(origin.emitted);
    scrubOrigin.current = null;
    setHasScrubbed(false);
    removeEscape.current?.(); removeEscape.current = null;
  };
  const cancelScrub = (event?: SyntheticEvent) => {
    const origin = scrubOrigin.current;
    if (origin && origin.emitted !== origin.value) setNumeric(origin.value, event);
    scrubOrigin.current = null;
    setHasScrubbed(false);
    removeEscape.current?.(); removeEscape.current = null;
  };
  useEffect(() => () => removeEscape.current?.(), []);
  // A field that goes out of use mid-drag ends the drag at what it had reached (C7C-07).
  useEffect(() => { if (disabledState) endScrub(); }, [disabledState]); // eslint-disable-line react-hooks/exhaustive-deps -- ends as the field goes out of use; endScrub is read as it is then
  useEffect(() => { if (mixed) setDraft(null); }, [mixed]);
  // Press and hold repeats, as native spinners and React Aria do: one step now, then every
  // 60ms after 400ms. The latest stepBy is read through a ref so repeats see the new value.
  const stepRef = useRef(stepBy);
  stepRef.current = stepBy;
  const repeat = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopRepeat = () => { if (repeat.current) clearTimeout(repeat.current); repeat.current = null; };
  const startRepeat = (delta: number, event?: SyntheticEvent) => {
    stopRepeat();
    // A bound disables the button mid-press, so it never sees pointerup; the window does.
    window.addEventListener("pointerup", stopRepeat, { once: true });
    stepRef.current(delta, event);
    const tick = (wait: number) => { repeat.current = setTimeout(() => { stepRef.current(delta); tick(PRESS_REPEAT.interval); }, wait); };
    tick(PRESS_REPEAT.delay);
  };
  useEffect(() => stopRepeat, []);

  // className and style land on the same box, the shell (audit S17, B-20).
  const split = steppers === "split";
  const stepButton = (kind: "decrease" | "increase") => {
    const delta = kind === "increase" ? 1 : -1;
    const atBound = kind === "increase" ? max !== undefined && numeric != null && numeric >= max : min !== undefined && numeric != null && numeric <= min;
    const verb = kind === "increase" ? "Increase" : "Decrease";
    return <button key={kind} type="button" className="area-number-field__step" tabIndex={-1}
      aria-label={ariaLabelledBy ? undefined : `${verb} ${ariaLabel ?? "value"}`}
      aria-labelledby={ariaLabelledBy ? `${inputId}-${kind} ${ariaLabelledBy}` : undefined}
      disabled={disabledState || atBound}
      onPointerDown={event => { if (event.button !== 0) return; event.preventDefault(); inputRef.current?.focus(); startRepeat(delta, event); }}
      onPointerUp={stopRepeat} onPointerLeave={stopRepeat} onPointerCancel={stopRepeat}
      onClick={event => { if (event.detail === 0) stepBy(delta, event); }}>
      <span id={`${inputId}-${kind}`} className="area-sr-only">{verb}</span><Glyph name={kind === "increase" ? "add" : "subtract"} />
    </button>;
  };
  const showSteppers = steppers && !readOnly;

  return <span className={numberFieldVariants({ size, variant, fullWidth, steppers: split ? "split" : undefined }, className)} style={style}
    data-disabled={disabled ? "" : undefined} data-read-only={readOnly ? "" : undefined}
    data-invalid={invalidState ? "" : undefined}
    data-success={resolvedValidation === "success" ? "" : undefined}
    data-warning={resolvedValidation === "warning" ? "" : undefined}
    data-scrubbing={hasScrubbed ? "" : undefined}
    // The unit follows the number, so the shell has empty space; a press there edits the value.
    onPointerDown={event => { if (event.target === event.currentTarget && !disabled) { event.preventDefault(); inputRef.current?.focus(); } }}>
    {scrub ? <span className="area-number-field__scrub" aria-hidden="true" title={scrubLabel}
      data-glyph={scrub === true ? "" : undefined}
      onPointerDown={startScrub} onPointerMove={moveScrub} onPointerUp={endScrub} onPointerCancel={cancelScrub}>
      {scrub === true ? <Glyph name="grip" rotate={90} /> : scrub}
    </span> : null}
    {split && showSteppers ? <span className="area-number-field__steppers">{stepButton("decrease")}</span> : null}
    <input {...rest} ref={mergedRef} id={inputId} type="text" inputMode="decimal"
      role="spinbutton" className="area-number-field__control" value={display}
      aria-label={ariaLabel} aria-labelledby={ariaLabelledBy} aria-describedby={[ariaDescribedBy, error ? `${inputId}-parse-error` : undefined].filter(Boolean).join(" ") || undefined}
      aria-valuemin={min} aria-valuemax={max} aria-valuenow={mixed || numeric == null ? undefined : numeric}
      aria-valuetext={mixed ? "Mixed values" : numeric == null ? undefined : unit ? `${formatter.format(numeric)} ${unit}` : undefined}
      aria-invalid={invalidState ? true : ariaInvalid} disabled={disabled} readOnly={readOnly} required={required}
      placeholder={mixed ? "Mixed" : rest.placeholder}
      onChange={event => { setDraft(event.target.value); setError(false); }}
      onKeyDown={handleKeyDown} onBlur={event => { commitDraft(event); onBlur?.(event); }} onFocus={onFocus}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} />
    {error && <span id={`${inputId}-parse-error`} className="area-sr-only">Enter a valid number or calculation</span>}
    <FormValue name={name} form={rest.form} disabled={disabled} value={mixed || numeric == null ? "" : String(numeric)} />
    {/* No unit beside "Mixed" or an empty value: it would read as part of the placeholder. */}
    {unit && display !== "" && <span className="area-number-field__unit" aria-hidden="true">{unit}</span>}
    {trailing != null && trailing !== false ? <span className="area-number-field__trailing">{trailing}</span> : null}
    {/* Read-only shows the value, not dead controls: no steppers, as read-only Switch keeps full paint (audit B-30). */}
    {showSteppers && <span className="area-number-field__steppers">{split ? stepButton("increase") : [stepButton("decrease"), stepButton("increase")]}</span>}
  </span>;
}));
