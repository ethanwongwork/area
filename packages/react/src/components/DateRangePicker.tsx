// DateRangePicker: a field showing a range of dates that opens a Popover with optional presets above a range
// Calendar, and a Clear row. Date picker's field and panel; Notion's search date filter. docs/specs/date-range-picker.md.
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { fromIso, useLocale } from "./dates.ts";
import { fieldControl, useFieldControl } from "./field-context.ts";
import type { ButtonHTMLAttributes, ReactNode, SyntheticEvent } from "react";
import { datePickerVariants, cx, type VariantProps, MANIFESTS } from "../variants.ts";
import { Calendar, type CalendarLabels, type CalendarRange } from "./Calendar.tsx";
import { Glyph } from "./Glyph.tsx";
import { Popover } from "./Popover.tsx";
import { useCloseWhenOff, useOpenState, type OpenChangeEvent } from "./overlay.ts";
import { resolveValidation, validationAttributes, type ValidationStatus } from "./validation.ts";
import { FormValue, RequiredValue, useFormReset } from "./form-value.tsx";

type Manifest = VariantProps<typeof MANIFESTS.datePicker>;

export interface DateRangePreset {
  /** The row's name ("Last 7 days"). */
  label: string;
  /** The range it sets, "YYYY-MM-DD" start and end. */
  value: CalendarRange;
}

export interface DateRangePickerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange" | "type"> {
  /** The range (controlled); null for none. */
  value?: CalendarRange | null;
  /** The range at first, uncontrolled; none by default. */
  defaultValue?: CalendarRange | null;
  /** Called with the new range, or `null` when it is cleared, and the event behind it. */
  onValueChange?: (value: CalendarRange | null, event?: SyntheticEvent) => void;
  /** Rows above the calendar that set a range at once ("Today", "Last 7 days", "Last 30 days"). */
  presets?: DateRangePreset[];
  /** Shown while no range is set. */
  placeholder?: ReactNode;
  /** A leading glyph in the field (a calendar). */
  icon?: ReactNode;
  /** The field's treatment, as Date picker's: `outline` (default), `soft` or `ghost`. */
  variant?: Manifest["variant"];
  /** The field's height and type, as Date picker's: `md` (default), `sm` or `lg`. */
  size?: Manifest["size"];
  /** The field fills its container's width. */
  fullWidth?: boolean;
  /** Paints the field as an error and sets `aria-invalid`; the same as `validationStatus="error"`. */
  invalid?: boolean;
  /** Semantic validation paint, as Input's: `error` (also `invalid`), `success` or `warning`. A Field passes its own. */
  validationStatus?: ValidationStatus;
  /** Internal Field-to-control validation bridge; plain HTML uses the matching data attribute. */
  "data-validation-status"?: ValidationStatus;
  /** Shows a range set elsewhere: focusable and readable (a combobox with `aria-readonly`), it doesn't open, as Date picker's. */
  readOnly?: boolean;
  /** Submits the range as `<name>-start` and `<name>-end` ("YYYY-MM-DD"). */
  name?: string;
  /** A form cannot submit without a range: the field takes focus, shows the error and the browser's message is said. */
  required?: boolean;
  /** Earliest and latest choosable dates, "YYYY-MM-DD". */
  min?: string;
  /** The latest choosable date, "YYYY-MM-DD". */
  max?: string;
  /** Dates that cannot be chosen, such as booked days: return `true` for a "YYYY-MM-DD" to disable it. */
  isDateUnavailable?: (date: string) => boolean;
  /** Today's date for the calendar's mark, "YYYY-MM-DD" (defaults to the clock). */
  today?: string;
  /** The language and region the field and the calendar write dates in. */
  locale?: string;
  /** The calendar's first weekday; 0 is Sunday. */
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** One month, or two side by side for ranges across a month's end. */
  visibleMonths?: 1 | 2;
  /** How the field shows each end. Defaults to "Oct 3 – 10, 2026" (a short month, shared parts once). */
  formatOptions?: Intl.DateTimeFormatOptions;
  /**
   * The fixed words, to translate them, with Calendar's: the panel's name without an `aria-label` ("Choose dates"), the
   * calendar's without one ("Dates"), the preset rows' ("Presets") and the Clear row.
   */
  labels?: CalendarLabels & { panel?: string; dates?: string; presets?: string; clear?: string };
  /** Offer a Clear row under the calendar. */
  clearable?: boolean;
  /** The panel is open (controlled); `defaultOpen` opens it at first. */
  open?: boolean;
  /** Whether the panel starts open, uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the panel opens or closes. `event` is what did it, absent where nothing was pressed. */
  onOpenChange?: (open: boolean, event?: OpenChangeEvent) => void;
}

