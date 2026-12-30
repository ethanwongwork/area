import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { fromIso, parseDate, toIso, useLocale } from "./dates.ts";
import { useControllableValue } from "./controllable-value.ts";
import { useValueView } from "./value-view.ts";
import { fieldControl, useFieldControl } from "./field-context.ts";
import type { ButtonHTMLAttributes, KeyboardEvent, ReactNode, SyntheticEvent } from "react";
import { datePickerVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { Calendar, type CalendarLabels } from "./Calendar.tsx";
import { Input } from "./Input.tsx";
import { Popover } from "./Popover.tsx";
import { useCloseWhenOff, useOpenState, type OpenChangeEvent } from "./overlay.ts";
import { resolveValidation, validationAttributes, type ValidationStatus } from "./validation.ts";
import { composing } from "./composing.ts";
import { FormValue, RequiredValue, useFormReset } from "./form-value.tsx";

type Manifest = VariantProps<typeof MANIFESTS.datePicker>;

export interface DatePickerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange" | "type"> {
  /** The date as "YYYY-MM-DD" (controlled); null for none. */
  value?: string | null;
  /** The date it starts with (YYYY-MM-DD), uncontrolled; none by default. */
  defaultValue?: string | null;
  /** Called with the chosen date (YYYY-MM-DD), or null when it is cleared. */
  onValueChange?: (value: string | null, event?: SyntheticEvent) => void;
  /** Shown while no date is set. */
  placeholder?: ReactNode;
  /** A leading glyph in the field (a calendar). */
  icon?: ReactNode;
  /** The trigger's treatment; outline by default. */
  variant?: Manifest["variant"];
  /** The trigger's height, as Select's; md by default. */
  size?: Manifest["size"];
  /** Stretch to the width of the container. */
  fullWidth?: boolean;
  /** Marks the date as wrong: the danger edge and `aria-invalid`. */
  invalid?: boolean;
  /** Semantic validation paint, as Input's: `error` (also `invalid`), `success` or `warning`. A Field passes its own. */
  validationStatus?: ValidationStatus;
  /** Internal Field-to-control validation bridge; plain HTML uses the matching data attribute. */
  "data-validation-status"?: ValidationStatus;
  /**
   * Shows a date set elsewhere: the field stays focusable and readable (a combobox with `aria-readonly`), the calendar
   * doesn't open and the date can't change, as Radio group's and Input's read-only.
   */
  readOnly?: boolean;
  /** Submits the date ("YYYY-MM-DD") under this name. */
  name?: string;
  /** A form cannot submit without a date: the field takes focus, shows the error and the browser's message is said. */
  required?: boolean;
  /** Earliest and latest choosable dates, "YYYY-MM-DD". */
  min?: string;
  /** The latest date that can be chosen (YYYY-MM-DD). */
  max?: string;
  /** Returns true for a date (YYYY-MM-DD) that cannot be chosen. */
  isDateUnavailable?: (date: string) => boolean;
  /** Today's date for the calendar's mark, "YYYY-MM-DD" (defaults to the clock). */
  today?: string;
  /** The language the date and the calendar are written in (BCP 47); the browser's by default. */
  locale?: string;
  /** The day each calendar week starts on, 0 for Sunday; as Calendar's by default. */
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** How the field shows the date; the full date by default ("October 5, 2026"). */
  formatOptions?: Intl.DateTimeFormatOptions;
  /**
   * The fixed words, to translate them, with Calendar's: the panel's name without an `aria-label` ("Choose a date"), the
   * typed field ("Date") and the Clear row.
   */
  labels?: CalendarLabels & { panel?: string; date?: string; clear?: string };
  /** Offer a Clear row under the calendar. */
  clearable?: boolean;
  /** The calendar is open (controlled); `defaultOpen` opens it at first. */
  open?: boolean;
  /** Whether the calendar starts open, uncontrolled; closed by default. */
  defaultOpen?: boolean;
  /** Called when the calendar opens or closes. `event` is what did it, absent where nothing was pressed. */
  onOpenChange?: (open: boolean, event?: OpenChangeEvent) => void;
}

