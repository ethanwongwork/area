// Form contract helpers (DESIGN_SYSTEM.md form contract; interaction audit 2026-12-11, plan C3). Pickers whose value
// lives in React state rather than in a native control (a button trigger, spin buttons, toggles, tags) use them so a
// form's Reset puts back their first value and `required` stops an empty submit, as a native field's would.
import { useEffect, useRef, type RefObject } from "react";
import { announce } from "./announce.ts";

/**
 * Calls `onReset` after the owning form resets (and its own reset handlers ran), unless one of them prevented it.
 * `anchor` is any element inside the form, or one with a `form` attribute naming it.
 */
export function useFormReset(anchor: RefObject<Element | null>, onReset: () => void, enabled = true): void {
  const latest = useRef(onReset);
  latest.current = onReset;
  useEffect(() => {
    if (!enabled) return;
    const node = anchor.current as (Element & { form?: HTMLFormElement | null }) | null;
    const owner = node?.form ?? node?.closest("form");
    if (!owner) return;
    const reset = (event: Event) => queueMicrotask(() => { if (!event.defaultPrevented) latest.current(); });
    owner.addEventListener("reset", reset);
    return () => owner.removeEventListener("reset", reset);
  }, [anchor, enabled]);
}

export interface RequiredValueProps {
  /** The value the form would check; empty means nothing is chosen. */
  value: string;
  /** Whether the form needs a value. Nothing renders without it. */
  required?: boolean;
  /** A form elsewhere on the page, as the control's own `form`. */
  form?: string;
  /** Disabled and read-only controls are never checked, as native ones are barred from the check. */
  disabled?: boolean;
  /** The visible control, which takes focus when this is the first empty required control in the form. */
  control: () => HTMLElement | null | undefined;
  /** Called when a submit found the value missing, so the control can show and announce it as invalid. */
  onInvalid?: () => void;
}

/**
 * A required value a native control can't hold (React Aria's hidden input, Radix's hidden select): an unnamed,
 * visually hidden, unfocusable `<input required>` holding the picker's value, so the browser's own constraint check
 * blocks the submit. It adds nothing to FormData (no name) and takes no room. On `invalid` the browser's bubble, which
 * would point at this hidden input, is suppressed; the visible control takes focus instead, is marked invalid by its
 * host, and the browser's own message is announced.
 */
export function RequiredValue({ value, required, form, disabled, control, onInvalid }: RequiredValueProps) {
  if (!required) return null;
  return <input className="area-required-value" tabIndex={-1} aria-hidden="true" required form={form} disabled={disabled}
    value={value} onChange={() => undefined}
    onFocus={() => control()?.focus()}
    onInvalid={event => {
      event.preventDefault();
      onInvalid?.();
      const input = event.currentTarget;
      const elements = input.form ? Array.from(input.form.elements) as Array<Element & { willValidate?: boolean; validity?: ValidityState }> : [];
      const first = elements.find(element => element.willValidate && element.validity && !element.validity.valid);
      if (first && first !== input) return;
      control()?.focus();
      if (input.validationMessage) announce(input.validationMessage);
    }} />;
}
