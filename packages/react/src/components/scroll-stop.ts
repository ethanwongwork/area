/*
 * When a scroller is a Tab stop (system review SF-49). A keyboard can only scroll what it can focus, so a region that
 * scrolls is a stop; one with nothing to scroll is not, and one drawn in a point (the chart's copy for screen readers)
 * never is. Table, Code block, Scroll area and Diff share it, and name the region they make.
 */
import { useEffect, useState, type RefObject } from "react";
import { observeLayout } from "./after-layout.ts";

/** Whether `ref`'s element has something to scroll. `initial` holds in static markup and until the first measure. */
export function useScrollStop(ref: RefObject<HTMLElement | null>, { initial = true, enabled = true }: { initial?: boolean; enabled?: boolean } = {}): boolean {
  const [stops, setStops] = useState(initial);
  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;
    const measure = () => {
      const style = getComputedStyle(node);
      // `data-fits` is the overflow a flush Table's wrapper takes again once its table no longer fits (table.css).
      const scrolls = (whole: number, shown: number, overflow: string) => shown > 1 && whole > shown + 1 && /auto|scroll/.test(node.dataset.fits ?? overflow);
      const next = scrolls(node.scrollWidth, node.clientWidth, style.overflowX) || scrolls(node.scrollHeight, node.clientHeight, style.overflowY);
      // Losing its tabindex would drop focus to the page: a focused region waits until focus leaves.
      if (next || document.activeElement !== node) setStops(next);
    };
    const later = () => setTimeout(measure);
    node.addEventListener("blur", later);
    const stop = observeLayout([node, node.firstElementChild], measure);
    return () => { stop(); node.removeEventListener("blur", later); };
  }, [ref, enabled]);
  return stops;
}
