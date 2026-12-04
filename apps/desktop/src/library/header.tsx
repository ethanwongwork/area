/**
 * The Canvas's header (plan decision 4), one row: where this is as breadcrumbs from the start, the last crumb the title
 * with its kind's icon; at the end, in this order, the view switch for what is open, the View menu, Add, and the right
 * panel's toggle. Nothing else.
 *
 *   Folder     Grid, Flow, Plain, List (icons, each named in a Tooltip); View: Size, Group by kind; Add: New folder, Add file
 *   Element    Isolated, In context, Code; View: Zoom, Full view; no Add (its page has Add file under its files)
 *   Home       none of them (nothing there is the owner's to add to; Discover is the Sidebar's); Discover the same
 *
 * The panel's toggle shows while the panel is closed; while it shows, its own bar holds it (product UI rule 12), as the
 * app's Inspector toggle does in the Canvas's header.
 */
import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Button, Menu, MenuItem, MenuLabel, MenuSeparator, Segmented } from "@area/react";
import { AddIcon, ChevronDownIcon, DocumentAddIcon, FolderAddIcon, FolderOpenIcon, GridIcon, LayoutDashboardIcon, ListIcon, MaximizeIcon, OptionsIcon, PanelRightIcon } from "@area/icons";
import { ChromeButton, moveRegions } from "../studio.tsx";
import { appScale } from "../app-scale.ts";
import { addNamedFile } from "../library-parts.tsx";
import { NameDialog } from "../pages/home.tsx";
import { ROOT, locationOf, nameOf, nameOfLocation, pathOf } from "./catalog.ts";
import { iconOfLocation } from "./kind-icons.tsx";
import type { Location } from "./model.ts";
import { selectPanelShown } from "./panel.tsx";
import { hashOfLocation, linkProps } from "./route.ts";
import { useShownLocation, useShownPanel } from "./shown.tsx";
import { newFolder, openPanel, selectLocation, setElementView, setFolderView, shallow, useCatalogVersion, useLibrary, type ElementFace, type FolderCorner, type FolderLook, type FolderMode, type FolderShow, type FolderSize, type LibraryState } from "./store.ts";

/* --- The path ----------------------------------------------------------------------------------------------------- */

/** The crumbs' ids: the open folder's or element's path from its top folder (the Library's root is no place); none on Home and Discover. */
const pathOfLocation = (at: Location): string[] => at.place === "folder" || at.place === "element" ? pathOf(at.id).filter(id => id !== ROOT) : [];
/**
 * How much of the path shows (2026-11-25). The title always shows whole when it can: a path folds its middle into the
 * ellipsis' menu only when it does not fit. Fold 0 is the whole path; 1 keeps the first crumb and the title's parent;
 * 2 keeps the title alone after the ellipsis. Measured after each draw (the title's name cut, or narrower than a short
 * name) and started again from 0 when the path or the header's width changes; a hover never measures.
 */
const FOLDS = 2;
const TITLE_LEAST = 96; /* pick: a short name ("Alignment pic…" at 13) before more of the path folds */
function shownOf(path: readonly string[], fold: number): { shown: (string | null)[]; folded: string[] } {
  const ancestors = path.slice(0, -1), title = path.at(-1);
  if (!title) return { shown: [], folded: [] };
  if (fold === 0 || ancestors.length === 0) return { shown: path.slice(), folded: [] };
  if (fold === 1 && ancestors.length > 2) return { shown: [path[0]!, null, ancestors.at(-1)!, title], folded: ancestors.slice(1, -1) };
  if (fold === 1) return { shown: path.slice(), folded: [] };
  return { shown: [null, title], folded: ancestors };
}
const titleCut = (nav: HTMLElement) => {
  const name = nav.querySelector<HTMLElement>(".el-head__name");
  return Boolean(name && (name.scrollWidth > name.clientWidth + 1 || name.clientWidth < Math.min(TITLE_LEAST, name.scrollWidth)));
};

