/**
 * Labs › Library (owner, 2026-11-23, then 2026-11-25; docs/research/companion-layer-2026-11-22/library-plan.md): a file
 * explorer for everything visual. The page only composes; each region is its own module under src/library/, and all
 * state is the store's (library/store.ts, "Store API" in the plan).
 *
 *   Sidebar    the app's (since 2026-12-05, the Library joined to the app): its places, then Library and Discover
 *              (app-nav.tsx), then the file tree (library/sidebar.tsx LibraryTree) as the page's list
 *   Canvas     the app's tabs; the bar: what is open as the title, library/header.tsx's controls; then Home, Discover,
 *              a folder (library/gallery.tsx) or an element (library/element-view.tsx)
 *   Inspector  library/panel.tsx: shown only when needed (Design, Files, Chat)
 *   Full view  an element's canvas alone: the Sidebar and the Inspector step away (Escape, or the canvas's Full view);
 *              Escape again goes back to the folder, into the card it opened from
 *
 * Location: #labs/library/<home | discover | id> (library/route.ts).
 */
import { useEffect, useMemo } from "react";
import { SidebarList, useStudio, Workspace } from "../studio.tsx";
import { FEED, nameOfLocation } from "../library/catalog.ts";
import { LibraryDiscover } from "../library/discover.tsx";
import { DrawProvider } from "../library/draw.tsx";
import { backToFolder, LibraryElementView } from "../library/element-view.tsx";
import { LibraryGallery } from "../library/gallery.tsx";
import { LibraryActions } from "../library/header.tsx";
import { useLibraryPanel } from "../library/panel.tsx";
import { useLibraryRoute } from "../library/route.ts";
import { LibraryTree } from "../library/sidebar.tsx";
import { setElementView, useCatalogVersion, useLibrary, useLocation, type LibraryState } from "../library/store.ts";
import { ShownLocation, useAfterPaint } from "../library/shown.tsx";

/** Full view (an element's View menu): the Sidebar, the right panel and the tab bar step away; Escape brings them back. */
/** The open element's id, or null. */
const selectElement = (s: LibraryState) => { const at = s.tabs.find(tab => tab.id === s.current)?.at; return at?.place === "element" ? at.id : null; };
const selectFull = (s: LibraryState) => s.elementView.full && s.tabs.find(tab => tab.id === s.current)?.at.place === "element";

export function LibraryLabPage() {
  return <DrawProvider><LibraryLab /></DrawProvider>;
}

function LibraryLab() {
  useLibraryRoute();
  const { query } = useStudio();
  useCatalogVersion();
  // The Canvas, its header and the right panel follow a move a frame after the tabs and the Sidebar: those paint first
  // (the tab's plate starts its glide, the row lights), then the Canvas draws what is open, which can take a few hundred
  // ms; the old page stays until then (library/shown.tsx `useAfterPaint`).
  const live = useLocation();
  // The right panel is decided with the page it belongs to: one value, so the location and the panel arrive in the same
  // render and the header's controls never move under the pointer (the panel came ~1.9 s after the header before,
  // pushing View 296 px left onto Hide inspector). While nothing moves, the panel's own toggle shows it at once.
  const panel = useLibraryPanel();
  const target = useMemo(() => ({ at: live, panel }), [live, panel]);
  const later = useAfterPaint(target);
  const at = later.at;
  const inspector = at === live ? panel : later.panel;
  const shown = useMemo(() => ({ at, panel: Boolean(inspector) }), [at, inspector]);
  const full = useLibrary(selectFull);
  const element = useLibrary(selectElement);
  useEffect(() => {
    if (!element) return;
    // Escape leaves Full view unless it was meant for something open over the page or in it: a menu, a dialog, a
    // popover, a list or a field. That is read as the key goes down (capture), before the menu's own handler closes it
    // and takes it out of the page; a handler that used the key (defaultPrevented) keeps it too.
    let meant = false;
    // In something that takes Escape (focus in a menu, a dialog, a list or a field), or with a popup open from its trigger.
    const TAKES = '[role="menu"], [role="dialog"], [role="alertdialog"], [role="listbox"], input, textarea, select, [contenteditable]:not([contenteditable="false"])';
    const look = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      meant = Boolean((event.target instanceof Element && event.target.closest(TAKES)) || document.querySelector('[aria-haspopup][aria-expanded="true"]'));
    };
    // Escape steps out one level (audit A6, 2026-12-05): from Full view to the canvas, from the canvas back to its folder.
    const leave = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || meant || event.defaultPrevented) return;
      if (full) setElementView({ full: false });
      else backToFolder(element);
    };
    addEventListener("keydown", look, true);
    addEventListener("keydown", leave);
    return () => { removeEventListener("keydown", look, true); removeEventListener("keydown", leave); };
  }, [full, element]);
  // Home is the feed's gallery (route.ts): the Library's own Home (In progress, Folders) went with the sample folders.
  const canvas = at.place === "home" ? <LibraryGallery id={FEED} />
    : at.place === "discover" ? <LibraryDiscover />
    // One gallery across folders (its content is keyed by the folder inside): remounting it removed the element that held
    // focus, which forced a style recalculation on every folder change (performance pass, 2026-12-04).
    : at.place === "folder" ? <LibraryGallery id={at.id} />
    : <LibraryElementView key={at.id} id={at.id} />;
  return (
    <ShownLocation.Provider value={shown}>
    <Workspace
      canvasTitle={at.place === "folder" && at.id === FEED ? "Home" : nameOfLocation(at)}
      // In the app's shell (owner, 2026-12-05: "join them"): the app's places, Library and Discover, then the tree as the
      // page's list; the app's tabs; the title and the controls in the Canvas bar, as Home's.
      sidebar={<SidebarList><LibraryTree query={query} /></SidebarList>}
      heading={at.place === "home" ? "Area" : nameOfLocation(at)}
      canvasActions={<LibraryActions />}
      canvas={canvas}
      inspector={inspector}
      panels={!full}
      // An element's page has no bar: its stage starts at the tabs' seam and carries its own toolbar (owner's mock, 2026-12-07).
      canvasBar={at.place !== "element"}
    />
    </ShownLocation.Provider>
  );
}