const FULL_DATE: Intl.DateTimeFormatOptions = { month: "long", day: "numeric", year: "numeric" };

/**
 * A field showing a date that opens a Popover: the date as text (type one and press Enter) above a
 * Calendar (pick one), and a Clear row. Picking a day sets it and closes; focus returns to the field.
 * The calendar keeps its own keyboard (arrows by day and week, Page keys by month).
 */
export const DatePicker = /* @__PURE__ */ fieldControl(/* @__PURE__ */ forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(
  props, ref,
) {
  // A Field around it passes its id, description and state by context (field-context.ts).
  const { value, defaultValue = null, onValueChange, placeholder = "Pick a date", icon, variant, size, fullWidth, invalid, validationStatus, readOnly,
    name, required, min, max, isDateUnavailable, today, locale: localeProp, labels, firstDayOfWeek, formatOptions = FULL_DATE, clearable = true, open: openProp, defaultOpen,
    onOpenChange, disabled, className, style, form, id: idProp, "aria-invalid": ariaInvalid, "data-validation-status": fieldStatus, ...rest } = useFieldControl(DatePicker, props);
  const locale = useLocale(localeProp);
  const generated = useId();
  const triggerId = idProp ?? `${generated}-trigger`;
  const [selected, setSelected, putSelected] = useControllableValue(value, defaultValue, onValueChange, true);
  // The ref and the native props reach the trigger, where Field's id lands (as Custom select's).
  const [shownOpen, setOpenState] = useOpenState(openProp, defaultOpen, onOpenChange);
  const open = shownOpen && !readOnly && !disabled;
  useCloseWhenOff(Boolean(disabled || readOnly), shownOpen, setOpenState);
  // A submit that found no date marks the field invalid until one is chosen (form contract, plan C3).
  const [missing, setMissing] = useState(false);
  if (missing && selected) setMissing(false);
  const { status } = resolveValidation({ validationStatus, invalid: invalid || missing, ariaInvalid, fieldStatus });
  const [month, setMonth] = useState<string | undefined>(undefined);
  const [textInvalid, setTextInvalid] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const initial = useRef(defaultValue);
  const format = (iso: string | null) => { const date = fromIso(iso); return date ? new Intl.DateTimeFormat(locale, formatOptions).format(date) : ""; };
  // The typed field's text: a date the page refused gives way to the one it holds (C7C-04).
  const [text, setText, ask] = useValueView(value, "", format);
  const label = rest["aria-label"];
  // A name given from outside replaces the button's text, so it is joined with the text: "Start date, October 4, 2026"
  // (SF-50). An aria-label is read off the button itself.
  const valueId = `${triggerId}-value`;
  const named = rest["aria-labelledby"] ?? (label ? triggerId : undefined);
  // Today is read after mount, as Calendar's, so server and client render the same markup (quality 2026-12-11, R5).
  const [clientToday, setClientToday] = useState<string | null>(null);
  useEffect(() => { if (!today) setClientToday(toIso(new Date())); }, [today]);
  const todayShown = today ?? clientToday;

  const prepare = () => { setText(format(selected)); setTextInvalid(false); setMonth(selected?.slice(0, 7)); };
  const setOpen = (next: boolean, event?: OpenChangeEvent) => {
    if (next && (readOnly || disabled)) return;
    setOpenState(next, event);
    if (next) prepare();
  };
  // Opened from outside (`open` or `defaultOpen`), the panel starts from the date as it is.
  const wasOpen = useRef(false);
  useEffect(() => { if (open && !wasOpen.current) prepare(); wasOpen.current = open; }, [open]); // eslint-disable-line react-hooks/exhaustive-deps -- prepares once per opening; prepare is a new function each render
  const told = useRef(selected);
  told.current = selected;
  const commit = (next: string | null, event?: SyntheticEvent) => {
    // Enter commits and then closes, and the field's blur would commit again before React has rendered: told once.
    if (next !== told.current) { told.current = next; ask(next, format(next)); setSelected(next, event); }
  };
  const finish = (event?: SyntheticEvent) => { setOpen(false, event); document.getElementById(triggerId)?.focus(); };
  const allowed = (iso: string) => (!min || iso >= min) && (!max || iso <= max) && !isDateUnavailable?.(iso);

  const commitText = (event: SyntheticEvent) => {
    // The field's own words, left as they were, are the date it holds, whatever the format (SF-50).
    if (text === format(selected)) { setTextInvalid(false); return true; }
    const next = parseDate(text, locale);
    if (next === undefined || (next && !allowed(next))) { setTextInvalid(true); return false; }
    setTextInvalid(false);
    commit(next, event);
    if (next) setMonth(next.slice(0, 7));
    return true;
  };
  const handleTextKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && !composing(event)) { event.preventDefault(); if (commitText(event)) finish(event); }
  };

  // A form reset returns an uncontrolled picker to its first date.
  useFormReset(rootRef, () => { putSelected(initial.current); setMissing(false); }, { form });

  const shown = format(selected);
  const trigger = (readOnlyTrigger: boolean) => <button {...rest} ref={ref} id={triggerId} type="button" form={form} aria-labelledby={named ? `${named} ${valueId}` : undefined}
    className="area-date-picker__trigger" disabled={disabled} aria-invalid={status === "error" || undefined} {...validationAttributes(status)}
    // Read-only: a combobox that announces aria-readonly and never opens (a button has no read-only state).
    {...(readOnlyTrigger ? { role: "combobox", "aria-readonly": true, "aria-expanded": false, "data-read-only": "" } : {})}>
    {icon ? <span className="area-date-picker__icon" aria-hidden="true">{icon}</span> : null}
    <span id={valueId} className="area-date-picker__value" data-placeholder={shown ? undefined : ""}>{shown || placeholder}</span>
  </button>;
  const hidden = <>
    <FormValue name={name} form={form} disabled={disabled} value={selected ?? ""} />
    {/* A button can't be required, so a hidden required value is (plan C3). */}
    <RequiredValue required={required} value={selected ?? ""} form={form} disabled={disabled || readOnly} control={() => document.getElementById(triggerId)}
      onInvalid={() => setMissing(true)} />
  </>;
  if (readOnly) return <div ref={rootRef} className={datePickerVariants({ variant, size, fullWidth }, className)} style={style}>
    {trigger(true)}
    {hidden}
  </div>;
  return <div ref={rootRef}
    className={datePickerVariants({ variant, size, fullWidth }, className)} style={style} data-open={open ? "" : undefined}>
    <Popover className="area-date-picker__panel" align="start" open={open} onOpenChange={setOpen}
      aria-label={typeof label === "string" ? label : labels?.panel ?? "Choose a date"}
      trigger={trigger(false)}>
      <Input size="sm" fullWidth aria-label={labels?.date ?? "Date"} value={text} invalid={textInvalid} placeholder={todayShown ? format(todayShown) : undefined}
        onChange={event => { setText(event.target.value); setTextInvalid(false); }} onKeyDown={handleTextKey}
        onFocus={event => { const field = event.currentTarget; requestAnimationFrame(() => field.select()); }}
        onBlur={event => { if (text !== format(selected)) commitText(event); }} />
      <Calendar variant="plain" aria-label={typeof label === "string" ? label : labels?.date ?? "Date"} value={selected}
        month={month} onMonthChange={setMonth} min={min} max={max} isDateUnavailable={isDateUnavailable} today={today}
        locale={locale} labels={labels} firstDayOfWeek={firstDayOfWeek}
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
