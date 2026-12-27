import { useState } from "react";

/**
 * A value the caller holds (`value`) or the component does (starting at `initial`), told through `onChange` with whatever
 * the family passes beside it (its event). The component's own is set first, then the caller is told. Returns the value,
 * the setter, and `put`, which sets the component's own and tells no one (a form reset, a draft sent). Both leave a value
 * the caller holds alone.
 *
 * For a value that is one or the other and told as given (system review K-03). A picker whose value can be `null`, tells
 * only a change, or cleans what it is given keeps its own state.
 */
export function useControllableValue<T, D extends T | undefined, Told extends T, A extends unknown[]>(
  value: T | undefined, initial: D | (() => D), onChange: ((value: Told, ...details: A) => void) | undefined,
) {
  const [own, setOwn] = useState<T | D>(initial);
  const put = (next: T | D) => { if (value === undefined) setOwn(() => next); };
  const set = (next: Told, ...details: A) => { put(next); onChange?.(next, ...details); };
  return [value ?? own, set, put] as const;
}
