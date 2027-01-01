import { cutTitle } from "./cut-title.ts";
import { forwardRef, memo, useEffect, useId, useMemo, useRef, useState } from "react";
import { useControllableValue } from "./controllable-value.ts";
import { useMergedRefs } from "./merge-refs.ts";
import { useLayoutEffect } from "./layout-effect.ts";
import type { HTMLAttributes, KeyboardEvent, ReactNode, SyntheticEvent } from "react";
import { treeViewVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { Glyph } from "./Glyph.tsx";
import { useTypeahead } from "./list-keys.ts";
import { CHANGE_MARK, changeStatus, type ChangeStatusInput } from "./change-status.ts";

export interface TreeViewNode {
  id: string;
  label: string;
  children?: TreeViewNode[];
  icon?: ReactNode;
  trailing?: ReactNode;
  /**
   * Row controls at the end, such as lock and visibility toggles. Shown on hover, focus and
   * selection; give a control `data-pinned` to keep it visible (a locked or hidden layer).
   * The tree keeps one Tab stop: the tree takes each control out of the Tab order itself, and → from a leaf or an open
   * branch (← in RTL) steps into the row's controls, → and ← move along them, ← from the first or Escape returns to the
   * row (Interaction pass, 2026-12-15). Clicks, Enter and Space on a control do not activate the row.
   */
  actions?: ReactNode;
  disabled?: boolean;
  /**
   * How the item changed, as git's letter at the row's end in the change's ink (Added A, Modified M, Deleted D,
   * Untracked U, Renamed R), also read out as the word: the shared change words (components audit D6, Governance § 4).
   * `removed` is the deprecated spelling of `deleted`.
   */
  status?: TreeViewStatus;
  /**
   * Takes the label's place while the row is renamed in place: an Editable text or an input. Clicks and keys inside it
   * stay in it (they neither activate the row nor move through the tree); the label stays the row's name for
   * type-ahead and filtering.
   */
  field?: ReactNode;
  /** Changed since it was last looked at: a dot before the status, apart from it (never a colour of the status). */
  unseen?: boolean;
}
/** The shared change words (`ChangeStatus`), and `removed`, deprecated for `deleted` (2026-11-07). */
export type TreeViewStatus = ChangeStatusInput;
export interface TreeViewProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** Navigation activates a row; checkbox mode toggles its checked state. */
  selectionMode?: VariantProps<typeof MANIFESTS.treeView>["selectionMode"];
  /** `sm` is the file tree's density: rows a small control tall, a 12 chevron, a 16 indent per level. */
  size?: VariantProps<typeof MANIFESTS.treeView>["size"];
  /** Indent lines under each open branch, shown while the tree is hovered or holds focus. */
  guides?: boolean;
  /**
   * The open branches holding the rows scrolled past stay pinned at the top of the scroll, one row a level; a click
   * on one scrolls back to it. They pin at `--area-tree-view-sticky-top` (0) on `--area-tree-view-pin-fill` (the
   * chrome's fill, else the page's).
   */
  stickyBranches?: boolean;
  /** The top-level nodes, each with its `children`. */
  items: TreeViewNode[];
  /** The row for the page or file that is open, marked `aria-current`; the tree's Tab stop starts there. */
  currentId?: string;
  /** The open branches' ids, controlled. */
  expandedIds?: string[];
  /** The branches open at first, uncontrolled. */
  defaultExpandedIds?: string[];
  /** The selected rows' ids (checked ones in checkbox mode), controlled. */
  selectedIds?: string[];
  /** The rows selected at first, uncontrolled. */
  defaultSelectedIds?: string[];
  /** Called with every open branch's id and the click or key that opened or closed one. */
  onExpandedChange?: (ids: string[], event: SyntheticEvent) => void;
  /** Called with every selected row's id and the click or key that changed them. */
  onSelectedChange?: (ids: string[], event: SyntheticEvent) => void;
  /** Called with a row's id when a click, Enter or Space activates it. */
  onActivate?: (id: string) => void;
}

type VisibleNode = { node: TreeViewNode; depth: number; parentId?: string; position: number; count: number };
function flatten(items: TreeViewNode[], expanded: Set<string>, depth = 1, parentId?: string): VisibleNode[] {
  return items.flatMap((node, index) => [
    { node, depth, parentId, position: index + 1, count: items.length },
    ...(node.children?.length && expanded.has(node.id) ? flatten(node.children, expanded, depth + 1, node.id) : []),
  ]);
}

