/**
 * The Canvas's header, the window's one row (owner, 2026-12-04: "collapse everything into the top header … simplify the
 * controls in the header … the add button can be just an add icon"): the open tabs from the start (tabs.tsx), and at the
 * end, in this order, the View menu, Add and the right panel's toggle, each one icon. Nothing else: where a tab is shows
 * in its name and in the Sidebar's tree, so the breadcrumbs went.
 *
 *   Folder     View: Layout (Grid, Waterfall, Explorer, List), Size, then Shape, Container and Controls each a submenu;
 *              Add: New folder, Add file
 *   Element    nothing: the canvas's own toolbar holds its width, zoom, stage and Full view (audit E3, 2026-12-05)
 *   Home       none of them (nothing there is the owner's to add to; Discover is the Sidebar's); Discover the same
 *
 * The panel's toggle shows while the panel is closed; while it shows, its own bar holds it (product UI rule 12), as the
 * app's Inspector toggle does in the Canvas's header.
 */
import { memo, useState } from "react";
import { Button, Menu, MenuItem, MenuLabel, MenuSeparator, MenuSub } from "@area/react";
import { AddIcon, DocumentAddIcon, FolderAddIcon, FolderOpenIcon, GridIcon, LayoutDashboardIcon, ListIcon,  PanelRightIcon } from "@area/icons";
import { ChromeButton, moveRegions } from "../studio.tsx";
import { LibraryTabs } from "./tabs.tsx";
import { appScale } from "../app-scale.ts";
import { addNamedFile } from "../library-parts.tsx";
import { NameDialog } from "../pages/home.tsx";
import { selectPanelShown } from "./panel.tsx";
import { useShownLocation, useShownPanel } from "./shown.tsx";
import { newFolder, openPanel, selectLocation, setFolderView, shallow, useLibrary, type FolderContainer, type FolderControls, type FolderMode, type FolderShape, type FolderSize, type LibraryState } from "./store.ts";

/* --- The view switch ---------------------------------------------------------------------------------------------- */

/* Owner, 2026-12-01: three feeds and the table. Grid, every frame 1:1; Waterfall, each frame at its content's shape;
   Explorer, everything standalone with no frame, as a file manager; List. */
const FOLDER_MODES = [
  { value: "grid", label: "Grid", icon: <GridIcon /> },
  { value: "flow", label: "Waterfall", icon: <LayoutDashboardIcon /> },
  { value: "explorer", label: "Explorer", icon: <FolderOpenIcon /> },
  { value: "list", label: "List", icon: <ListIcon /> },
];

/* What an element's stage shows (Preview, In context, Code) is switched in its playground (element-view.tsx PlayTop). */

/* --- The View menu ------------------------------------------------------------------------------------------------ */

const SIZES: ReadonlyArray<{ value: FolderSize; label: string }> = [{ value: "xs", label: "Extra small" }, { value: "s", label: "Small" }, { value: "m", label: "Medium" }, { value: "l", label: "Large" }];


/* Owner's container references (2026-12-04: "controls at the top to allow some level of customizability"): a frame's
   container, Grid's shape, and whether a frame's controls always show. */
const CONTAINERS: ReadonlyArray<{ value: FolderContainer; label: string }> = [{ value: "surface", label: "Surface" }, { value: "plain", label: "Plain" }, { value: "well", label: "Well" }];
const SHAPES: ReadonlyArray<{ value: FolderShape; label: string }> = [{ value: "auto", label: "Automatic" }, { value: "frame", label: "Square frame" }, { value: "square", label: "1:1 picture" }, { value: "five-four", label: "5:4 picture" }, { value: "three-two", label: "3:2 picture" }, { value: "wide", label: "16:9 picture" }];
const CONTROLS: ReadonlyArray<{ value: FolderControls; label: string }> = [{ value: "always", label: "Always" }, { value: "hover", label: "On hover" }];

const FolderViewMenu = memo(function FolderViewMenu() {
  // Size (owner, 2026-12-01; grouping by kind went 2026-12-04: one grid), and since 2026-12-04 the frames' container, Grid's shape and the controls.
  // Show, Corners and Folders stay out of the menu: what a thing looks like is otherwise the view's.
  // One menu (owner, 2026-12-04: "simplify the filters and viewing modes/settings"): the layout first (it was a
  // segmented switch beside the menu), then the size, then the frames' finer choices each behind a submenu, so the
  // menu is short and every option is still one step away. Its button shows the layout in use.
  const { size, mode, container, shape, controls } = useLibrary(s => s.folderView, shallow);
  const frames = mode === "grid" || mode === "flow";
  const layout = FOLDER_MODES.find(entry => entry.value === mode) ?? FOLDER_MODES[0]!;
  return (
    <Menu aria-label="View options" tooltip="View options" align="end"
      trigger={<Button size="sm" variant="ghost" tone="neutral" iconOnly icon={layout.icon} aria-label={`View options, ${layout.label}`} />}>
      <MenuLabel>Layout</MenuLabel>
      {FOLDER_MODES.map(entry => <MenuItem key={entry.value} radio keepOpen icon={entry.icon} checked={mode === entry.value} onClick={() => setFolderView({ mode: entry.value as FolderMode })}>{entry.label}</MenuItem>)}
      <MenuSeparator />
      <MenuLabel>Size</MenuLabel>
      {SIZES.map(entry => <MenuItem key={entry.value} radio keepOpen checked={size === entry.value} onClick={() => setFolderView({ size: entry.value })}>{entry.label}</MenuItem>)}
      {mode !== "list" ? <>
        <MenuSeparator />
        {mode === "grid" ? <MenuSub label="Shape">{SHAPES.map(entry => <MenuItem key={entry.value} radio keepOpen checked={shape === entry.value} onClick={() => setFolderView({ shape: entry.value })}>{entry.label}</MenuItem>)}</MenuSub> : null}
        <MenuSub label="Container">{CONTAINERS.map(entry => <MenuItem key={entry.value} radio keepOpen checked={container === entry.value} onClick={() => setFolderView({ container: entry.value })}>{entry.label}</MenuItem>)}</MenuSub>
        {frames ? <MenuSub label="Controls">{CONTROLS.map(entry => <MenuItem key={entry.value} radio keepOpen checked={controls === entry.value} onClick={() => setFolderView({ controls: entry.value })}>{entry.label}</MenuItem>)}</MenuSub> : null}
      </> : null}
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
    <Menu aria-label="Add" tooltip="Add" align="end" trigger={<Button size="sm" variant="ghost" tone="neutral" iconOnly icon={<AddIcon />} aria-label="Add" />}>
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
      {/* The tabs stay in Full view: the open element's name is always on screen (audit A5). */}
      <LibraryTabs />
      <span className="el-head__end" {...appScale()}>
        {place === "folder" ? <FolderViewMenu /> : null}
        <AddMenu />
        {panelShown || full ? null : <ChromeButton label="Show inspector" icon={<PanelRightIcon />} onClick={showPanel} />}
      </span>
    </div>
  );
});
