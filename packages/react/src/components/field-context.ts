/**
 * How Field reaches its control (quality 2026-12-11, A2). Field puts the control's id, label, description, validation,
 * required and disabled state in a context, and the control reads it with `useFieldControl`. Area's own controls are
 * marked with `fieldControl`, so Field knows that its child (or the trigger of a Tooltip, Toggletip, Hover card or
 * Popover around it) reads the context, and doesn't clone it. A child that isn't marked (a native element, another
 * library's control, an app's own component) still gets the same props by `cloneElement`, as before.
 *
 * The context names the component it is for, so a control's own inner controls (a Combobox's Input, a picker's search
 * box) never take the field's id as well. Both paths merge with `mergeFieldControlProps`, so a field renders the same
 * HTML either way.
 */
import { createContext, useContext } from "react";
import type { AriaAttributes, FormEvent } from "react";

/** What Field gives its control. */
export interface FieldControlState {
  /** The control's id, which the label's `for` points at. */
  id: string;
  /** The label's id, when the field has a label. */
  labelId?: string;
  /** The ids of the description, validation message and character count, in that order. */
  describedBy?: string;
  /** The validation message's id, when it is an error. */
  errorMessage?: string;
  /** True when the validation message is an error. */
  invalid: boolean;
  /** How the validation message is painted. */
  validationStatus?: "error" | "success" | "warning";
  required?: boolean;
  disabled?: boolean;
  /** Counts what is typed, for `characterCount`; calls the control's own `onInput` first. */
  onTyped?: (event: FormEvent<HTMLElement>) => void;
}

/** The props Field sets on its control. */
export interface FieldControlProps extends AriaAttributes {
  id?: string;
  disabled?: boolean;
  required?: boolean;
  "data-validation-status"?: "error" | "success" | "warning";
  onInput?: (event: FormEvent<HTMLElement>) => void;
}

interface FieldControlContextValue {
  /** The component the field's state is for: its control's type. */
  target: unknown;
  state: FieldControlState;
}

export const FieldControlContext = /* @__PURE__ */ createContext<FieldControlContextValue | null>(null);

const CONTROLS = new WeakSet<object>();

/** Marks a component as one that reads `useFieldControl`, so a Field around it passes its state by context. */
export function fieldControl<T extends object>(component: T): T {
  CONTROLS.add(component);
  return component;
}

/** Whether a component reads `useFieldControl` (it was marked with `fieldControl`). */
export function isFieldControl(type: unknown): boolean {
  return (typeof type === "object" || typeof type === "function") && type !== null && CONTROLS.has(type);
}

export function mergeIds(...values: Array<string | undefined>): string | undefined {
  const ids = values.flatMap((value) => value?.trim().split(/\s+/) ?? []).filter(Boolean);
  return ids.length ? [...new Set(ids)].join(" ") : undefined;
}

/** What the field sets on a control: its own ids kept first, the field's state winning where it says. */
export function fieldControlOverrides(own: FieldControlProps, field: FieldControlState): FieldControlProps {
  return {
    id: field.id,
    "aria-labelledby": field.labelId ? mergeIds(own["aria-labelledby"], field.labelId) : own["aria-labelledby"],
    "aria-describedby": mergeIds(own["aria-describedby"], field.describedBy),
    "aria-errormessage": field.errorMessage ?? own["aria-errormessage"],
    "aria-invalid": field.invalid ? true : own["aria-invalid"],
    "data-validation-status": field.validationStatus,
    required: field.required || own.required || undefined,
    disabled: field.disabled || own.disabled || undefined,
    ...(field.onTyped ? {
      onInput: (event: FormEvent<HTMLElement>) => {
        own.onInput?.(event);
        field.onTyped!(event);
      },
    } : {}),
  };
}

/** The control's props with the field's merged in (`fieldControlOverrides`). */
export function mergeFieldControlProps<P extends FieldControlProps>(own: P, field: FieldControlState): P {
  return { ...own, ...fieldControlOverrides(own, field) };
}

// Inside `forwardRef(function Input(props, ref) { … })`, the name `Input` is the render function, not the forwardRef
// object the element's type is, so either names the target.
const isTarget = (target: unknown, type: unknown) => target === type || (typeof target === "object" && target !== null && (target as { render?: unknown }).render === type);

/**
 * A control's props with its Field's state merged in: its id, `aria-labelledby`, `aria-describedby`,
 * `aria-errormessage`, `aria-invalid`, `required` and `disabled`. Outside a Field, or in a Field whose control is
 * another component, the props come back as they are. `type` is the component itself, marked with `fieldControl` (or, inside `forwardRef`, its render function).
 */
export function useFieldControl<P extends object>(type: unknown, props: P): P {
  const field = useContext(FieldControlContext);
  return field && isTarget(field.target, type) ? mergeFieldControlProps(props as P & FieldControlProps, field.state) : props;
}
