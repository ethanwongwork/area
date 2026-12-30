// TimeField: a time of day typed in segments (hour, minute, optional second, AM/PM) in Input's shell, with an
// optional list of times at a fixed step. Spec: docs/specs/time-field.md.
import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import { dayPeriodPlace, dayPeriods, pad, timeOf12, useLocale } from "./dates.ts";
import { useControllableValue } from "./controllable-value.ts";
import { useValueView } from "./value-view.ts";
import { fieldControl, useFieldControl } from "./field-context.ts";
import { useMergedRefs } from "./merge-refs.ts";
import type { HTMLAttributes, KeyboardEvent, ReactNode, SyntheticEvent } from "react";
import { cx, timeFieldVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { inputVariants } from "./Input.tsx";
import { Glyph } from "./Glyph.tsx";
import { Menu, MenuItem } from "./Menu.tsx";
import { scrollOptionIntoList, useCloseWhenOff, useOpenState, type OpenChangeEvent } from "./overlay.ts";
import { FormValue, RequiredValue, useFormReset } from "./form-value.tsx";
import { resolveValidation, validationAttributes, type ValidationStatus } from "./validation.ts";

type InputManifest = VariantProps<typeof MANIFESTS.input>;

export interface TimeFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** The time as "HH:MM" or "HH:MM:SS", 24-hour (controlled); null while incomplete. */
  value?: string | null;
  /** The time at first, uncontrolled; empty by default. */
  defaultValue?: string | null;
  /** Each time the time becomes complete, changes, or is cleared (null), with the key or click that did it. */
  onValueChange?: (value: string | null, event: SyntheticEvent) => void;
  /** 12 or 24 hours; the locale's by default (Intl hourCycle). */
  hourCycle?: 12 | 24;
  /** Minutes (default) or seconds. */
  granularity?: "minute" | "second";
  /** Offers a list of times this many minutes apart (every 15 minutes), from a trailing chevron. */
  step?: number;
  /** A leading glyph; `true` draws the clock. */
  icon?: ReactNode | true;
  /** The language and region that set the hour cycle and the AM / PM words, and whether they stand before or after the time. */
  locale?: string;
  /** The field's treatment, as Input's: `outline` (default) or `soft`. */
  variant?: InputManifest["variant"];
  /** The field's height and type, as Input's: `md` (default), `sm` or `lg`. */
  size?: InputManifest["size"];
  /** The time can't be changed, and the segments are drawn dimmed. */
  disabled?: boolean;
  /** The time can be read and focused but not changed. */
  readOnly?: boolean;
  /** Paints the field as an error and sets `aria-invalid`; the same as `validationStatus="error"`. */
  invalid?: boolean;
  /** Semantic validation paint, as Input's: `error` (also `invalid`), `success` or `warning`. A Field passes its own. */
  validationStatus?: ValidationStatus;
  /** Internal Field-to-control validation bridge; plain HTML uses the matching data attribute. */
  "data-validation-status"?: ValidationStatus;
  /** The list of times (with `step`) is open (controlled); `defaultOpen` opens it at first; `onOpenChange` hears it open and close. */
  open?: boolean;
  /** Whether the list of times starts open, uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the list of times opens or closes. `event` is what did it, absent where nothing was pressed. */
  onOpenChange?: (open: boolean, event?: OpenChangeEvent) => void;
  /** Submits the value under this name. */
  name?: string;
  /** The id of a form elsewhere on the page that the value submits with. */
  form?: string;
  /**
   * A form cannot submit without a whole time: the hour takes focus, the field shows the error and the
   * browser's message is said.
   */
  required?: boolean;
  /** The segments' names and an empty one's value ("Empty"), to translate them. AM and PM are the `locale`'s own words. */
  labels?: { hour?: string; minute?: string; second?: string; period?: string; empty?: string };
  /** Names of the list's trigger. */
  listLabel?: string;
}

type Kind = "hour" | "minute" | "second" | "period";
type Parts = { hour: number | null; minute: number | null; second: number | null; period: 0 | 1 };

const parse = (text: string | null | undefined): Parts | null => {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(text ?? "");
  if (!match) return null;
  const hour = Number(match[1]), minute = Number(match[2]), second = match[3] ? Number(match[3]) : 0;
  if (hour > 23 || minute > 59 || second > 59) return null;
  return { hour, minute, second, period: hour >= 12 ? 1 : 0 };
};
const EMPTY: Parts = { hour: null, minute: null, second: null, period: 0 };
const localeCycle = (locale?: string): 12 | 24 => {
  try {
    const cycle = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle;
    return cycle === "h11" || cycle === "h12" ? 12 : 24;
  } catch { return 12; }
};
// The 24-hour value from the parts, or null while a segment is empty.
const toValue = (parts: Parts, seconds: boolean) =>
  parts.hour === null || parts.minute === null || (seconds && parts.second === null) ? null
    : `${pad(parts.hour)}:${pad(parts.minute)}${seconds ? `:${pad(parts.second ?? 0)}` : ""}`;
