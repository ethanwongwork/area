/*
 * The keys of a list, once (system review SF-44). Menu (hosted and anchored), List box, Select's list and Tree view share
 * one typeahead; the lists under a field (Combobox, Tag picker, Command palette) share one step to the next enabled row.
 * A cohesion test fails when a family builds its own run of letters or its own loop.
 */
import { useEffect, useRef } from "react";
import { TYPEAHEAD } from "./timing.ts";

/** The next enabled row from `from`, wrapping; -1 when none is. From nothing (-1), Down lands first and Up lands last. */
export function stepEnabled(from: number, delta: 1 | -1, count: number, enabled: (index: number) => boolean): number {
  const start = from < 0 && delta < 0 ? 0 : from;
  for (let i = 1; i <= count; i++) {
    const next = (start + delta * i + count * 2) % count;
    if (enabled(next)) return next;
  }
  return -1;
}

/** A menu's move among its reachable rows: Down and Up wrap, Home and End jump. Undefined for any other key. */
export function menuMove(key: string, index: number, count: number): number | undefined {
  switch (key) {
    case "ArrowDown": return (index + 1) % count;
    case "ArrowUp": return index <= 0 ? count - 1 : index - 1; // from the menu itself, Up lands last
    case "Home": return 0;
    case "End": return count - 1;
    default: return undefined;
  }
}

export interface TypeaheadRows {
  count: number;
  /** The current row; -1 when there is none. */
  from: number;
  text: (index: number) => string;
  enabled?: (index: number) => boolean;
  /** A run that matches nothing starts again from its last letter (Tree view). */
  restart?: boolean;
}

/**
 * Letters typed within one window (`TYPEAHEAD.reset`) build one run. One letter moves on to the next row that starts with
 * it, so repeating it cycles; a longer run may stay on the row it already names. `find` returns the row, or -1.
 */
export function createTypeahead(now: () => number = Date.now) {
  let run = "", at = -Infinity;
  const typing = () => run !== "" && now() - at <= TYPEAHEAD.reset;
  const match = ({ count, from, text, enabled }: TypeaheadRows) => {
    const query = [...run].every(char => char === run[0]) ? run[0]! : run;
    const start = query.length === 1 ? from + 1 : Math.max(from, 0);
    for (let i = 0; i < count; i++) {
      const row = (start + i) % count;
      if ((enabled?.(row) ?? true) && text(row).trim().toLocaleLowerCase().startsWith(query)) return row;
    }
    return -1;
  };
  return {
    /** Whether a run is under way: a space then belongs to the name being typed. */
    typing,
    /** Forgets the run: a list that closes starts the next one from its first letter (C5A-22). */
    clear() { run = ""; },
    find(key: string, rows: TypeaheadRows): number {
      const letter = key.toLocaleLowerCase();
      run = typing() ? run + letter : letter;
      at = now();
      const found = match(rows);
      if (found >= 0 || !rows.restart || run === letter) return found;
      run = letter;
      return match(rows);
    },
  };
}

/** One run for the life of a list; given `open`, it is forgotten as the list closes. */
export function useTypeahead(open?: boolean) {
  const typeahead = useRef<ReturnType<typeof createTypeahead> | null>(null);
  useEffect(() => { if (open === false) typeahead.current?.clear(); }, [open]);
  return (typeahead.current ??= createTypeahead());
}
