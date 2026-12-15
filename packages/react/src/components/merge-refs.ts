/**
 * One element, several refs: a forwarded ref and the component's own (quality 2026-12-11, A3).
 *
 * `useMergedRefs` returns one callback ref that stays the same while the refs it merges do, so React attaches it once
 * instead of detaching and re-attaching on every render, and a consumer's callback ref is not called with `null` and
 * the node again each time. It takes function and object refs, and follows both React versions Area supports:
 * - React 19: a callback ref may return a cleanup. When any merged ref returns one, the merged ref returns a cleanup
 *   that runs those cleanups and sets every other ref to `null`.
 * - React 18.3: the return value is ignored and React calls the merged ref with `null`, which reaches every ref.
 *
 * Components never merge refs by hand; `cohesion.test.mjs` fails on an inline merge.
 */
import { useCallback } from "react";
import type { Ref, RefCallback } from "react";

type PossibleRef<T> = Ref<T> | undefined | null;
type Cleanup = () => void;

/** Sets one ref to a value. Returns the cleanup a React 19 callback ref gave back, if any. */
export function setRef<T>(ref: PossibleRef<T>, value: T | null): Cleanup | void {
  if (typeof ref === "function") {
    const cleanup = (ref as (value: T | null) => unknown)(value);
    return typeof cleanup === "function" ? cleanup as Cleanup : undefined;
  }
  if (ref) (ref as { current: T | null }).current = value;
}

/** A callback ref that sets every ref given. Not memoised: inside a component, use `useMergedRefs`. */
export function mergeRefs<T>(...refs: Array<PossibleRef<T>>): RefCallback<T> {
  return (node: T | null) => {
    let hasCleanup = false;
    const cleanups = refs.map((ref) => {
      const cleanup = setRef(ref, node);
      if (cleanup) hasCleanup = true;
      return cleanup;
    });
    if (!hasCleanup) return;
    return () => {
      cleanups.forEach((cleanup, index) => {
        if (cleanup) cleanup();
        else setRef(refs[index], null);
      });
    };
  };
}

/** One stable callback ref for every ref given; it changes only when one of them does. */
export function useMergedRefs<T>(...refs: Array<PossibleRef<T>>): RefCallback<T> {
  // The refs are the dependencies: the merged ref is rebuilt exactly when one of them changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the dependency list is the refs themselves
  return useCallback(mergeRefs(...refs), refs);
}