const SHORT_DATE: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };
const same = (a: CalendarRange | null | undefined, b: CalendarRange | null | undefined) => !!a && !!b && a.start === b.start && a.end === b.end;

/**
 * A field showing a range of dates. It opens a Popover: preset rows (optional), a range Calendar (pick the
 * first day, then the last; Escape drops a half-picked range), and a Clear row. A preset or a finished range
 * sets the value and closes; focus returns to the field.
 */
export const DateRangePicker = /* @__PURE__ */ fieldControl(/* @__PURE__ */ forwardRef<HTMLButtonElement, DateRangePickerProps>(function DateRangePicker(
  props, ref,
) {
  // A Field around it passes its id, description and state by context (field-context.ts).
  const { value, defaultValue = null, onValueChange, presets, placeholder = "Pick dates", icon, variant, size, fullWidth, invalid, validationStatus,
    readOnly, name, required, min, max, isDateUnavailable, today, locale: localeProp, labels, firstDayOfWeek, visibleMonths = 1, formatOptions = SHORT_DATE, clearable = true,
    open: openProp, defaultOpen, onOpenChange, disabled, className, style, form, id: idProp, "aria-invalid": ariaInvalid,
    "data-validation-status": fieldStatus, ...rest } = useFieldControl(DateRangePicker, props);
  const locale = useLocale(localeProp);
  const generated = useId();
  const triggerId = idProp ?? `${generated}-trigger`;
  const [own, setOwn] = useState<CalendarRange | null>(defaultValue);
  const selected = value !== undefined ? value : own;
  // The ref and the native props reach the trigger, where Field's id lands (as Custom select's).
  const [shownOpen, setOpenState] = useOpenState(openProp, defaultOpen, onOpenChange);
  const open = shownOpen && !readOnly && !disabled;
  useCloseWhenOff(Boolean(disabled || readOnly), shownOpen, setOpenState);
  // A submit that found no range marks the field invalid until one is chosen (form contract, plan C3).
  const [missing, setMissing] = useState(false);
  if (missing && selected) setMissing(false);
  const { status } = resolveValidation({ validationStatus, invalid: invalid || missing, ariaInvalid, fieldStatus });
  const [month, setMonth] = useState<string | undefined>(undefined);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const label = rest["aria-label"];
  // A name given from outside replaces the button's text, so it is joined with the text: "Start date, October 4, 2026"
  // (SF-50). An aria-label is read off the button itself.
  const valueId = `${triggerId}-value`;
  const named = rest["aria-labelledby"] ?? (label ? triggerId : undefined);
  // A form reset returns an uncontrolled picker to its first range (plan C3).
  const initial = useRef(defaultValue);
  useFormReset(rootRef, () => { if (value === undefined) setOwn(initial.current); setMissing(false); }, { form });

  const format = (range: CalendarRange | null) => {
    const start = fromIso(range?.start), end = fromIso(range?.end);
    if (!start || !end) return "";
    const formatter = new Intl.DateTimeFormat(locale, formatOptions);
    return start.getTime() === end.getTime() ? formatter.format(start) : formatter.formatRange(start, end);
  };
  const setOpen = (next: boolean, event?: OpenChangeEvent) => {
    if (next && (readOnly || disabled)) return;
    setOpenState(next, event);
    if (next) setMonth(selected?.start.slice(0, 7));
  };
  // Opened from outside (`open` or `defaultOpen`), the month starts at the range.
  const wasOpen = useRef(false);
  useEffect(() => { if (open && !wasOpen.current) setMonth(selected?.start.slice(0, 7)); wasOpen.current = open; }, [open, selected?.start]);
  const commit = (next: CalendarRange | null, event?: SyntheticEvent) => {
    if (value === undefined) setOwn(next);
    if (!(next === selected || same(next, selected))) onValueChange?.(next, event);
  };
  const finish = (event?: SyntheticEvent) => { setOpen(false, event); document.getElementById(triggerId)?.focus(); };

  const shown = format(selected);
  const trigger = (readOnlyTrigger: boolean) => <button {...rest} ref={ref} id={triggerId} type="button" form={form} aria-labelledby={named ? `${named} ${valueId}` : undefined}
    className="area-date-picker__trigger" disabled={disabled} aria-invalid={status === "error" || undefined} {...validationAttributes(status)}
    // Read-only: a combobox that announces aria-readonly and never opens (a button has no read-only state).
    {...(readOnlyTrigger ? { role: "combobox", "aria-readonly": true, "aria-expanded": false, "data-read-only": "" } : {})}>
    {icon ? <span className="area-date-picker__icon" aria-hidden="true">{icon}</span> : null}
    <span id={valueId} className="area-date-picker__value" data-placeholder={shown ? undefined : ""}>{shown || placeholder}</span>
  </button>;
  const hidden = <>
    {name ? <>
    <FormValue name={`${name}-start`} form={form} disabled={disabled} value={selected?.start ?? ""} />
    <FormValue name={`${name}-end`} form={form} disabled={disabled} value={selected?.end ?? ""} />
  </> : null}
    {/* A button can't be required, so a hidden required value is (plan C3). */}
    <RequiredValue required={required} value={selected ? `${selected.start}/${selected.end}` : ""} form={form} disabled={disabled || readOnly}
      control={() => document.getElementById(triggerId)} onInvalid={() => setMissing(true)} />
  </>;
  const rootClass = datePickerVariants({ variant, size, fullWidth }, cx("area-date-range-picker", className));
  if (readOnly) return <div ref={rootRef} className={rootClass} style={style}>{trigger(true)}{hidden}</div>;
  return <div ref={rootRef} className={rootClass} style={style} data-open={open ? "" : undefined}>
    <Popover className="area-date-picker__panel" align="start"
      open={open} onOpenChange={setOpen} aria-label={typeof label === "string" ? label : labels?.panel ?? "Choose dates"}
      trigger={trigger(false)}>
      {presets?.length ? <div className="area-date-range-picker__presets" role="group" aria-label={labels?.presets ?? "Presets"}>
        {presets.map(preset => {
          const current = same(preset.value, selected);
          return <button key={preset.label} type="button" className="area-menu__item area-date-range-picker__preset" aria-pressed={current} data-selected={current ? "" : undefined}
            onClick={event => { commit(preset.value, event); finish(event); }}>
            <span className="area-menu__text">{preset.label}</span>
            {current ? <span className="area-menu__check" aria-hidden="true"><Glyph name="check" /></span> : null}
          </button>;
        })}
        <div className="area-menu__separator" role="presentation" />
      </div> : null}
      <Calendar variant="plain" selectionMode="range" aria-label={typeof label === "string" ? label : labels?.dates ?? "Dates"} value={selected}
        month={month} onMonthChange={setMonth} visibleMonths={visibleMonths} min={min} max={max} isDateUnavailable={isDateUnavailable}
        today={today} locale={locale} labels={labels} firstDayOfWeek={firstDayOfWeek}
        onValueChange={(next, event) => { commit(next, event); finish(event); }} />
      {clearable ? <div className="area-date-picker__footer">
        <div className="area-menu__separator" role="presentation" />
        <button type="button" className="area-menu__item" disabled={!selected} data-disabled={selected ? undefined : ""}
          onClick={event => { commit(null, event); finish(event); }}>
          <span className="area-menu__text">{labels?.clear ?? "Clear"}</span>
        </button>
      </div> : null}
    </Popover>
    {hidden}
  </div>;
}));
