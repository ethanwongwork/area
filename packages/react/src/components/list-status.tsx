// A picker's loading row (interaction audit 2026-12-11, Q5). A listbox may own only options and groups, so this row, as
// the empty words, sits beside it in the popup (Q14), never inside it. The loading row is
// Menu's (`.area-menu__loading`: a Spinner in the icon column and the words, after Spinner's short wait); Combobox,
// Tag picker and Custom select share it, so their `loading` reads and looks the same.
import { useEffect } from "react";
import { Spinner } from "./Spinner.tsx";
import { announce } from "./announce.ts";
import { useLoadingDelay } from "./loading-delay.ts";

/** The loading row: it keeps its place while it waits, then shows the Spinner and the words and says them, politely. */
export function ListLoadingRow({ children }: { children: string }) {
  const shown = useLoadingDelay("short");
  useEffect(() => {
    if (shown) announce(children);
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps -- said once, as it shows
  return (
    <div className="area-menu__loading" role="presentation" {...(shown ? {} : { "data-waiting": "" })}>
      <span className="area-menu__icon" aria-hidden="true"><Spinner size="sm" /></span>
      <span className="area-menu__text">{children}</span>
    </div>
  );
}

