/*
 * Focus after a row is removed (system review SF-48): pressing a row's own Remove, Send now or Keep takes the pressed
 * control off the page, and the browser then drops focus to the page. One rule, from Tag picker's: the next row's same
 * control, else the previous row's, else what the list belongs to.
 */
const CONTROL = "button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex='0']";

export interface FocusAfterOptions {
  /** The row that goes, or loses its controls. Rows are its siblings. */
  row: Element | null | undefined;
  /** Where the search starts: the row after it (default), or the one before (Backspace). */
  toward?: "next" | "previous";
  /** Look the other way too when nothing lies `toward`; on by default. */
  both?: boolean;
  /** Which control of a row takes focus; the same one, counted from the row's end, by default. */
  pick?: (row: Element) => HTMLElement | null | undefined;
  /** What takes focus when no row is left: the field, the head. The list itself when there is none. */
  fallback?: () => HTMLElement | null | undefined;
}

const controlsOf = (row: Element) => [...(row.matches(CONTROL) ? [row as HTMLElement] : []), ...row.querySelectorAll<HTMLElement>(CONTROL)];

/** Call it before the removal, with the control being pressed. It waits until the control has gone, so a removal that is
 * saved first keeps focus too, and it lets go once focus has moved elsewhere. */
export function focusAfterRemoval(control: HTMLElement, { row, toward = "next", both = true, pick, fallback }: FocusAfterOptions): void {
  if (!row || !row.contains(document.activeElement)) return;
  const list = row.parentElement;
  const siblings = list ? [...list.children] : [];
  const at = siblings.indexOf(row);
  const after = siblings.slice(at + 1), before = siblings.slice(0, at).reverse();
  const ordered = toward === "next" ? [...after, ...(both ? before : [])] : [...before, ...(both ? after : [])];
  const fromEnd = controlsOf(row).reverse().indexOf(control);
  const same = pick ?? ((other: Element) => controlsOf(other).at(-1 - Math.max(0, fromEnd)));
  const move = () => {
    for (const other of ordered) {
      const target = other.isConnected ? same(other) : null;
      if (target) { target.focus(); return; }
    }
    const last = fallback?.() ?? list;
    if (!last?.isConnected) return;
    if (last === list && !list.hasAttribute("tabindex")) list.tabIndex = -1;
    last.focus();
  };
  /** True when there is nothing left to wait for. */
  const settle = () => {
    const active = document.activeElement;
    const lost = !active || active === document.body;
    if (!control.isConnected && lost) { move(); return true; }
    return !control.isConnected || (active !== control && !lost);
  };
  requestAnimationFrame(() => {
    if (settle()) return;
    const observer = new MutationObserver(() => { if (settle()) observer.disconnect(); });
    observer.observe(document.body, { childList: true, subtree: true });
  });
}
