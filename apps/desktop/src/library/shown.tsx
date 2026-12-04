/**
 * What the Canvas shows, which follows a move a frame after the tabs and the Sidebar (pages/library-lab.tsx). The page
 * gives it once; the Canvas's header reads it, so the path, the title and the view's controls change with the page they
 * describe, never a frame before it (a header rebuilt in the frame of the click delayed the click's own feedback, the
 * tab's plate and the row's highlight, by ~100 ms: responsiveness pass, 2026-11-25).
 */
import { createContext, startTransition, useContext, useEffect, useState } from "react";
import type { Location } from "./model.ts";
import { useLocation } from "./store.ts";

/** What the Canvas shows: its location and whether the right panel is beside it, decided together in one render. */
export const ShownLocation = createContext<{ at: Location; panel: boolean } | null>(null);

/** The location the Canvas shows (the live one outside the page). */
export function useShownLocation(): Location {
  const live = useLocation();
  return useContext(ShownLocation)?.at ?? live;
}
/** Whether the right panel is beside the Canvas now (`live` outside the page). */
export function useShownPanel(live: boolean): boolean {
  return useContext(ShownLocation)?.panel ?? live;
}

/**
 * `value`, a frame late: the render that shows it starts only after the frame that paints the click's own feedback
 * (`useDeferredValue` alone let React's deferred render land before that frame, so the click still waited for the page:
 * 120–270 ms). Interruptible like any transition; a newer value replaces one not yet shown.
 */
export function useAfterPaint<T>(value: T): T {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (Object.is(shown, value)) return;
    const show = () => startTransition(() => setShown(value));
    // A hidden window paints no frames (no animation frame comes): show it at once. A frame that is slow to come never
    // holds the page back for more than a tenth of a second.
    if (typeof document !== "undefined" && document.hidden) { show(); return; }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const frame = requestAnimationFrame(() => { timer = setTimeout(show, 0); });
    const fallback = setTimeout(show, 100);
    return () => { cancelAnimationFrame(frame); clearTimeout(fallback); if (timer !== undefined) clearTimeout(timer); };
  }, [value, shown]);
  return shown;
}
