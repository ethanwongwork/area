/**
 * When the right panel shows, and what it holds (plan decision 7). It is closed on Home, Discover and folders; it opens
 * by itself for an element whose kind has properties to edit, unless the owner closed it this session; the header's
 * toggle (`togglePanel`) and a Chat action (`openPanel("chat")`) open it anywhere. Its views are Design, Files and Chat
 * (the app's Chat, which every Inspector offers).
 *
 * The app's own Inspector switch (studio.tsx `inspector`, ⌥⌘B and the panel's toggle) and its view (`inspectorView`) are
 * kept in step with the store, so either way of closing or switching reads as one.
 */
import { useEffect, useRef } from "react";
import { DRAWINGS, initialState } from "../element-kit.tsx";
import { moveRegions, useStudio, type InspectorViews } from "../studio.tsx";
import { element } from "./catalog.ts";
import { elementSelection } from "./element-view.tsx";
import { labelOfItem, locationOfItem } from "./route.ts";
import { DesignView, FilesView } from "./inspector-design.tsx";
import { closePanel, getLibrary, openPanel, selectLocation, setPanelView, stateOf, useLibrary, type LibraryState, type PanelView } from "./store.ts";

/**
 * Whether an element has properties to edit: its drawing's controls for its state now, as the Design view draws them
 * (element-kit.tsx `drawItem`). A drawing's controls may be a function of the state (a family's playground has rows only
 * when the family has props), so a kind with controls can still have none for one element. Answered once per state
 * object (`stateOf` hands the same object until the element changes), so the selector costs a lookup.
 */
const HAS_PROPERTIES = new WeakMap<object, boolean>();
function hasProperties(id: string, s: LibraryState): boolean {
  const kind = element(id)?.kind;
  const drawing = kind ? DRAWINGS[kind] : undefined;
  if (!drawing?.controls) return false;
  if (typeof drawing.controls !== "function") return drawing.controls.length > 0;
  const own = stateOf(id, s);
  let known = HAS_PROPERTIES.get(own);
  if (known === undefined) HAS_PROPERTIES.set(own, known = drawing.controls({ ...initialState(kind!, own), ...own }).length > 0);
  return known;
}
/** Whether the open location's element has properties to edit. */
const selectHasProperties = (s: LibraryState) => {
  const at = selectLocation(s);
  return at.place === "element" && hasProperties(at.id, s);
};
/** Whether the right panel shows now. */
export const selectPanelShown = (s: LibraryState) => s.panel.open || (selectHasProperties(s) && !s.panel.closedByOwner);
/**
 * The header's toggle: closes the panel when it shows (the owner's close), opens it when it doesn't. The panel slides
 * from its edge and the Canvas narrows with it, as the app's own Inspector toggle moves (studio.tsx moveRegions).
 */
export const togglePanel = () => moveRegions(() => selectPanelShown(getLibrary()) ? closePanel() : openPanel());

/**
 * What Chat's context chip names while the Library is open (studio.tsx ChatProvider `selection`): an element by its name,
 * kind and the file it is kept as ("Button · Component · packages/react/src/components/Button.tsx"); a folder by its path;
 * nothing on Home and Discover, where nothing is chosen.
 */
export function librarySelection(item: string | undefined): string | undefined {
  const at = locationOfItem(item);
  if (!at || at.place === "home" || at.place === "discover") return undefined;
  return at.place === "element" ? elementSelection(at.id) : labelOfItem(item);
}

/** Each place's views (Chat is every panel's): an element's Design and Files, a folder's Files, Home's and Discover's none. */
const ELEMENT_VIEWS: InspectorViews = { design: <DesignView />, files: <FilesView /> };
const FOLDER_VIEWS: InspectorViews = { files: <FilesView /> };
const NO_VIEWS: InspectorViews = {};
const selectViews = (s: LibraryState): InspectorViews => { const place = selectLocation(s).place; return place === "element" ? ELEMENT_VIEWS : place === "folder" ? FOLDER_VIEWS : NO_VIEWS; };
const isPanelView = (view: string): view is PanelView => view === "design" || view === "files" || view === "chat";

/** The `inspector` to hand Workspace: the views while the panel shows, undefined (no right panel) otherwise. */
export function useLibraryPanel(): InspectorViews | undefined {
  const shown = useLibrary(selectPanelShown);
  const view = useLibrary(s => s.panel.view);
  const views = useLibrary(selectViews);
  const { inspector, showInspector, inspectorView, setInspectorView } = useStudio();

  // The owner flipped the app's Inspector (its toggle in the panel, ⌥⌘B): the panel follows, from where it stands now.
  // First, so a close is the store's before the next effect asks whether to show it.
  const ours = useRef(false);
  const was = useRef(inspector);
  useEffect(() => {
    if (was.current === inspector) return;
    was.current = inspector;
    if (ours.current) { ours.current = false; return; }
    if (selectPanelShown(getLibrary())) closePanel(); else openPanel();
  }, [inspector]);
  // The store wants it shown: the app's Inspector shows (a change we make, not the owner's).
  useEffect(() => {
    if (!inspector && selectPanelShown(getLibrary())) { ours.current = true; showInspector(); }
  }, [shown, inspector, showInspector]);
  // One view: the store's goes to the app on open; the owner's choice in the panel comes back.
  useEffect(() => { if (shown && inspectorView !== view) setInspectorView(view); }, [shown, view]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (isPanelView(inspectorView)) setPanelView(inspectorView); }, [inspectorView]);

  return shown ? views : undefined;
}
