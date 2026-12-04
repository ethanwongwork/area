/**
 * Nothing off screen mounts its live drawing (library-plan.md, Rules: performance). `useInView` answers true once an
 * element comes within a generous margin of its scroller's view (two screens either way) and stays true after, so a
 * card scrolled past keeps its drawing and the page never jumps. `InView` wraps any card from outside: until it is near,
 * it holds the card's place with `placeholder`. A card's box (class `lib-card`) also keeps `content-visibility: auto` with
 * an intrinsic size, so the browser skips laying out and painting cards far off screen once they are drawn
 * (styles/library-gallery.css).
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/** The scroller an element scrolls in: its nearest ancestor that scrolls, else the viewport. */
function scrollerOf(element: Element): Element | null {
  for (let at = element.parentElement; at; at = at.parentElement) {
    const { overflowY } = getComputedStyle(at);
    if (overflowY === "auto" || overflowY === "scroll") return at;
  }
  return null;
}

/** True once `ref`'s element is within `margin` of its scroller's view; stays true after. */
export function useInView(ref: RefObject<Element | null>, margin = "200% 0px"): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (seen || !element) return;
    if (typeof IntersectionObserver !== "function") { setSeen(true); return; }
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) setSeen(true); }, { root: scrollerOf(element), rootMargin: margin });
    observer.observe(element);
    return () => observer.disconnect();
  }, [seen, ref, margin]);
  return seen;
}

/** Draws `children` once near the view; `placeholder` (or an empty box) until then. */
export function InView({ className, placeholder, children }: { className?: string; placeholder?: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  return <div ref={ref} className={`lib-in-view${className ? ` ${className}` : ""}`}>{seen ? children : placeholder ?? null}</div>;
}
