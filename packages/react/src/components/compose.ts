/*
 * A consumer's event handlers and a component's own, both run (system review SF-54): theirs first, and theirs can call
 * preventDefault to keep the component's from running. Every part that spreads native props beside handlers of its own
 * takes them through here, so neither side's is dropped.
 */
export const compose = <E,>(theirs: unknown, ours: (event: E) => void) => (event: E) => {
  if (typeof theirs === "function") theirs(event);
  if (!(event as { defaultPrevented?: boolean }).defaultPrevented) ours(event);
};

/** A surface's own props over the consumer's, with every event handler both have composed. */
export function composeProps<P extends object>(theirs: object, ours: P): P {
  const both = { ...ours } as Record<string, unknown>;
  for (const [name, handler] of Object.entries(ours)) {
    const own = (theirs as Record<string, unknown>)[name];
    if (/^on[A-Z]/.test(name) && typeof handler === "function" && typeof own === "function") both[name] = compose(own, handler as (event: unknown) => void);
  }
  return both as P;
}
