/**
 * The open tabs, in the header's one row (owner, 2026-12-04: "collapse everything into the top header and revert to the
 * older tab style that hugged the content, had max characters before truncating, and was more like a web browser's
 * tabs"): the app's own tabs (app-nav.tsx AppTabs, the same Nav and classes), each hugging its icon and name up to 170
 * and cut there, then a plus that opens a new tab at Home. Each tab shows where it is now (its kind's icon and name) and
 * its close on hover, focus or when current.
 *
 * Click selects; middle click, the close or Delete closes, and focus lands on the tab that becomes current; arrows move
 * between tabs (Nav); past the bar's room it scrolls, the current tab always brought into view. Each tab is its own
 * memoised row reading only its own tab, so moving in one tab redraws that tab alone.
 */
import { memo, useEffect, useLayoutEffect, useRef } from "react";
import { Button, Nav, NavItem, Tooltip } from "@area/react";
import { AddIcon, DismissIcon } from "@area/icons";
import { ChromeButton } from "../studio.tsx";
import { nameOfLocation } from "./catalog.ts";
import { iconOfLocation } from "./kind-icons.tsx";
import { hashOfLocation } from "./route.ts";
import { closeTab, newTab, selectTab, shallow, useCatalogVersion, useLibrary } from "./store.ts";

/** Set by a close, read once the tabs have redrawn: focus goes to the current tab if it was in the bar (or dropped). */
let closed = false;
const close = (id: string) => { closed = true; closeTab(id); };

const OpenTab = memo(function OpenTab({ id }: { id: string }) {
  useCatalogVersion();
  const at = useLibrary(s => s.tabs.find(tab => tab.id === id)?.at);
  const current = useLibrary(s => s.current === id);
  if (!at) return null;
  const name = nameOfLocation(at);
  return (
    <NavItem className="studio-tab el-tab" data-tab={id} href={hashOfLocation(at)} current={current} icon={iconOfLocation(at)} aria-keyshortcuts="Delete"
      onClick={event => { event.preventDefault(); selectTab(id); }}
      // The middle button's press would start the browser's autoscroll; its click closes, as a browser's tab.
      onMouseDown={event => { if (event.button === 1) event.preventDefault(); }}
      onAuxClick={event => { if (event.button === 1) { event.preventDefault(); close(id); } }}
      onKeyDown={event => { if ((event.key === "Delete" || event.key === "Backspace") && !event.metaKey && !event.altKey && !event.ctrlKey) { event.preventDefault(); close(id); } }}
      // The close names itself in a Tooltip (product UI rule 4); one Tab stop a tab, Delete closes from the keyboard.
      revealActions actions={<Tooltip side="bottom" describes={false} trigger={
        <Button size="sm" variant="ghost" tone="neutral" iconOnly icon={<DismissIcon />} aria-label={`Close ${name}`} tabIndex={-1} onClick={() => close(id)} />
      }>Close tab</Tooltip>}>
      {name}
    </NavItem>
  );
});

export const LibraryTabs = memo(function LibraryTabs() {
  const ids = useLibrary(s => s.tabs.map(tab => tab.id), shallow);
  const current = useLibrary(s => s.current);
  const nav = useRef<HTMLElement>(null);
  // After a close, focus the tab that is current now, unless the person had moved on (focus is elsewhere on the page).
  useLayoutEffect(() => {
    if (!closed) return;
    closed = false;
    const host = nav.current;
    const active = document.activeElement;
    if (host && (!active || active === document.body || host.contains(active))) host.querySelector<HTMLElement>(`[data-tab="${current}"]`)?.focus();
  }, [ids, current]);
  // The current tab is always in view: when it changes, and when a tab opens or closes.
  useEffect(() => {
    nav.current?.querySelector(`[data-tab="${current}"]`)?.closest(".area-nav__row")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [current, ids.length]);
  return (
    <div className="studio-titlebar__tabs el-tabs">
      <Nav ref={nav} orientation="horizontal" aria-label="Open tabs" className="studio-titlebar__nav"
        // A mouse wheel's vertical turn scrolls the tabs sideways; a trackpad's own sideways scroll passes through.
        onWheel={event => { if (nav.current && Math.abs(event.deltaY) > Math.abs(event.deltaX)) nav.current.scrollLeft += event.deltaY; }}>
        {ids.map(id => <OpenTab key={id} id={id} />)}
      </Nav>
      <ChromeButton label="New tab" icon={<AddIcon />} onClick={newTab} />
    </div>
  );
});