const NAMES: Record<Kind, string> = { hour: "Hour", minute: "Minute", second: "Second", period: "AM/PM" };

/**
 * A time of day as segments, each its own spin button: Up and Down step
 * by one and wrap, Page Up and Down step by 2 hours or 15 minutes, Home and End go to the ends, digits fill the
 * segment and move on once no other digit could follow, Backspace clears it and then moves back, Left and Right
 * move between segments, and A or P sets the period. Empty segments show "––". With `step`, a
 * trailing chevron (out of the Tab order, as Combobox's) or Alt+Down opens the times `step` minutes apart, the current
 * one checked and in view.
 */
export const TimeField = /* @__PURE__ */ fieldControl(/* @__PURE__ */ forwardRef<HTMLDivElement, TimeFieldProps>(function TimeField(
  props,
  ref,
) {
  // A Field around it passes its id, description and state by context (field-context.ts).
  const { value, defaultValue = null, onValueChange, hourCycle, granularity = "minute", step, icon, locale: localeProp, labels, variant, size, disabled, readOnly,
    invalid: invalidProp, validationStatus, name, form, required, listLabel = "Choose a time", open: openProp, defaultOpen, onOpenChange, className, style, id: idProp,
    "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-invalid": ariaInvalid, "data-validation-status": fieldStatus, ...rest } = useFieldControl(TimeField, props);
  // A Field around it passes aria-invalid (its error) and its status; `invalid` and `validationStatus` say the same directly.
  // A submit that found no whole time marks the field invalid until one is typed (form contract, plan C3).
  const [missing, setMissing] = useState(false);
  const { invalid, status } = resolveValidation({ validationStatus, invalid: invalidProp || missing, ariaInvalid, fieldStatus });
  const locale = useLocale(localeProp);
  const cycle = hourCycle ?? localeCycle(locale);
  const periods = useMemo(() => dayPeriods(locale), [locale]);
  const { leads, gap } = useMemo(() => dayPeriodPlace(locale), [locale]);
  const seconds = granularity === "second";
  const [time, setTime, putTime] = useControllableValue(value, defaultValue, onValueChange, true);
  // A value the page holds draws the parts, one it refused included (C7C-02); an incomplete edit keeps its segments until
  // it completes or another value comes.
  const [parts, setParts, ask] = useValueView(value, () => parse(value ?? defaultValue) ?? EMPTY, next => parse(next) ?? EMPTY);
  // What the form sends is the value, never a part typed or a time refused.
  const sent = toValue(parse(time) ?? EMPTY, seconds) ?? "";
  if (missing && toValue(parts, granularity === "second")) setMissing(false);
  // A form reset puts back the first time (uncontrolled) and clears an edit in progress (plan C3).
  const rootRef = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRefs(rootRef, ref);
  const initial = useRef(defaultValue);
  useFormReset(rootRef, () => {
    putTime(initial.current);
    setParts(parse(value === undefined ? initial.current : value) ?? EMPTY);
    typed.current = { kind: null, text: "" };
    setMissing(false);
  }, { form });
  const autoId = useId();
  const id = idProp ?? autoId;
  const segmentRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const typed = useRef<{ kind: Kind | null; text: string }>({ kind: null, text: "" });
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  useCloseWhenOff(Boolean(disabled || readOnly), open, setOpen);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const commit = (next: Parts, event: SyntheticEvent) => {
    const after = toValue(next, seconds);
    if (after === toValue(parts, seconds)) { setParts(next); return; }
    ask(after, next, after !== null);
    setTime(after, event);
  };

  // In the locale's order: AM / PM leads in Korean, Chinese and Japanese, and the arrows and typing follow what is drawn.
  const clock: Kind[] = ["hour", "minute", ...(seconds ? ["second" as const] : [])];
  const kinds: Kind[] = cycle !== 12 ? clock : leads ? ["period", ...clock] : [...clock, "period"];
  // The hour as shown: 1-12 with the period, or 0-23.
  const shownHour = (hour: number | null) => hour === null ? null : cycle === 12 ? hour % 12 || 12 : hour;
  const range = (kind: Kind): [number, number] => kind === "hour" ? (cycle === 12 ? [1, 12] : [0, 23]) : kind === "period" ? [0, 1] : [0, 59];
  const shownOf = (kind: Kind) => kind === "hour" ? shownHour(parts.hour) : kind === "period" ? parts.period : parts[kind];
  // From the shown hour back to 0-23.
  const withShown = (kind: Kind, shown: number | null, base = parts): Parts => {
    if (kind === "hour") {
      if (shown === null) return { ...base, hour: null };
      const hour = cycle === 12 ? (shown % 12) + base.period * 12 : shown;
      return { ...base, hour };
    }
    if (kind === "period") {
      const period = (shown ?? 0) as 0 | 1;
      return { ...base, period, hour: base.hour === null ? null : (base.hour % 12) + period * 12 };
    }
    return { ...base, [kind]: shown };
  };

  const focusSegment = (index: number) => segmentRefs.current[Math.max(0, Math.min(kinds.length - 1, index))]?.focus();

  const onSegmentKey = (kind: Kind, index: number) => (event: KeyboardEvent<HTMLSpanElement>) => {
    if (disabled) return;
    // Alt+Down opens the list from the field, as Combobox's does; its chevron stays out of the Tab order.
    if (event.altKey && event.key === "ArrowDown" && times.length && !readOnly) { event.preventDefault(); setOpen(true, event); return; }
    const [min, max] = range(kind);
    const span = max - min + 1;
    const current = shownOf(kind);
    const wrap = (n: number) => ((((n - min) % span) + span) % span) + min;
    // An empty segment starts from the placeholder's value: 12 AM, :00 (React Aria).
    const start = current ?? (kind === "hour" && cycle === 12 ? 12 : min);
    let next: number | null | undefined;
    switch (event.key) {
      case "ArrowUp": next = current === null ? start : wrap(current + 1); break;
      case "ArrowDown": next = current === null ? start : wrap(current - 1); break;
      case "PageUp": next = current === null ? start : wrap(current + (kind === "hour" ? 2 : kind === "period" ? 1 : 15)); break;
      case "PageDown": next = current === null ? start : wrap(current - (kind === "hour" ? 2 : kind === "period" ? 1 : 15)); break;
      case "Home": next = min; break;
      case "End": next = max; break;
      case "ArrowLeft": event.preventDefault(); focusSegment(index - 1); return;
      case "ArrowRight": event.preventDefault(); focusSegment(index + 1); return;
      case "Backspace":
      case "Delete": {
        event.preventDefault();
        if (readOnly) return;
        const buffer = typed.current.kind === kind ? typed.current.text : "";
        if (buffer.length > 1) {
          typed.current = { kind, text: buffer.slice(0, -1) };
          commit(withShown(kind, Number(typed.current.text)), event);
        } else if (current !== null && kind !== "period") {
          typed.current = { kind: null, text: "" };
          commit(withShown(kind, null), event);
        } else if (event.key === "Backspace") {
          focusSegment(index - 1);
        }
        return;
      }
      default:
        if (readOnly || event.ctrlKey || event.metaKey || event.altKey) return;
        if (kind === "period") {
          // A or P, or the first letter that tells the locale's own two words apart.
          const key = event.key.toLocaleLowerCase(), [am, pm] = periods.map(word => word.toLocaleLowerCase()) as [string, string];
          const at = Math.max(0, [...am].findIndex((letter, i) => letter !== pm[i]));
          const period = key === am[at] || key === "a" ? 0 : key === pm[at] || key === "p" ? 1 : null;
          if (period !== null) { event.preventDefault(); commit(withShown("period", period), event); focusSegment(index + 1); }
          return;
        }
        if (!/^\d$/.test(event.key)) return;
        event.preventDefault();
        {
          const prev = typed.current.kind === kind ? typed.current.text : "";
          let text = prev + event.key;
          if (Number(text) > max || text.length > 2) text = event.key;
          typed.current = { kind, text };
          const number = Number(text);
          // "0" in a 12-hour field waits for the next digit (01-09); otherwise it is the value.
          if (!(kind === "hour" && cycle === 12 && number === 0)) commit(withShown(kind, number), event);
          // Move on once no further digit could follow.
          if (text.length === 2 || number * 10 > max) { typed.current = { kind: null, text: "" }; focusSegment(index + 1); }
        }
        return;
    }
    event.preventDefault();
    if (readOnly) return;
    typed.current = { kind: null, text: "" };
    commit(withShown(kind, next ?? null), event);
  };

  // The list: every `step` minutes from midnight.
  const times = useMemo(() => {
    if (!step || step <= 0) return [];
    const out: { hour: number; minute: number }[] = [];
    for (let t = 0; t < 24 * 60; t += step) out.push({ hour: Math.floor(t / 60), minute: t % 60 });
    return out;
  }, [step]);
  const current = toValue(parts, false);
  // On open, the current time is focused and in view rather than midnight.
  useEffect(() => {
    if (!open) return;
    // Two frames: Menu puts focus on its surface or first row as it opens; this follows it.
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => {
      const menu = menuRef.current;
      const checked = menu?.querySelector<HTMLElement>('[aria-checked="true"]');
      if (!menu || !checked) return;
      // Centred in the list (ChatGPT opens with the chosen time mid-list), then focused without a jump.
      const viewport = checked.closest<HTMLElement>(".area-scroll-area__viewport");
      if (viewport) {
        const box = viewport.getBoundingClientRect(), item = checked.getBoundingClientRect();
        // Rects are viewport pixels and scrollTop the scroller's own; they differ under CSS zoom (overlay.ts).
        const zoom = (viewport as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom || 1;
        viewport.scrollTop += (item.top - box.top - (box.height - item.height) / 2) / zoom;
      } else scrollOptionIntoList(menu, checked);
      checked.focus({ preventScroll: true });
    }); });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const glyph = icon === true ? <Glyph name="clock" /> : icon;
    const textOf = (kind: Kind) => {
    const shown = shownOf(kind);
    if (kind === "period") return periods[parts.period];
    if (shown === null) return "––";
    return kind === "hour" && cycle === 12 ? String(shown) : pad(shown);
  };
  const hasValue = (kind: Kind) => kind === "period" ? parts.hour !== null : shownOf(kind) !== null;

  return (
    <div
      ref={mergedRef}
      {...rest}
      id={id}
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-disabled={disabled || undefined}
      className={cx(inputVariants({ variant, size }), timeFieldVariants({}, className))}
      style={style}
      {...validationAttributes(status)}
      {...(disabled ? { "data-disabled": "" } : {})}
      {...(readOnly ? { "data-read-only": "" } : {})}
    >
      {glyph ? <span className="area-input__icon" aria-hidden="true">{glyph}</span> : null}
      <span className="area-time-field__segments">
        {kinds.map((kind, index) => {
          const [min, max] = range(kind);
          const shown = shownOf(kind);
          return (
            <span key={kind} className="area-time-field__part">
              {index > 0 && (kind === "period" || kinds[index - 1] === "period" ? gap : ":")
                ? <span className="area-time-field__literal" aria-hidden="true">{kind === "period" || kinds[index - 1] === "period" ? gap : ":"}</span> : null}
              <span
                ref={node => { segmentRefs.current[index] = node; }}
                role="spinbutton"
                tabIndex={disabled ? -1 : 0}
                className={cx("area-time-field__segment", kind === "period" && "area-time-field__period")}
                data-placeholder={hasValue(kind) ? undefined : ""}
                id={`${id}-${kind}`}
                aria-label={labels?.[kind] ?? NAMES[kind]}
                // With a visible label, each segment reads "Start time, Hour" (React Aria: VoiceOver on iOS skips the group).
                aria-labelledby={labelledBy ? `${labelledBy} ${id}-${kind}` : undefined}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={kind === "period" ? parts.period : shown ?? undefined}
                aria-valuetext={kind === "period" ? periods[parts.period] : shown === null ? labels?.empty ?? "Empty" : String(shown)}
                aria-disabled={disabled || undefined}
                aria-readonly={readOnly || undefined}
                aria-invalid={invalid || undefined}
                aria-required={required || undefined}
                inputMode={kind === "period" ? "text" : "numeric"}
                onKeyDown={onSegmentKey(kind, index)}
                onFocus={() => { typed.current = { kind: null, text: "" }; }}
              >
                {textOf(kind)}
              </span>
            </span>
          );
        })}
      </span>
      <FormValue name={name} form={form} disabled={disabled} value={sent} />
      {/* Segments can't be required, so a hidden required value is (plan C3). */}
      <RequiredValue required={required} form={form} value={toValue(parts, seconds) ?? ""} disabled={disabled || readOnly}
        control={() => segmentRefs.current[kinds.indexOf("hour")]} onInvalid={() => setMissing(true)} />
      {times.length && !disabled && !readOnly ? (
        <span className="area-input__action">
          <Menu
            ref={menuRef}
            open={open}
            onOpenChange={setOpen}
            align="end"
            className="area-time-field__list"
            aria-label={listLabel}
            tooltip={listLabel}
            trigger={<button type="button" className="area-input__action-button area-time-field__trigger" aria-label={listLabel} tabIndex={-1}>
              <span className="area-input__action-icon" aria-hidden="true"><Glyph name="chevron-down" /></span>
            </button>}
          >
            {times.map(time => {
              const text = cycle === 24 ? `${pad(time.hour)}:${pad(time.minute)}` : timeOf12(locale, time.hour, time.minute);
              const at = `${pad(time.hour)}:${pad(time.minute)}`;
              return (
                <MenuItem key={at} radio checked={current === at}
                  onClick={event => { typed.current = { kind: null, text: "" }; commit({ hour: time.hour, minute: time.minute, second: 0, period: time.hour >= 12 ? 1 : 0 }, event); }}>
                  {text}
                </MenuItem>
              );
            })}
          </Menu>
        </span>
      ) : null}
    </div>
  );
}));