const ACTIONS = ".area-tree-view__actions";
const FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]";
/** A row's controls that a key can reach, in order. */
const actionsOf = (row: Element | null | undefined) => Array.from(row?.querySelector(ACTIONS)?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
  .filter(control => !control.matches(":disabled") && control.closest(ACTIONS) === row?.querySelector(ACTIONS));
/** Every enabled node, open or not, in order. */
const allEnabled = (items: TreeViewNode[]): string[] => items.flatMap(node => [...(node.disabled ? [] : [node.id]), ...allEnabled(node.children ?? [])]);

/**
 * A single-tab-stop hierarchical list. Arrow keys navigate; Space activates or checks. A checkbox tree is
 * multiselectable (WAI-ARIA tree view): Shift with ↓ or ↑ moves and checks, Ctrl or ⌘ with A checks every row (or
 * clears them when all are checked).
 */
export const TreeView = /* @__PURE__ */ forwardRef<HTMLDivElement, TreeViewProps>(function TreeView(
  { items, selectionMode = "navigation", expandedIds, defaultExpandedIds = [], onExpandedChange,
    selectedIds, defaultSelectedIds = [], onSelectedChange, onActivate, currentId, size, guides, stickyBranches,
    className, onKeyDown, ...rest }, ref,
) {
  const [expandedNow, setExpanded] = useControllableValue(expandedIds, defaultExpandedIds, onExpandedChange);
  const [selectedNow, setSelected] = useControllableValue(selectedIds, defaultSelectedIds, onSelectedChange);
  const expanded = useMemo(() => new Set(expandedNow), [expandedNow]);
  const selected = useMemo(() => new Set(selectedNow), [selectedNow]);
  const visible = useMemo(() => flatten(items, expanded), [items, expanded]);
  const [focused, setFocused] = useState<string | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRefs(root, ref);
  const typeahead = useTypeahead();
  const activeId = visible.some(row => row.node.id === focused && !row.node.disabled) ? focused :
    visible.find(row => row.node.id === currentId && !row.node.disabled)?.node.id ??
    visible.find(row => !row.node.disabled)?.node.id;
  const focusItem = (id: string) => {
    setFocused(id);
    root.current?.querySelector<HTMLElement>(`[role="treeitem"][data-tree-id="${CSS.escape(id)}"]`)?.focus();
  };
  const setExpansion = (id: string, open: boolean, event: SyntheticEvent) => {
    const next = new Set(expanded);
    if (open) next.add(id); else next.delete(id);
    setExpanded([...next], event);
  };
  const activate = (id: string, event: SyntheticEvent) => {
    if (selectionMode === "checkbox") {
      const next = new Set(selected);
      if (next.has(id)) next.delete(id); else next.add(id);
      setSelected([...next], event);
    } else {
      setSelected([id], event);
      onActivate?.(id);
    }
  };
  // Rows are memoised and take one stable object whose methods call the latest closures, so a change re-renders only
  // the rows whose own state changed: a focus moves two rows, a page change two, a branch opening its new rows
  // (2026-11-25: every visible row re-rendered on each, 40+ ms with a large folder open).
  const latest = useRef({ activate, setExpansion, focusItem, setFocused });
  latest.current = { activate, setExpansion, focusItem, setFocused };
  const [api] = useState<RowApi>(() => ({
    activate: (id, event) => latest.current.activate(id, event),
    toggle: (id, open, event) => latest.current.setExpansion(id, open, event),
    focusItem: id => latest.current.focusItem(id),
    focused: id => latest.current.setFocused(id),
  }));
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    const target = event.target as HTMLElement;
    const row = target.closest<HTMLElement>('[role="treeitem"]');
    const eventId = row?.dataset.treeId ?? activeId;
    if (event.defaultPrevented || !eventId) return;
    // In RTL text, the arrow that points into the content opens (audit D-13), as Tabs.
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const key = rtl && event.key === "ArrowLeft" ? "ArrowRight" : rtl && event.key === "ArrowRight" ? "ArrowLeft" : event.key;
    // A key on one of the row's controls: → and ← move along them, ← from the first and Escape go back to the row;
    // ↑ and ↓ still move between rows. Enter, Space and letters are the control's own.
    if (row && target !== row && target.closest(ACTIONS)) {
      const controls = actionsOf(row);
      const at = controls.indexOf(target);
      if (key === "ArrowRight" || key === "ArrowLeft" || key === "Escape") {
        event.preventDefault();
        const step = key === "ArrowRight" ? 1 : -1;
        if (key === "Escape" || at + step < 0) row.focus();
        else if (at + step < controls.length) controls[at + step]!.focus();
        else { const child = expanded.has(eventId) ? visible.find(entry => entry.node.id === eventId)?.node.children?.find(node => !node.disabled)?.id : undefined; if (child) focusItem(child); }
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return;
    }
    const enabled = visible.filter(row => !row.node.disabled);
    const place = visible.findIndex(row => row.node.id === eventId);
    const current = visible[place]!;
    // From a disabled row (a key on one of its controls) the arrows step from its place in the list: the rows before it.
    const index = current.node.disabled ? visible.slice(0, place).filter(row => !row.node.disabled).length - 0.5 : enabled.indexOf(current);
    let next: string | undefined;
    const multiple = selectionMode === "checkbox";
    // Ctrl or ⌘ with A checks every row, or clears them when every row is checked (WAI-ARIA tree view).
    if (multiple && (event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === "a") {
      event.preventDefault();
      const every = allEnabled(items);
      const all = every.every(id => selected.has(id));
      const nextIds = all ? [...selected].filter(id => !every.includes(id)) : [...new Set([...selected, ...every])];
      setSelected(nextIds, event);
      return;
    }
    // A space inside a typeahead run is part of the name typed, not a check (audit Q6).
    const typing = key === " " && typeahead.typing();
    switch (typing ? "" : key) {
      case "ArrowDown": case "ArrowUp":
        next = enabled[key === "ArrowDown" ? Math.min(Math.floor(index + 1), enabled.length - 1) : Math.max(Math.ceil(index - 1), 0)]?.node.id;
        // Shift moves and checks the row it lands on (WAI-ARIA tree view, multi-select).
        if (multiple && event.shiftKey && next && next !== eventId) activate(next, event);
        break;
      case "Home": next = enabled[0]?.node.id; break;
      case "End": next = enabled.at(-1)?.node.id; break;
      case "ArrowRight": {
        // A leaf, or an open branch, steps into its row's controls first (Interaction pass, 2026-12-15).
        const controls = target === row ? actionsOf(row) : [];
        if (controls.length && (!current.node.children?.length || expanded.has(eventId))) { event.preventDefault(); controls[0]!.focus(); return; }
        if (current.node.children?.length) {
          if (!expanded.has(eventId)) setExpansion(eventId, true, event);
          else next = current.node.children.find(child => !child.disabled)?.id;
        }
        break;
      }
      case "ArrowLeft":
        if (current.node.children?.length && expanded.has(eventId)) setExpansion(eventId, false, event);
        else { // the nearest branch above that isn't disabled; with none, it stays
          let above = visible.find(row => row.node.id === current.parentId);
          while (above?.node.disabled) { const id = above.parentId; above = visible.find(row => row.node.id === id); }
          next = above?.node.id;
        }
        break;
      case "Enter": case " ": if (!current.node.disabled) activate(eventId, event); break;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.altKey && !event.metaKey && !(target !== row && target.closest(ACTIONS))) {
          next = enabled[typeahead.find(event.key, { count: enabled.length, from: Math.floor(index), text: row => enabled[row]!.node.label, restart: true })]?.node.id;
        } else return;
    }
    event.preventDefault();
    if (next) focusItem(next);
  };
  return <div {...rest} ref={mergedRef} role="tree" aria-multiselectable={selectionMode === "checkbox" || undefined} className={treeViewVariants({ selectionMode, size, guides }, className)} onKeyDown={handleKeyDown}>
    {stickyBranches ? <PinnedBranches visible={visible} size={size} api={api} /> : null}
    {visible.map(({ node, depth, position, count }) => (
      <TreeRow key={node.id} node={node} depth={depth} position={position} count={count} api={api} size={size} selectionMode={selectionMode}
        open={expanded.has(node.id)} selected={selected.has(node.id)} current={currentId === node.id} tabStop={node.id === activeId} />
    ))}
  </div>;
});

interface RowApi {
  activate: (id: string, event: SyntheticEvent) => void;
  toggle: (id: string, open: boolean, event: SyntheticEvent) => void;
  focusItem: (id: string) => void;
  focused: (id: string) => void;
}
interface TreeRowProps {
  node: TreeViewNode; depth: number; position: number; count: number; api: RowApi;
  size: TreeViewProps["size"]; selectionMode: NonNullable<TreeViewProps["selectionMode"]>;
  open: boolean; selected: boolean; current: boolean; tabStop: boolean;
}
/** Checkbox's mark (choice.css `--_check`; D-34, owner 2026-12-22): one boxed check across the system, heavier than an icon. */
const BOXED_CHECK = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8.5l2 2 4-5" /></svg>;
/** One row. Memoised: it renders again only when its node or its own state changes. */
const TreeRow = /* @__PURE__ */ memo(function TreeRow({ node, depth, position, count, api, size, selectionMode, open, selected, current, tabStop }: TreeRowProps) {
  const branch = Boolean(node.children?.length);
  const actions = useRef<HTMLSpanElement | null>(null);
  // The tree is one Tab stop: its rows' controls leave the Tab order and are reached by → (handleKeyDown).
  useLayoutEffect(() => {
    actions.current?.querySelectorAll<HTMLElement>(FOCUSABLE).forEach(control => { if (control.tabIndex >= 0) control.tabIndex = -1; });
  });
  // A row with actions is named by its label alone, not "Home Lock Hide" (its content); its trailing text, unseen dot
  // and status are its description. The actions keep their own names and are reached by → (Interaction pass,
  // 2026-12-15). A row without actions is named by its content, as before.
  const id = useId();
  const part = (name: string) => node.actions ? `${id}-${name}` : undefined;
  const described = node.actions ? [node.trailing && part("trailing"), node.unseen && part("unseen"), node.status && part("status")].filter(Boolean).join(" ") || undefined : undefined;
  return <div role="treeitem" data-tree-id={node.id} data-disabled={node.disabled ? "" : undefined}
    aria-labelledby={part("label")} aria-describedby={described}
    aria-level={depth} aria-posinset={position} aria-setsize={count} aria-expanded={branch ? open : undefined}
    aria-selected={selectionMode === "navigation" ? selected : undefined}
    aria-checked={selectionMode === "checkbox" ? selected : undefined}
    aria-current={current ? "page" : undefined}
    aria-disabled={node.disabled || undefined} tabIndex={node.disabled ? undefined : tabStop ? 0 : -1} className="area-tree-view__row"
    style={{ "--_tree-depth": depth - 1 } as React.CSSProperties}
    // A disabled row takes no focus, and a press on it leaves focus where it was (C5B-03); its controls keep their own.
    onMouseDown={event => { const control = (event.target as HTMLElement).closest(FOCUSABLE); if (node.disabled && !(control && event.currentTarget.contains(control))) event.preventDefault(); }}
    onFocus={() => { if (!node.disabled) api.focused(node.id); }} onClick={event => { if (!node.disabled) { api.focusItem(node.id); api.activate(node.id, event); } }}>
    <span className="area-tree-view__chevron" aria-hidden="true" onClick={event => { if (!branch || node.disabled) return; event.stopPropagation(); api.toggle(node.id, !open, event); api.focusItem(node.id); }}>
      {branch && <Glyph name="chevron-down" size={size === "sm" ? 12 : 16} />}
    </span>
    {/* The mark is always drawn and shown by aria-checked, so it can fade both ways (MOTION.md). */}
    {selectionMode === "checkbox" && <span className="area-tree-view__check" aria-hidden="true">{BOXED_CHECK}</span>}
    {node.icon && <span className="area-tree-view__icon" aria-hidden="true">{node.icon}</span>}
    {node.field
      ? <span className="area-tree-view__label" id={part("label")} data-field="" onClick={event => event.stopPropagation()} onDoubleClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>{node.field}</span>
      : <span className="area-tree-view__label" id={part("label")} {...cutTitle}>{node.label}</span>}
    {node.trailing && <span className="area-tree-view__trailing" id={part("trailing")}>{node.trailing}</span>}
    {node.unseen && <span className="area-tree-view__unseen"><span className="area-sr-only" id={part("unseen")}>Unseen</span></span>}
    {node.status && (() => { const status = changeStatus(node.status); return <span className="area-tree-view__status" data-status={status}><span aria-hidden="true">{CHANGE_MARK[status].letter}</span><span className="area-sr-only" id={part("status")}>{CHANGE_MARK[status].word}</span></span>; })()}
    {node.actions && <span ref={actions} className="area-tree-view__actions" onClick={event => event.stopPropagation()}>{node.actions}</span>}
  </div>;
});

/**
 * Sticky branches: the ancestors of the first row under the pin line whose own rows have scrolled above it, as copies
 * for the eye (the rows themselves stay in the tree; a click scrolls to one). Its own component with its own state, so a
 * pin changing while scrolling re-renders the pins alone, never the rows (2026-11-25: with 2,000 open rows each change of
 * pins rebuilt every row's element, 10-20 ms a frame).
 */
const PinnedBranches = /* @__PURE__ */ memo(function PinnedBranches({ visible, size, api }: { visible: VisibleNode[]; size: TreeViewProps["size"]; api: RowApi }) {
  const box = useRef<HTMLDivElement | null>(null);
  const [pinned, setPinned] = useState<string[]>([]);
  // The scroll that moves the rows, found once (reading computed style after the rows change would restyle the page
  // before its frame).
  const scrollerRef = useRef<HTMLElement | null | undefined>(undefined);
  const scrollerOf = () => {
    if (scrollerRef.current !== undefined) return scrollerRef.current;
    let scroller: HTMLElement | null = box.current?.parentElement?.parentElement ?? null;
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    return (scrollerRef.current = scroller);
  };
  useEffect(() => {
    const pin = box.current, tree = pin?.parentElement;
    if (!pin || !tree) return;
    const parentOf = new Map(visible.map(row => [row.node.id, row.parentId]));
    let frame = 0;
    // Measured in a frame, on the layout the frame needs anyway; the first row under a line is found by halving, so a
    // tree of thousands of open rows reads a handful of rows a scroll frame.
    const measure = () => {
      frame = 0;
      const rows = tree.querySelectorAll<HTMLElement>(':scope > [role="treeitem"]');
      if (!rows.length) return;
      const line = pin.getBoundingClientRect().top;
      const pitch = rows[1] ? rows[1].getBoundingClientRect().top - rows[0]!.getBoundingClientRect().top : rows[0]!.offsetHeight;
      const index = new Map<string, number>();
      rows.forEach((row, at) => index.set(row.dataset.treeId!, at));
      const top = (id: string) => { const at = index.get(id); return at === undefined ? Infinity : rows[at]!.getBoundingClientRect().top; };
      const firstBelow = (y: number) => {
        let low = 0, high = rows.length;
        while (low < high) { const mid = (low + high) >> 1; if (rows[mid]!.getBoundingClientRect().bottom > y) high = mid; else low = mid + 1; }
        return rows[low]?.dataset.treeId;
      };
      let chain: string[] = [];
      // Twice: the pinned rows cover the first rows under the line, so the row they hold is further down.
      for (let pass = 0; pass < 2; pass++) {
        const under = firstBelow(line + chain.length * pitch + 1);
        const ancestors: string[] = [];
        for (let parent = under ? parentOf.get(under) : undefined; parent; parent = parentOf.get(parent)) ancestors.unshift(parent);
        chain = ancestors.filter(id => top(id) < line);
      }
      setPinned(current => current.join("|") === chain.join("|") ? current : chain);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    schedule();
    const target: HTMLElement | Window = scrollerOf() ?? window;
    target.addEventListener("scroll", schedule, { passive: true });
    return () => { target.removeEventListener("scroll", schedule); if (frame) cancelAnimationFrame(frame); };
  }, [visible]);
  const scrollTo = (id: string) => {
    const row = box.current?.parentElement?.querySelector<HTMLElement>(`[role="treeitem"][data-tree-id="${CSS.escape(id)}"]`);
    const scroller = scrollerOf();
    if (row && box.current && scroller) scroller.scrollTop += row.getBoundingClientRect().top - box.current.getBoundingClientRect().top;
    api.focusItem(id);
  };
  const byId = pinned.length ? new Map(visible.map(row => [row.node.id, row])) : undefined;
  return <div ref={box} className="area-tree-view__pinned" aria-hidden="true">
    {pinned.map(id => byId?.get(id)).filter(Boolean).map(row => (
      <div key={row!.node.id} className="area-tree-view__pin" style={{ "--_tree-depth": row!.depth - 1 } as React.CSSProperties} onClick={() => scrollTo(row!.node.id)}>
        <span className="area-tree-view__chevron"><Glyph name="chevron-down" size={size === "sm" ? 12 : 16} /></span>
        {row!.node.icon && <span className="area-tree-view__icon">{row!.node.icon}</span>}
        <span className="area-tree-view__label">{row!.node.label}</span>
        {row!.node.trailing && <span className="area-tree-view__trailing">{row!.node.trailing}</span>}
      </div>
    ))}
  </div>;
});
