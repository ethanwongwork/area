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
      const { overflowX, overflowY } = getComputedStyle(node);
      const fits = node.hasAttribute("data-fits"); // a flush Table's wrapper, a scroller again once its table no longer fits
      const scrolls = (whole: number, shown: number, overflow: string) => shown > 1 && whole > shown + 1 && (fits || /auto|scroll/.test(overflow));
      const next = scrolls(node.scrollWidth, node.clientWidth, overflowX) || scrolls(node.scrollHeight, node.clientHeight, overflowY);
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