const Crumbs = memo(function Crumbs() {
  const version = useCatalogVersion();
  // The path of what the Canvas shows (shown.tsx), so the crumbs change with the page, not in the click's own frame.
  const at = useShownLocation();
  const path = useMemo(() => pathOfLocation(at), [at, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const ref = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(0);
  const [fold, setFold] = useState(0);
  const key = path.join("/");
  useLayoutEffect(() => {
    const head = ref.current?.parentElement;
    if (!head || typeof ResizeObserver !== "function") return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry!.contentRect.width)));
    observer.observe(head);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => setFold(0), [key, width]);
  useLayoutEffect(() => { if (fold < FOLDS && ref.current && titleCut(ref.current)) setFold(fold + 1); }, [fold, key, width]);
  const title = (
    <BreadcrumbPage className="el-head__title">
      <span className="el-head__icon" aria-hidden="true">{iconOfLocation(at)}</span>
      <span className="el-head__name">{nameOfLocation(at)}</span>
    </BreadcrumbPage>
  );
  const { shown, folded } = shownOf(path, fold);
  return (
    <Breadcrumb ref={ref} nowrap className="studio-canvas__crumbs el-head__crumbs" aria-label="Where this is" {...appScale()}>
      <BreadcrumbList>
        {shown.slice(0, -1).flatMap((id, index) => [
          id === null
            ? <BreadcrumbItem key="folded"><BreadcrumbEllipsis aria-label="More folders" items={folded.map(entry => ({ label: nameOf(entry), href: hashOfLocation(locationOf(entry)) }))} /></BreadcrumbItem>
            : <BreadcrumbItem key={id}><BreadcrumbLink {...linkProps(locationOf(id))}>{nameOf(id)}</BreadcrumbLink></BreadcrumbItem>,
          <BreadcrumbSeparator key={`${id ?? "folded"}-${index}-sep`} />,
        ])}
        <BreadcrumbItem>{title}</BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
});

/* --- The view switch ---------------------------------------------------------------------------------------------- */

/* Owner, 2026-12-01: three feeds and the table. Grid, every frame 1:1; Waterfall, each frame at its content's shape;
   Explorer, everything standalone with no frame, as a file manager; List. */
const FOLDER_MODES = [
  { value: "grid", label: "Grid", icon: <GridIcon /> },
  { value: "flow", label: "Waterfall", icon: <LayoutDashboardIcon /> },
  { value: "explorer", label: "Explorer", icon: <FolderOpenIcon /> },
  { value: "list", label: "List", icon: <ListIcon /> },
];
const FolderSwitch = memo(function FolderSwitch() {
  const mode = useLibrary(s => s.folderView.mode);
  return <Segmented size="sm" iconOnly aria-label="View" value={mode} onValueChange={next => setFolderView({ mode: next as FolderMode })} items={FOLDER_MODES} />;
});

/* What an element's stage shows (Preview, In context, Code) is switched in its playground (element-view.tsx PlayTop). */

/* --- The View menu ------------------------------------------------------------------------------------------------ */

const SIZES: ReadonlyArray<{ value: FolderSize; label: string }> = [{ value: "s", label: "Small" }, { value: "m", label: "Medium" }, { value: "l", label: "Large" }];
const ZOOMS: ReadonlyArray<{ value: number; label: string }> = [{ value: 0.5, label: "50%" }, { value: 1, label: "100%" }, { value: 2, label: "200%" }];
const viewTrigger = <Button size="sm" variant="ghost" tone="neutral" iconOnly icon={<OptionsIcon />} aria-label="View options" />;


const FolderViewMenu = memo(function FolderViewMenu() {
  // Size and grouping only (owner, 2026-12-01): what a thing looks like is the view's (Grid, Waterfall, Explorer), not a
  // separate setting, so Show, Corners and Folders left the menu.
  const { size, grouped } = useLibrary(s => s.folderView, shallow);
  return (
    <Menu aria-label="View options" tooltip="View options" align="end" trigger={viewTrigger}>
      <MenuLabel>Size</MenuLabel>
      {SIZES.map(entry => <MenuItem key={entry.value} radio keepOpen checked={size === entry.value} onClick={() => setFolderView({ size: entry.value })}>{entry.label}</MenuItem>)}
      <MenuSeparator />
      <MenuItem checked={grouped} keepOpen onClick={() => setFolderView({ grouped: !grouped })}>Group by kind</MenuItem>
    </Menu>
  );
});

const ElementViewMenu = memo(function ElementViewMenu() {
  const { zoom, fit, full } = useLibrary(s => ({ zoom: s.elementView.zoom, fit: s.elementView.fit, full: s.elementView.full }), shallow);
  return (
    <Menu aria-label="View options" tooltip="View options" align="end" trigger={viewTrigger}>
      <MenuLabel>Zoom</MenuLabel>
      <MenuItem radio checked={fit} onClick={() => setElementView({ fit: true })}>Fit</MenuItem>
      {ZOOMS.map(entry => <MenuItem key={entry.value} radio checked={!fit && zoom === entry.value} onClick={() => setElementView({ zoom: entry.value, fit: false })}>{entry.label}</MenuItem>)}
      <MenuSeparator />
      {/* A command, not a checkbox row: it changes the whole layout, so the menu closes (checkbox rows keep a menu open). */}
      <MenuItem icon={<MaximizeIcon />} shortcut={full ? "Esc" : undefined} onClick={() => setElementView({ full: !full })}>{full ? "Leave full view" : "Full view"}</MenuItem>
    </Menu>
  );
});

/* --- Add ---------------------------------------------------------------------------------------------------------- */

/** Add, on a folder: New folder (named first) and Add file (its name's field focused). Nowhere else (see below). */
const AddMenu = memo(function AddMenu() {
  const at = useShownLocation();
  // New folder asks for the folder's name first (a folder can't be renamed after), as a file browser names a new folder.
  const [naming, setNaming] = useState<string | null>(null);
  // Only a folder: Home and Discover hold nothing of their own to add to (Discover is one row away in the Sidebar), and an
  // element's page has its own Add file under its files, so a header Add there was a second way to the one action.
  const subject = at.place === "folder" ? at.id : null;
  if (!subject) return null;
  return (
    <>
    {naming ? <NameDialog title="New folder" action="Create" initial="New folder" onCancel={() => setNaming(null)} onDone={name => { newFolder(naming, name); setNaming(null); }} /> : null}
    <Menu aria-label="Add" align="end" trigger={<Button size="sm" variant="ghost" tone="neutral" icon={<AddIcon />} trailingIcon={<ChevronDownIcon />}>Add</Button>}>
      <MenuItem icon={<FolderAddIcon />} onClick={() => setNaming(subject)}>New folder…</MenuItem>
      <MenuItem icon={<DocumentAddIcon />} onClick={() => addNamedFile(subject)}>Add file</MenuItem>
    </Menu>
    </>
  );
});

/* --- The header --------------------------------------------------------------------------------------------------- */

const selectFull = (s: LibraryState) => s.elementView.full && selectLocation(s).place === "element";
/** Show inspector always opens: the button follows the page a frame after a move, so in that frame the store may already
 *  show the panel, and a toggle would have closed it (final pass, 2026-11-25). */
const showPanel = () => moveRegions(() => openPanel());

export const LibraryHeader = memo(function LibraryHeader() {
  const place = useShownLocation().place;
  // The toggle follows the panel the Workspace shows (shown.tsx), so it never moves the controls ahead of the page.
  const panelShown = useShownPanel(useLibrary(selectPanelShown));
  const full = useLibrary(selectFull);
  return (
    <div className="el-head">
      <Crumbs />
      <span className="el-head__end" {...appScale()}>
        {place === "folder" ? <><FolderSwitch /><FolderViewMenu /></> : place === "element" ? <ElementViewMenu /> : null}
        <AddMenu />
        {panelShown || full ? null : <ChromeButton label="Show inspector" icon={<PanelRightIcon />} onClick={showPanel} />}
      </span>
    </div>
  );
});
