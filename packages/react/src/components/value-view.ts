import { useRef, useState } from "react";
import { useLayoutEffect } from "./layout-effect.ts";

/**
 * What a family shows of its value beyond the value itself (the typed text, a time's parts, a color's hue), kept beside
 * `useControllableValue`. A held value (`value`) wins: when it changes, or the caller did not take the change it was told,
 * the view is drawn from it again (`draw`), before paint; a change the caller takes, at once or later, keeps the view it
 * was asked with. Returns the view, its setter for what is not a change yet (typing), and `ask`, called with the next
 * value and its view before the caller is told. `ask(…, false)` leaves the view to the user until a value comes: a part
 * still being typed (system review C7C-01 to C7C-04).
 */
export function useValueView<T, V>(value: T | undefined, first: V | (() => V), draw: (value: T) => V) {
  const [view, setView] = useState<V>(first);
  const [turn, setTurn] = useState(0);
  const asked = useRef<{ value: T; view: V } | null>(null);
  const drawn = useRef({ value, turn });
  useLayoutEffect(() => {
    if (drawn.current.value === value && drawn.current.turn === turn) return; // `first` drew it
    const taken = asked.current?.value === value ? asked.current : null;
    // Another value came: what was asked before it is over.
    if (!taken && value !== drawn.current.value) asked.current = null;
    drawn.current = { value, turn };
    if (value !== undefined) setView(() => taken ? taken.view : draw(value));
  }, [value, turn]); // eslint-disable-line react-hooks/exhaustive-deps -- draws when the value moves or was refused, never because `draw` is a new function
  const ask = (next: T, nextView: V, settle = true) => {
    asked.current = { value: next, view: nextView };
    setView(() => nextView);
    if (settle) setTurn(now => now + 1);
  };
  return [view, setView, ask] as const;
}
