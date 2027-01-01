/**
 * Falling back when the room runs out (docs/DESIGN_SYSTEM.md, "Narrow containers"; system review 2026-12-22, SF-28).
 *
 * A horizontal family that cannot wrap (Pagination's numbers, a horizontal Stepper) has one or more narrower forms. A
 * container query cannot choose between them: it needs a width written in the stylesheet, and the width a pager needs
 * depends on its pages, its words and the type setting; it would also stop the family hugging its content. So the
 * content decides: `level` steps up when what is shown runs past the root, and steps back once the place it stands in is
 * wider than when that form last failed. The place is the parent, since a root that hugs its content shrinks with it.
 */
import { useRef, useState, type RefObject } from "react";
import { useLayoutEffect } from "./layout-effect.ts";

/**
 * @param root     the family's root
 * @param fails    whether what is shown now does not fit the root
 * @param levels   how many narrower forms there are; 0 turns the fallback off
 * @param content  a key for what is shown: when it changes, the widest form is tried again
 */
export function useRoom(root: RefObject<HTMLElement | null>, fails: (root: HTMLElement) => boolean, levels: number, content: string): number {
  const [level, setLevel] = useState(0);
  const failed = useRef<number[]>([]);
  const shown = useRef(content);
  const check = useRef(() => {});
  check.current = () => {
    const node = root.current;
    if (!node || !node.clientWidth) return;
    const place = (node.parentElement ?? node).clientWidth;
    if (level < levels && fails(node)) { failed.current[level] = place; setLevel(level + 1); }
    else if (level > 0 && place > (failed.current[level - 1] ?? 0)) setLevel(level - 1);
  };
  useLayoutEffect(() => {
    if (shown.current !== content) { shown.current = content; failed.current = []; }
    check.current();
  }, [level, content, levels]);
  useLayoutEffect(() => {
    const node = root.current;
    if (!node || !levels || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => check.current());
    observer.observe(node);
    if (node.parentElement) observer.observe(node.parentElement);
    return () => observer.disconnect();
  }, [root, levels]);
  return Math.min(level, levels);
}
