import { useState } from "react";

/**
 * A value the caller holds (`value`) or the component does (starting at `initial`), told through `onChange` with whatever
 * the family passes beside it (its event). The component's own is set first, then the caller is told. Returns the value,
 * the setter, and `put`, which sets the component's own and tells no one (a form reset, a draft sent). Both leave a value
 * the caller holds alone.
 *
 * For a value that is one or the other (system review K-03). A family that tells only a change checks before it sets, and
 * one that cleans what it is given cleans `value` before it passes it. `nullable`: a held `null` is a value (nothing is
 * chosen), not a caller that holds none.
 */
export function useControllableValue<T, D extends T | undefined, Told extends T, A extends unknown[]>(
  value: T | undefined, initial: D | (() => D), onChange: ((value: Told, ...details: A) => void) | undefined, nullable = false,
) {
  const [own, setOwn] = useState<T | D>(initial);
  const put = (next: T | D) => { if (value === undefined) setOwn(() => next); };
  const set = (next: Told, ...details: A) => { put(next); onChange?.(next, ...details); };
  return [(nullable && value === null ? value : value ?? own) as T | D, set, put] as const;
}
