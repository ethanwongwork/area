/**
 * Nothing off screen mounts its live drawing (library-plan.md, Rules: performance). `useInView` answers true once an
 * element comes within a generous margin of its scroller's view (two screens either way) and stays true after, so a
 * card scrolled past keeps its drawing and the page never jumps. `InView` wraps any card from outside: until it is near,
 * it holds the card's place with `placeholder`. A card's box (class `lib-card`) also keeps `content-visibility: auto` with
 * an intrinsic size, so the browser skips laying out and painting cards far off screen once they are drawn
 * (styles/library-gallery.css).
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/**
 * The scroller an element scrolls in: the Canvas's body (the one every Library card scrolls in), else its nearest
 * ancestor that scrolls, else the viewport. The Canvas is found by its class: walking up with getComputedStyle forced a
 * style recalculation for each card as it mounted, 40 ms a card mid-commit (performance pass, 2026-12-04).
 */
function scrollerOf(element: Element): Element | null {
  const canvas = element.closest(".studio-canvas__body, [data-scroller]");
  if (canvas) return canvas;
  for (let at = element.parentElement; at; at = at.parentElement) {
    const { overflowY } = getComputedStyle(at);
    if (overflowY === "auto" || overflowY === "scroll") return at;
  }
  return null;
}

/** One IntersectionObserver for every card in a scroller (a folder mounts hundreds; each had its own). */
const observers = new Map<string, { observer: IntersectionObserver; seen: Map<Element, () => void> }>();
const ROOTS = new WeakMap<Element, number>();
let rootIds = 0;
function watch(element: Element, root: Element | null, margin: string, onSeen: () => void): () => void {
  const key = `${root ? (ROOTS.get(root) ?? (ROOTS.set(root, ++rootIds), rootIds)) : 0}|${margin}`;
  let entry = observers.get(key);
  if (!entry) {
    const seen = new Map<Element, () => void>();
    const observer = new IntersectionObserver(entries => {
      for (const item of entries) {
        if (!item.isIntersecting) continue;
        seen.get(item.target)?.();
        seen.delete(item.target);
        observer.unobserve(item.target);
      }
    }, { root, rootMargin: margin });
    entry = { observer, seen };
    observers.set(key, entry);
  }
  entry.seen.set(element, onSeen);
  entry.observer.observe(element);
  const held = entry;
  return () => { held.seen.delete(element); held.observer.unobserve(element); };
}

/** True once `ref`'s element is within `margin` of its scroller's view; stays true after. */
export function useInView(ref: RefObject<Element | null>, margin = "200% 0px"): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (seen || !element) return;
    if (typeof IntersectionObserver !== "function") { setSeen(true); return; }
    return watch(element, scrollerOf(element), margin, () => setSeen(true));
  }, [seen, ref, margin]);
  return seen;
}

/** Draws `children` once near the view; `placeholder` (or an empty box) until then. */
export function InView({ className, placeholder, children }: { className?: string; placeholder?: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  return <div ref={ref} className={`lib-in-view${className ? ` ${className}` : ""}`}>{seen ? children : placeholder ?? null}</div>;
}
