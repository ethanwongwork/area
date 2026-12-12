// Shared by the parts that measure themselves after they render (Tabs' indicator, Segmented's and Nav's plate, Scroll
// area's thumbs): one ResizeObserver for all of them, and every measure that came due run together at the next animation
// frame, on the layout the browser has already done.
//
// Why (performance pass, 2026-12-04): each part measured once in a layout effect and again in its own observer's report.
// A read in a layout effect makes the browser restyle and lay out the page inside the commit; a read in an observer's
// report comes after another observer (a Design card placing its design) has written, and does the same. With thousands
// of inherited custom properties an element, each of those passes cost 50-150 ms on a library folder, several times a
// navigation. At the next frame nothing has written since the browser's layout, so the reads are free.
//
// Until a part has measured (and in static markup) it paints its own fallback (each tab its own bar, the chosen option its
// own plate), which looks the same: being placed a frame later shows nothing.
const MEASURES = new Map<Element, Set<() => void>>();
const DUE = new Set<() => void>();
let observer: ResizeObserver | null = null;
let frame = 0;

function run() {
  frame = 0;
  const due = [...DUE];
  DUE.clear();
  for (const measure of due) measure();
}

/** A hidden page (a window in the background, a capture or a check run without a window) draws no frames and reports no
 *  resizes, so a measure waiting for one would never come: there it runs at once, which costs no one a frame. */
export const pageHidden = () => typeof document !== "undefined" && document.visibilityState === "hidden";

/** Run `measure` at the next animation frame (several calls in one frame run it once); at once in a hidden page. */
export function measureSoon(measure: () => void) {
  if (pageHidden()) { measure(); return; }
  DUE.add(measure);
  if (!frame) frame = requestAnimationFrame(run);
}

/**
 * Measure now (at the next frame) and whenever one of `targets` changes size. Returns the cleanup. Without
 * ResizeObserver or requestAnimationFrame (a test, static markup) it measures once, at once.
 */
export function observeLayout(targets: Iterable<Element | null | undefined>, measure: () => void): () => void {
  if (typeof ResizeObserver !== "function" || typeof requestAnimationFrame !== "function") { measure(); return () => {}; }
  observer ??= new ResizeObserver(entries => {
    for (const entry of entries) for (const due of MEASURES.get(entry.target) ?? []) measureSoon(due);
  });
  const watched: Element[] = [];
  for (const target of targets) {
    if (!target) continue;
    let set = MEASURES.get(target);
    if (!set) { set = new Set(); MEASURES.set(target, set); observer.observe(target); }
    set.add(measure);
    watched.push(target);
  }
  // A target already observed by another part reports nothing new, so the first measure is asked for here.
  measureSoon(measure);
  return () => {
    DUE.delete(measure);
    for (const target of watched) {
      const set = MEASURES.get(target);
      if (!set) continue;
      set.delete(measure);
      if (!set.size) { MEASURES.delete(target); observer?.unobserve(target); }
    }
  };
}
