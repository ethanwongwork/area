/**
 * The Library's place in the app's hash (plan decision 1): `#labs/library/home`, `#labs/library/discover` and
 * `#labs/library/<id>` for a folder or an element. The app's place (studio.tsx, places.ts) carries it as `item`, so the
 * app's tab keeps it, a reload lands on it and a typed or followed link opens it in the Library's current tab.
 *
 * The Library's tabs keep their own history (store.ts); the app's Back and Forward step through the current Library
 * tab's first (`setPageHistory`), and the Library's moves replace the app's step rather than adding to it.
 */
import { useEffect } from "react";
import { useStudio } from "../studio.tsx";
import { FEED, ROOT, isElement, isFolder, nameOf, nameOfLocation, pathOf } from "./catalog.ts";
import type { Location } from "./model.ts";
import { back, forward, getLibrary, go, sameLocation, setTabOpener, selectCanBack, selectCanForward, selectLocation, useLibrary, useLocation } from "./store.ts";

/** A location as the hash's item: "home", "discover" or the id. */
/** The folder of the owner's boards (catalog.ts), the app's References place. */
const REFERENCES = "references";
export const itemOfLocation = (at: Location): string => at.place === "home" || at.place === "discover" ? at.place : at.id;
/** The location a hash item names, or null when it names nothing the Library has. */
export function locationOfItem(item: string | undefined): Location | null {
  if (!item) return null;
  // Home is the feed (owner's mock, 2026-12-07: Home is one gallery); the Library's own Home page went.
  if (item === "home") return { place: "folder", id: FEED };
  if (item === "discover") return { place: item };
  if (isFolder(item)) return { place: "folder", id: item };
  if (isElement(item)) return { place: "element", id: item };
  return null;
}
/**
 * A hash item in words, for a list of places the app has opened (the app's Home, Continue): a folder or an element by
 * its path from its top folder ("Area › Components › Button"), Home and Discover by name; undefined for an unknown id.
 */
export function labelOfItem(item: string | undefined): string | undefined {
  const at = locationOfItem(item);
  if (!at) return undefined;
  return at.place === "home" || at.place === "discover" ? nameOfLocation(at) : pathOf(at.id).filter(id => id !== ROOT).map(nameOf).join(" › ");
}
/** An app tab's name and its Library place: Library for the Library's Home, else what is open (a folder, an element). */
export function tabNameOfItem(item: string | undefined): string {
  const at = locationOfItem(item);
  return !at || at.place === "home" ? "Library" : nameOfLocation(at);
}
/** A location's hash. */
export const hashOfLocation = (at: Location): string => `#labs/library/${encodeURIComponent(itemOfLocation(at))}`;

/** Keeps the app's place and the Library's current tab in step, and hands the app's Back and Forward to the Library. */
export function useLibraryRoute() {
  const { place, navigate, setPageHistory } = useStudio();
  // The app's Home is the Library's feed (owner's mock, 2026-12-07): its cards open in the Library's tab.
  const home = place.page === "home";
  // References is the Library's folder of the owner's boards (2026-12-07: one gallery for every page; its own page drew
  // 36,920 elements and held the window for seconds).
  const references = place.page === "references";
  const item = place.page === "library" ? place.item : home ? FEED : references ? REFERENCES : undefined;
  const at = useLocation();
  const canBack = useLibrary(selectCanBack), canForward = useLibrary(selectCanForward);

  // The app's place → the Library: a reload, a typed hash, a link, or the app's own Back past the Library's history.
  // Effects run in order: this one moves the store first, so the next sees where it now is.
  useEffect(() => {
    const named = locationOfItem(item);
    if (named && !sameLocation(named, selectLocation(getLibrary()))) go(named);
  }, [item]);
  // The Library → the app's place, in place of its current step.
  useEffect(() => {
    const now = itemOfLocation(selectLocation(getLibrary()));
    if (now === item) return;
    if (now === FEED || now === "home") navigate({ page: "home" });
    else if (now === REFERENCES) navigate({ page: "references" });
    else navigate({ page: "library", item: now }, { replace: !(home || references) });
  }, [at, item, home, references, navigate]);
  // A new tab is the app's (the Library is in the app's shell): ⌘-click, a middle click, Open in new tab.
  useEffect(() => {
    setTabOpener(at => navigate({ page: "library", item: itemOfLocation(at) }, { newTab: true }));
    return () => setTabOpener(null);
  }, [navigate]);
  // The app's Back and Forward step through the current tab's history first, then the app's.
  useEffect(() => {
    setPageHistory({ canBack, canForward, step: by => (by < 0 ? back : forward)() });
  }, [canBack, canForward, setPageHistory]);
  useEffect(() => () => setPageHistory(null), [setPageHistory]);
}

/** Whether a click asks for a new tab: ⌘ or Ctrl held, or the middle button. */
export const wantsNewTab = (event: { metaKey: boolean; ctrlKey: boolean; button?: number }) => event.metaKey || event.ctrlKey || event.button === 1;

/**
 * A link's handlers for a location (a nav row, a crumb, a list row): a click opens it in the current tab, ⌘-click or a
 * middle click in a new one. Spread on an anchor whose href is `hashOfLocation(at)`.
 */
export function linkProps(at: Location) {
  return {
    href: hashOfLocation(at),
    onClick: (event: { preventDefault(): void; metaKey: boolean; ctrlKey: boolean; button: number }) => { event.preventDefault(); go(at, { newTab: wantsNewTab(event) }); },
    onAuxClick: (event: { preventDefault(): void; button: number }) => { if (event.button === 1) { event.preventDefault(); go(at, { newTab: true }); } },
  };
}
