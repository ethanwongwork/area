// Form contract helpers (DESIGN_SYSTEM.md form contract; interaction audit 2026-12-11, plan C3). Pickers whose value
// lives in React state rather than in a native control (a button trigger, spin buttons, toggles, tags) use them so a
// form's Reset puts back their first value and `required` stops an empty submit, as a native field's would.
import { useEffect, useRef, type Ref, type RefObject } from "react";
import { announce } from "./announce.ts";

/**
 * Calls `onReset` after the owning form resets (and its own reset handlers ran), unless one of them prevented it.
 * `anchor` is any element inside the form, or a control with a `form` attribute naming it; `form` names one for an anchor
 * that takes none (a picker's root). The only reset listener in the package (SF-45): the form is looked up after every
 * render, so a control that moves to another form, or is handed another `form`, still resets with its own.
 */
export function useFormReset(anchor: RefObject<Element | null>, onReset: () => void, { enabled = true, form }: { enabled?: boolean; form?: string } = {}): void {
  const latest = useRef(onReset);
  latest.current = onReset;
  const heard = useRef<{ owner: Element; stop: () => void } | null>(null);
  // The lookup runs after every render; the listener is added again only when the form is another one (PR-15).
  useEffect(() => {
    const node = enabled ? anchor.current as (Element & { form?: HTMLFormElement | null }) | null : null;
    const owner = (form ? node?.ownerDocument.getElementById(form) : node?.form ?? node?.closest("form")) ?? null;
    if (owner === (heard.current?.owner ?? null)) return;
    heard.current?.stop();
    heard.current = null;
    if (!owner) return;
    const reset = (event: Event) => queueMicrotask(() => { if (!event.defaultPrevented) latest.current(); });
    owner.addEventListener("reset", reset);
    heard.current = { owner, stop: () => owner.removeEventListener("reset", reset) };
  });
  useEffect(() => () => { heard.current?.stop(); heard.current = null; }, []);
}

export interface FormValueProps {
  /** The name the value submits under; nothing renders without it. */
  name?: string;
  /** One value, or one entry per value of a set. */
  value: string | readonly string[];
  /** The id of a form elsewhere on the page. */
  form?: string;
  /** A disabled control submits nothing, as a native one. */
  disabled?: boolean;
  inputRef?: Ref<HTMLInputElement>;
}

/** What a control with no native value of its own sends with the form. Every family's hidden input is this one (SF-45),
 * so `form` and `disabled` always reach it. */
export function FormValue({ name, value, form, disabled, inputRef }: FormValueProps) {
  if (!name) return null;
  if (typeof value === "string") return <input ref={inputRef} type="hidden" name={name} form={form} disabled={disabled} value={value} />;
  return <>{value.map((entry, index) => <input key={index} type="hidden" name={name} form={form} disabled={disabled} value={entry} />)}</>;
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
