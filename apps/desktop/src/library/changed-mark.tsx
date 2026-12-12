/**
 * The one mark beside a name (owner, 2026-12-07: "changed mark only"): a dot while the element differs from what is
 * kept. News, not description: it goes when the change is kept or undone. Reads the store narrowly, so only the mark
 * re-renders; null while nothing changed.
 */
import { useCallback } from "react";
import { useLibrary, type LibraryState } from "./store.ts";

export function ChangedMark({ id }: { id: string }) {
  const changed = useLibrary(useCallback((s: LibraryState) => id in s.changes, [id]));
  return changed ? <span className="lib-changed" role="img" aria-label="Changed" title="Changed" /> : null;
}
