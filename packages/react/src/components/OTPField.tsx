// OTPField: a one-time code drawn as a row of character slots over one real input. Spec: docs/specs/otp-field.md.
import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { fieldControl, useFieldControl } from "./field-context.ts";
import { useMergedRefs } from "./merge-refs.ts";
import type { ChangeEvent, ClipboardEvent, CompositionEvent, InputHTMLAttributes, KeyboardEvent, ReactNode, SyntheticEvent } from "react";
import { otpFieldVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { Glyph } from "./Glyph.tsx";
import { resolveValidation, validationAttributes, type ValidationStatus } from "./validation.ts";
import { composing } from "./composing.ts";
import { useFormReset } from "./form-value.tsx";

type Manifest = VariantProps<typeof MANIFESTS.otpField>;

export interface OTPFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "value" | "defaultValue" | "onChange" | "type" | "pattern" | "maxLength"> {
  /** How many characters the code has. */
  length?: number;
  /** The code (controlled). */
  value?: string;
  /** The characters it starts with, uncontrolled; empty by default. */
  defaultValue?: string;
  /** Called with the cleaned code and the change or paste event that made it. */
  onValueChange?: (value: string, event: ChangeEvent<HTMLInputElement> | ClipboardEvent<HTMLInputElement>) => void;
  /** Once every slot is filled, with the code. */
  onComplete?: (value: string) => void;
  /** Slots per group, start to end ([3, 3] draws "123 – 456"); the groups add up to `length`. */
  groups?: number[];
  /** Which characters a slot takes: digits (default) or letters and digits. Pasted spaces and dashes are dropped. */
  characters?: "digits" | "alphanumeric";
  /** What a form says when `required` and only part of the code is entered; "Enter all 6 characters" by default. */
  incompleteMessage?: string;
  /** Draws each entered character as a dot. */
  mask?: boolean;
  /** The slots' treatment, as Input's; outline by default. */
  variant?: Manifest["variant"];
  /** The slots' height, as Input's; md by default. */
  size?: Manifest["size"];
  /** Marks the code as wrong: the danger edge and `aria-invalid`. */
  invalid?: boolean;
  /** Semantic validation paint, as Input's: `error` (also `invalid`), `success` or `warning`. A Field passes its own. */
  validationStatus?: ValidationStatus;
  /** Internal Field-to-control validation bridge; plain HTML uses the matching data attribute. */
  "data-validation-status"?: ValidationStatus;
  /** Class and style of the row of slots, the outer element. */
  className?: string;
  /** Style for the row of slots, the outer element. */
  style?: InputHTMLAttributes<HTMLInputElement>["style"];
}

const FILTER = { digits: /[^0-9]/g, alphanumeric: /[^0-9A-Za-z]/g };
const PATTERN = { digits: "[0-9]*", alphanumeric: "[0-9A-Za-z]*" };

/**
 * A field for a one-time code. One real input sits over the slots, transparent, so the code is one control
 * with one name, one value and one Tab stop, and the platform's own editing works: SMS and password-manager
 * autofill (`autocomplete="one-time-code"` only applies to a single field), paste (spaces and dashes dropped),
 * Backspace, arrows, undo and select-all. The slots only draw it: the character in each, the caret in the
 * slot it will fill, the selection.
 */
export const OTPField = /* @__PURE__ */ fieldControl(/* @__PURE__ */ forwardRef<HTMLInputElement, OTPFieldProps>(function OTPField(
  props,
  ref,
) {
  // A Field around it passes its id, description and state by context (field-context.ts).
  const { length = 6, value, defaultValue = "", onValueChange, onComplete, groups, characters = "digits", mask, variant, size, invalid,
    disabled, readOnly, className, style, onFocus, onBlur, onSelect, onKeyUp, onKeyDown, onPointerUp, onPaste, autoComplete = "one-time-code",
    inputMode, onCompositionEnd, incompleteMessage = `Enter all ${length} characters`, validationStatus, "aria-invalid": ariaInvalid, "data-validation-status": fieldStatus, ...rest } = useFieldControl(OTPField, props);
  // Full-width digits and letters (a Japanese keyboard's) fold to their ASCII forms before the filter (Q19).
  const clean = useCallback((text: string) => text.normalize("NFKC").replace(FILTER[characters], "").slice(0, length), [characters, length]);
  const [own, setOwn] = useState(() => clean(defaultValue));
  const code = clean(value ?? own);
  // The latest code, so a composition's end and the input event after it apply one change once.
  const codeNow = useRef(code);
  codeNow.current = code;
  // While an input method composes, the input shows its text as typed; the code is cleaned when it ends (Q19).
  const [composed, setComposed] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  // A code short of its length isn't the required code: the input holds the message until every slot is filled, so a form
  // can't submit half of one (F-24). An empty field keeps the browser's own "Fill out this field".
  const partial = Boolean(rest.required) && !disabled && !readOnly && code.length > 0 && code.length < length;
  useEffect(() => { inputRef.current?.setCustomValidity(partial ? incompleteMessage : ""); }, [partial, incompleteMessage]);
  // A form reset puts back the first code (plan C3).
  useFormReset(inputRef, () => { if (value === undefined) setOwn(clean(defaultValue)); setComposed(null); });
  const setRefs = useMergedRefs(inputRef, ref);
  const [focused, setFocused] = useState(false);
  const [selection, setSelection] = useState<[number, number]>([0, 0]);

  const readSelection = useCallback(() => {
    const input = inputRef.current;
    if (!input) return;
    const start = input.selectionStart ?? input.value.length, end = input.selectionEnd ?? input.value.length;
    // A caret before a typed character selects it, so the next key replaces that slot rather than pushing the code
    // along (input-otp). The append position stays a caret.
    if (start === end && start < input.value.length && document.activeElement === input) {
      input.setSelectionRange(start, start + 1);
      setSelection([start, start + 1]);
      return;
    }
    setSelection([start, end]);
  }, []);

  // Left and Right move one slot, from the selected slot rather than its edges.
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    const input = inputRef.current;
    if (event.defaultPrevented || !input || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const at = input.selectionStart ?? 0;
    const length = input.value.length;
    const rtl = getComputedStyle(input).direction === "rtl";
    const back = (event.key === "ArrowLeft") !== rtl;
    const next = back ? Math.max(0, at - 1) : Math.min(length, at + 1);
    input.setSelectionRange(next, next < length ? next + 1 : next);
    readSelection();
  };

  // Deleting doesn't always fire `select`; the document's selectionchange follows the caret everywhere.
  useEffect(() => {
    if (!focused) return;
    const onChange = () => { if (document.activeElement === inputRef.current) readSelection(); };
    document.addEventListener("selectionchange", onChange);
    return () => document.removeEventListener("selectionchange", onChange);
  }, [focused, readSelection]);

  const apply = (text: string, event: SyntheticEvent<HTMLInputElement>) => {
    const before = codeNow.current;
    const next = clean(text);
    if (next === before) {
      // A rejected character: the input shows it until React restores the value; keep the caret where it was.
      return;
    }
    codeNow.current = next;
    if (value === undefined) setOwn(next);
    onValueChange?.(next, event as ChangeEvent<HTMLInputElement>);
    if (next.length === length && before.length < length) onComplete?.(next);
  };
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    // Mid-composition the text isn't the code yet: rewriting it would break the composition (Q19).
    if (composing(event.nativeEvent as InputEvent)) { setComposed(event.target.value); return; }
    setComposed(null);
    apply(event.target.value, event);
  };
  const handleCompositionEnd = (event: CompositionEvent<HTMLInputElement>) => {
    onCompositionEnd?.(event);
    setComposed(null);
    apply(event.currentTarget.value, event);
  };

  // A paste is cleaned before it is inserted: the input's maxLength would otherwise cut "123 456" at its space.
  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(event);
    const input = inputRef.current;
    if (event.defaultPrevented || !input || readOnly || disabled) return;
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(FILTER[characters], "");
    const start = input.selectionStart ?? code.length, end = input.selectionEnd ?? code.length;
    const next = clean(code.slice(0, start) + pasted + code.slice(end));
    const caret = Math.min(start + pasted.length, next.length);
    if (next !== code) {
      if (value === undefined) setOwn(next);
      onValueChange?.(next, event);
      if (next.length === length && code.length < length) onComplete?.(next);
    }
    requestAnimationFrame(() => { input.setSelectionRange(caret, caret); readSelection(); });
  };

  // A press anywhere on the row puts the caret where the code continues (the slots are drawn, not typed into).
  const toEnd = () => {
    const input = inputRef.current;
    if (!input) return;
    requestAnimationFrame(() => {
      const end = input.value.length;
      input.setSelectionRange(end, end);
      readSelection();
    });
  };

  const [start, end] = selection;
  const caretAt = Math.min(start, length - 1);
  const slots: ReactNode[] = [];
  const sizes = groups && groups.reduce((sum, n) => sum + n, 0) === length ? groups : [length];
  let index = 0;
  sizes.forEach((count, group) => {
    if (group > 0) {
      slots.push(<span key={`sep-${group}`} className="area-otp-field__separator" aria-hidden="true"><Glyph name="subtract" /></span>);
    }
    const cells: ReactNode[] = [];
    for (let i = 0; i < count; i++, index++) {
      const char = code[index];
      const active = focused && !disabled && (start === end ? index === caretAt : index >= start && index < end);
      cells.push(
        <span key={index} className="area-otp-field__slot" data-active={active ? "" : undefined} data-filled={char ? "" : undefined}>
          {char ? <span className="area-otp-field__char">{mask ? "•" : char}</span> : null}
          {active && start === end && !char ? <span className="area-otp-field__caret" /> : null}
        </span>,
      );
    }
    // The drawn slots repeat the real input's value, so assistive tech reads only the input (no double reading).
    slots.push(<span key={`group-${group}`} className="area-otp-field__group" aria-hidden="true">{cells}</span>);
  });

  const { invalid: isInvalid, status } = resolveValidation({ validationStatus, invalid, ariaInvalid, fieldStatus });
  return (
    <div
      className={otpFieldVariants({ variant, size }, className)}
      style={style}
      {...validationAttributes(status)}
      data-disabled={disabled ? "" : undefined}
      data-read-only={readOnly ? "" : undefined}
      translate="no"
    >
      {slots}
      <input
        ref={setRefs}
        {...rest}
        className="area-otp-field__control"
        type={mask ? "password" : "text"}
        inputMode={inputMode ?? (characters === "digits" ? "numeric" : "text")}
        pattern={PATTERN[characters]}
        autoComplete={autoComplete}
        maxLength={length}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        value={composed ?? code}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={isInvalid || undefined}
        onChange={handleChange}
        onCompositionEnd={handleCompositionEnd}
        onFocus={event => { onFocus?.(event); setFocused(true); toEnd(); }}
        onBlur={event => { onBlur?.(event); setFocused(false); }}
        onSelect={event => { onSelect?.(event); readSelection(); }}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onKeyUp={event => { onKeyUp?.(event); readSelection(); }}
        onPointerUp={event => { onPointerUp?.(event); toEnd(); }}
      />
    </div>
  );
}));
