import { useSystemDefault } from "./SystemDefaults.tsx";
import { fieldControl, useFieldControl } from "./field-context.ts";
import { useMergedRefs } from "./merge-refs.ts";
import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import { useLayoutEffect } from "./layout-effect.ts";
import type { ButtonHTMLAttributes, FocusEvent, KeyboardEvent, ReactNode, SyntheticEvent } from "react";
import { customSelectVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { Glyph } from "./Glyph.tsx";
import { giveFocusBack, scrollOptionIntoList, useAnchoredPosition, useCloseWhenOff, useOpenState, type OpenChangeEvent } from "./overlay.ts";
import { resolveValidation, validationAttributes, type ValidationStatus } from "./validation.ts";
import { ScrollArea } from "./ScrollArea.tsx";
import { Input } from "./Input.tsx";
import { MENU_OFFSET, OVERLAY_PADDING } from "./Overlays.tsx";
import { announce } from "./announce.ts";
import { highlightMatch } from "./highlight.tsx";
import { useTypeahead } from "./list-keys.ts";
import { composing } from "./composing.ts";
import { ListLoadingRow } from "./list-status.tsx";
import { FormValue, RequiredValue, useFormReset } from "./form-value.tsx";
import { NO_ITEMS } from "./shared.ts";
const PAGE = 10;

export interface CustomSelectOption {
  value: string;
  /** What the trigger shows and typeahead matches. */
  label: string;
  /** A muted line under the label ("Edit, suggest, comment, and share"). */
  description?: ReactNode;
  /** A leading icon, shown in the row and, for the chosen option, in the trigger. */
  icon?: ReactNode;
  disabled?: boolean;
  /** Options with the same group are listed together under it, groups ruled apart. */
  group?: string;
  /** In the grid layout, a picture of the option drawn over its label in a 4:3 frame (a setting's figure). Without
   *  one, a grid cell draws the option's icon at the large icon size (a swatch). Ignored in the list. */
  preview?: ReactNode;
}

type Manifest = VariantProps<typeof MANIFESTS.customSelect>;

export interface CustomSelectProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange" | "type" | "role"> {
  /** The trigger's treatment: `outline` (default), `soft` or `ghost`. */
  variant?: Manifest["variant"];
  /** The trigger's height and type: `md` (default), `sm` or `lg`. */
  size?: Manifest["size"];
  /** The trigger fills its container's width. On its own it is as wide as its longest option; in a Field, a Setting row or a Panel row, a contained 16rem. */
  fullWidth?: boolean;
  /**
   * How the open list lays its options out. `list` (default): Menu's rows. `grid`: cells in equal columns, each its
   * `preview` (or its icon, large) over its label, the list as wide as the Field it sits in; Left / Right step in
   * reading order and Up / Down go to the nearest cell in the next row (List box's grid).
   */
  layout?: Manifest["layout"];
  /** The options. */
  items?: CustomSelectOption[];
  /** Shown in the trigger while nothing is chosen. */
  placeholder?: ReactNode;
  /**
   * A region under the options, ruled off (Menu's footer): Save and Cancel for a set that waits to be kept (hold the
   * set as a draft in `values`, keep it on Save, drop it on Cancel and when the list closes), or a link to manage the
   * options. Its controls take focus, so the list stays open while they have it.
   */
  footer?: ReactNode;
  /** With `multiple`, what the trigger says once three or more are chosen (default "3 selected"); one or two show their labels. */
  selectedLabel?: (count: number) => string;
  /** The selected option's value (controlled). */
  value?: string | null;
  /** The option chosen at first, uncontrolled; none by default. */
  defaultValue?: string | null;
  /**
   * Picks any number of options: choosing a row toggles it and the list stays open, the trigger lists the chosen
   * labels in the list's order, and the value is `values` / `defaultValues` / `onValuesChange` (`value` and
   * `onValueChange` are ignored).
   */
  multiple?: boolean;
  /** With `multiple`, the chosen options' values, controlled, in the list's order. */
  values?: readonly string[];
  /** With `multiple`, the options chosen at first, uncontrolled. */
  defaultValues?: readonly string[];
  /** Paints the trigger as an error and sets `aria-invalid`; the same as `validationStatus="error"`. */
  invalid?: boolean;
  /** Semantic validation paint, as Input's: `error` (also `invalid`), `success` or `warning`. A Field passes its own. */
  validationStatus?: ValidationStatus;
  /** Internal Field-to-control validation bridge; plain HTML uses the matching data attribute. */
  "data-validation-status"?: ValidationStatus;
  /**
   * Shows a value set elsewhere: the trigger stays focusable and announces `aria-readonly`, the list doesn't open and
   * typing doesn't change the choice, as Radio group's and Input's read-only.
   */
  readOnly?: boolean;
  /** Submits the chosen value with a form under this name. */
  name?: string;
  /**
   * A form cannot submit without an option chosen: the trigger takes focus, shows the error and the browser's message
   * is said.
   */
  required?: boolean;
  /** The list is open (controlled); `defaultOpen` opens it at first; `onOpenChange` hears it open and close. */
  open?: boolean;
  /** Whether the list starts open, uncontrolled. */
  defaultOpen?: boolean;
  /**
   * A field at the top of the open list narrows it as you type, the typed text marked in each option. Focus moves
   * into the field while the list is open: the arrows move, Enter chooses, Escape closes. With `multiple`, the
   * options chosen when it opened are listed first and a Select all row toggles every option shown.
   */
  filterable?: boolean;
  /** Names the filter field and is its placeholder (default "Filter"). */
  filterLabel?: string;
  /** What the list says when the filter matches nothing (default "No results"). */
  emptyText?: ReactNode;
  /** Names the Select all row (default "Select all"). */
  selectAllLabel?: string;
  /**
   * The options are on their way (a search sent to a server): the open list shows a loading row (a Spinner and
   * `loadingText`) above the options it has, after a short wait, says it politely, and is `aria-busy`. The empty words
   * and the result count wait until it ends. The same prop as Combobox's and Tag picker's.
   */
  loading?: boolean;
  /** The loading row's words. Defaults to "Loading", as Menu's. */
  loadingText?: string;
  /** The chosen value and the event that chose it. */
  onValueChange?: (value: string, event: SyntheticEvent) => void;
  /** With `multiple`, called with every chosen value, in the list's order, and the event that changed them. */
  onValuesChange?: (values: string[], event: SyntheticEvent) => void;
  /** Called when the list opens or closes. `event` is what did it, absent where nothing was pressed. */
  onOpenChange?: (open: boolean, event?: OpenChangeEvent) => void;
  /**
   * Called with the option the pointer or the arrow keys are on while the list is open, and `null` when it closes, so
   * a host can preview an option before it is chosen. A choice still arrives through `onValueChange` /
   * `onValuesChange`.
   */
  onHighlightChange?: (value: string | null) => void;
}

/** The typed filter matches an option's label or its text description. */
const filterMatches = (option: CustomSelectOption, text: string) => {
  const query = text.trim().toLocaleLowerCase();
  return !query || option.label.toLocaleLowerCase().includes(query)
    || (typeof option.description === "string" && option.description.toLocaleLowerCase().includes(query));
};

/**
 * Picks one value from a short list whose options need more than text: icons, a description
 * under the label, groups. The trigger is a button (WAI select-only combobox): Enter, Space and
 * the arrows open the list, typing jumps to a label, focus never leaves the trigger. The list is
 * Menu's surface and rows, placed by the shared overlay engine.
 */
export const CustomSelect = /* @__PURE__ */ fieldControl(/* @__PURE__ */ forwardRef<HTMLButtonElement, CustomSelectProps>(function CustomSelect(
  props, ref,
) {
  // A Field around it passes its id, description and state by context (field-context.ts).
  let { items, value, defaultValue = null, onValueChange, placeholder = "Select…", variant, size, fullWidth, layout = "list", invalid, validationStatus,
    readOnly, name, required, open: openProp, defaultOpen, onOpenChange, onHighlightChange, multiple = false, values, defaultValues, onValuesChange,
    filterable = false, filterLabel = "Filter", emptyText = "No results", selectAllLabel = "Select all", footer, loading: loadingProp, loadingText = "Loading",
    selectedLabel = (count: number) => `${count} selected`,
    disabled, className, style, onKeyDown, onBlur, onClick, form, "aria-invalid": ariaInvalid, "data-validation-status": fieldStatus, ...rest } = useFieldControl(CustomSelect, props);
  // The system's defaults (SystemDefaults) where the use gives none.
  variant = useSystemDefault("customSelect", "variant", variant, customSelectVariants.manifest.variants.variant);
  size = useSystemDefault("customSelect", "size", size, customSelectVariants.manifest.variants.size);
  const options = items ?? NO_ITEMS;
  const id = useId();
  const listId = `${id}-listbox`;
  const [ownValue, setOwnValue] = useState<string | null>(defaultValue);
  const [ownValues, setOwnValues] = useState<readonly string[]>(defaultValues ?? NO_ITEMS);
  const chosen = values !== undefined ? values : ownValues;
  const selected = multiple ? (chosen[0] ?? null) : value !== undefined ? value : ownValue;
  const isChosen = (option: CustomSelectOption) => multiple ? chosen.includes(option.value) : option.value === selected;
  const selectedOption = multiple ? null : options.find(option => option.value === selected) ?? null;
  // A set reads as its labels in the list's order ("Item one, Item two") while one or two are chosen, then as a count
  // ("3 selected"; WRITING.md, "A choice of several").
  const chosenOptions = multiple ? options.filter(isChosen) : [];
  // On its own the trigger is as wide as its longest option (P3-04): the labels it can show, for the CSS to measure
  // (custom-select.css, "The sizer"). A ghost is as wide as its value, and a full-width one as its container.
  // The placeholder counts only where it can show: a choice made at first is never taken back by the list.
  const [startsEmpty] = useState(selected == null);
  const sizer = variant === "ghost" || fullWidth ? undefined
    : [(multiple || startsEmpty) && typeof placeholder === "string" ? placeholder : "", ...options.map(option => option.label), multiple ? selectedLabel(options.length) : ""].filter(Boolean).join("\n");
  const chosenLabel = multiple ? chosenOptions.length > 2 ? selectedLabel(chosenOptions.length) : chosenOptions.map(option => option.label).join(", ") : selectedOption?.label;
  const [shownOpen, setOpenState] = useOpenState(openProp, defaultOpen, onOpenChange);
  const open = shownOpen && !readOnly && !disabled;
  useCloseWhenOff(Boolean(disabled || readOnly), shownOpen, setOpenState);
  // A submit that found nothing chosen marks the trigger invalid until something is (form contract, plan C3).
  const [missing, setMissing] = useState(false);
  const hasValue = multiple ? chosen.length > 0 : selected !== null && selected !== "";
  if (missing && hasValue) setMissing(false);
  const { status } = resolveValidation({ validationStatus, invalid: invalid || missing, ariaInvalid, fieldStatus });
  const loading = Boolean(loadingProp);
  const [active, setActive] = useState(-1);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const mergedRef = useMergedRefs(triggerRef, ref);
  const listRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const search = useTypeahead(open);
  const initial = useRef(defaultValue);
  const initialValues = useRef(defaultValues ?? NO_ITEMS);
  const filterRef = useRef<HTMLInputElement | null>(null);
  const [filterText, setFilterText] = useState("");
  // The panel: the list with its filter field above or its footer below, focus inside it while it is open (V7). A list
  // that loads is a panel too, so its loading row sits beside the listbox, which owns only options (Q5, Q14).
  // So is a list with nothing in it: its words are not an option (SF-32). It stays one once it has been, so options that
  // arrive while the list is open fill the same surface.
  const wasEmpty = useRef(false);
  if (options.length === 0) wasEmpty.current = true;
  const panel = filterable || (footer !== undefined && footer !== null && footer !== false) || loadingProp !== undefined || wasEmpty.current;
  // The set as it was when the list opened, listed first, so rows don't jump while they are toggled.
  const openedWith = useRef<readonly string[]>(NO_ITEMS);

  // Grouped options are listed group by group, in the order each group first appears; the
  // index of a row is its place in this order.
  const rows = useMemo(() => {
    const found = filterable ? options.filter(option => filterMatches(option, filterText)) : options;
    const groupOrder = [...new Set(found.map(option => option.group))];
    const sorted = [...found].sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group));
    if (!multiple || !filterable || groupOrder.some(group => group !== undefined)) return sorted;
    const first = openedWith.current;
    return [...sorted.filter(option => first.includes(option.value)), ...sorted.filter(option => !first.includes(option.value))];
  }, [options, filterable, filterText, multiple, open]); // eslint-disable-line react-hooks/exhaustive-deps -- reordered as it opens
  const enabled = (index: number) => !!rows[index] && !rows[index]!.disabled;
  const firstEnabled = () => rows.findIndex(option => !option.disabled);
  const lastEnabled = () => { for (let i = rows.length - 1; i >= 0; i--) if (enabled(i)) return i; return -1; };
  const move = (from: number, delta: number) => {
    // Clamped, not wrapped (APG select-only): Page keys jump, then settle on an enabled row.
    let next = Math.max(0, Math.min(rows.length - 1, from + delta));
    const step = delta > 0 ? 1 : -1;
    while (next >= 0 && next < rows.length && !enabled(next)) next += step;
    return enabled(next) ? next : from;
  };

  const setOpen = (next: boolean, event?: OpenChangeEvent) => {
    if (next === open) return;
    setOpenState(next, event);
  };
  const openList = (highlight: "selected" | "first" | "last" | number, event: OpenChangeEvent) => {
    if (disabled || readOnly) return;
    if (panel) {
      // The rows reorder as the list opens; the effect below highlights the choice in the new order.
      openedWith.current = chosen;
      setActive(-1);
      setOpen(true, event);
      return;
    }
    const current = rows.findIndex(option => option.value === selected);
    setActive(typeof highlight === "number" ? highlight
      : highlight === "first" ? firstEnabled() : highlight === "last" ? lastEnabled()
      : current >= 0 && enabled(current) ? current : firstEnabled());
    setOpen(true, event);
  };
  const close = (event?: OpenChangeEvent) => { setOpen(false, event); setActive(-1); setFilterText(""); };
  // Pressed away from its filter on nothing that takes focus, it gives focus back to the trigger, as every surface that took
  // it (giveFocusBack; C5A-27).
  const giveBack = () => { if (panel) requestAnimationFrame(() => giveFocusBack(listRef.current, triggerRef.current)); };
  // Focus leaving the select (not moving between its trigger, filter, Select all and footer) closes the list.
  const leave = (event: FocusEvent) => {
    const next = event.relatedTarget as Element | null;
    // The list's own scroller taking focus (a press on its padding) is leaving too, as it was before the panel.
    if (next && rootRef.current?.contains(next) && !next.matches('[role="listbox"], [popover]')) return;
    close(event);
    if (!next && listRef.current?.contains(event.target)) giveBack();
  };
  // Opened from outside (`open` or `defaultOpen`), the list highlights the choice, as a press on the trigger does.
  useEffect(() => {
    if (!open || active >= 0) return;
    const current = rows.findIndex(option => option.value === selected);
    setActive(current >= 0 && enabled(current) ? current : firstEnabled());
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps -- highlights once as it opens, not again as the rows change
  const choose = (index: number, event: SyntheticEvent) => {
    const option = rows[index];
    if (!option || option.disabled) return;
    if (multiple) {
      // Toggled in place; the set keeps the list's order.
      const on = !chosen.includes(option.value);
      const next = options.filter(entry => entry.value === option.value ? on : chosen.includes(entry.value)).map(entry => entry.value);
      if (values === undefined) setOwnValues(next);
      onValuesChange?.(next, event);
      return;
    }
    if (value === undefined) setOwnValue(option.value);
    if (option.value !== selected) onValueChange?.(option.value, event);
  };

  // A form reset returns an uncontrolled select to its first value.
  useFormReset(triggerRef, () => {
    if (value === undefined) setOwnValue(initial.current);
    if (values === undefined) setOwnValues(initialValues.current);
    setMissing(false);
    close();
  });

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || typeof list.showPopover !== "function") return;
    const shown = list.matches(":popover-open");
    // With a filter, focus moves into it; with a footer alone it stays on the trigger, and Tab goes on into the footer.
    if (open && !shown) { list.showPopover(); filterRef.current?.focus({ preventScroll: true }); }
    if (!open && shown) {
      // Focus inside the panel goes back to the trigger before the list hides, so it never falls to the page.
      if (list.contains(document.activeElement)) triggerRef.current?.focus({ preventScroll: true });
      list.hidePopover();
    }
  }, [open]);
  // A narrowed list highlights its first option and says how many it found (components audit D1); while the options
  // load the count waits, and is said once they arrive (Q5).
  useEffect(() => {
    if (!open || !filterable) return;
    setActive(rows.findIndex(option => !option.disabled));
    if (filterText.trim() && !loading) announce(rows.length ? `${rows.length} ${rows.length === 1 ? "result" : "results"}` : typeof emptyText === "string" ? emptyText : "");
  }, [filterText, loading]); // eslint-disable-line react-hooks/exhaustive-deps -- a new filter or the end of loading, not each row change
  // Menu's engine (audit S16): the list starts at the trigger's start, 4 below it, flips and shifts.
  // A grid starts at its Field and takes its width, so a horizontal Field's label column gives the cells room.
  const grid = layout === "grid";
  useAnchoredPosition(rootRef, listRef, open, { side: "bottom", align: "start", offset: MENU_OFFSET, padding: OVERLAY_PADDING, onAnchorLeave: () => close(),
    anchorRect: grid ? anchor => (anchor.closest(".area-field") ?? anchor).getBoundingClientRect() : undefined });
  // Up and Down in a grid: the nearest enabled cell by centre in the row below or above (List box's geometry).
  const vertical = (from: number, down: boolean) => {
    const cells = [...(listRef.current?.querySelectorAll<HTMLElement>("[data-index]") ?? [])];
    const current = cells.find(cell => Number(cell.dataset.index) === from);
    if (!current) return from;
    const box = current.getBoundingClientRect();
    const centre = box.left + box.width / 2;
    let best: { index: number; row: number; dx: number } | undefined;
    for (const cell of cells) {
      const index = Number(cell.dataset.index);
      if (!enabled(index)) continue;
      const rect = cell.getBoundingClientRect();
      if (down ? rect.top < box.bottom - 1 : rect.bottom > box.top + 1) continue;
      const row = down ? rect.top : -rect.bottom;
      const dx = Math.abs(rect.left + rect.width / 2 - centre);
      if (!best || row < best.row - 1 || (Math.abs(row - best.row) <= 1 && dx < best.dx)) best = { index, row, dx };
    }
    return best?.index ?? from;
  };
  // The highlighted option, told once per change; null once the list is closed.
  const highlighted = open && active >= 0 ? rows[active]?.value ?? null : null;
  const told = useRef<string | null>(null);
  useEffect(() => {
    if (highlighted === told.current) return;
    told.current = highlighted;
    onHighlightChange?.(highlighted);
  }, [highlighted, onHighlightChange]);
  useEffect(() => {
    if (!open || active < 0) return;
    scrollOptionIntoList(listRef.current, listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`));
  }, [open, active]);

  // Typeahead (list-keys.ts): from the current row, or the choice while the list is closed.
  const typeahead = (key: string) => search.find(key, {
    count: rows.length, enabled, text: row => rows[row]!.label,
    from: open ? active : rows.findIndex(option => option.value === selected),
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled || readOnly) return;
    const { key, altKey } = event;
    if (!open) {
      if (key === "ArrowDown" || key === "ArrowUp" || key === "Enter" || key === " ") {
        event.preventDefault();
        openList(key === "ArrowUp" && !altKey && selected === null ? "last" : "selected", event);
      } else if (key === "Home" || key === "End") {
        event.preventDefault();
        openList(key === "Home" ? "first" : "last", event);
      } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !altKey) {
        const match = typeahead(key);
        if (match >= 0) { event.preventDefault(); openList(match, event); }
      }
      return;
    }
    switch (key) {
      case "ArrowDown": event.preventDefault(); setActive(current => grid && current >= 0 ? vertical(current, true) : move(current < 0 ? -1 : current, 1)); break;
      case "ArrowUp":
        event.preventDefault();
        if (altKey) { if (!multiple) choose(active, event); close(event); }
        else setActive(current => grid && current >= 0 ? vertical(current, false) : move(current < 0 ? rows.length : current, -1));
        break;
      case "ArrowRight":
      case "ArrowLeft": {
        if (!grid) break;
        event.preventDefault();
        const forward = (key === "ArrowRight") !== (getComputedStyle(event.currentTarget).direction === "rtl");
        setActive(current => move(current < 0 ? (forward ? -1 : rows.length) : current, forward ? 1 : -1));
        break;
      }
      case "Home": event.preventDefault(); setActive(firstEnabled()); break;
      case "End": event.preventDefault(); setActive(lastEnabled()); break;
      case "PageDown": event.preventDefault(); setActive(current => move(current, PAGE)); break;
      case "PageUp": event.preventDefault(); setActive(current => move(current, -PAGE)); break;
      // A set stays open: Enter and Space toggle the row, Escape, Tab or Alt+Up close.
      case "Enter": event.preventDefault(); choose(active, event); if (!multiple) close(event); break;
      case " ":
        // A space inside a typeahead search is part of the label, not a choice.
        if (search.typing()) { const match = typeahead(key); if (match >= 0) setActive(match); event.preventDefault(); break; }
        event.preventDefault(); choose(active, event); if (!multiple) close(event); break;
      case "Escape": event.preventDefault(); close(event); break;
      case "Tab": {
        // A footer's controls are the next stop while the list is open.
        const control = !event.shiftKey ? listRef.current?.querySelector<HTMLElement>(".area-menu__footer :is(button, a[href], input, select, textarea, [tabindex]):not([disabled], [tabindex='-1'])") : null;
        if (control) { event.preventDefault(); control.focus(); break; }
        if (!multiple) choose(active, event); close(event); break;
      }
      default:
        if (key.length === 1 && !event.ctrlKey && !event.metaKey && !altKey) {
          const match = typeahead(key);
          if (match >= 0) { event.preventDefault(); setActive(match); }
        }
    }
  };

  const activeId = open && active >= 0 ? `${id}-option-${active}` : undefined;
  const labelledBy = rest["aria-labelledby"];
  const label = rest["aria-label"];
  const groups = new Map<string | undefined, number[]>();
  rows.forEach((option, index) => groups.set(option.group, [...(groups.get(option.group) ?? []), index]));

  const renderRow = (index: number) => {
    const option = rows[index]!;
    const isSelected = isChosen(option);
    return <div key={option.value} id={`${id}-option-${index}`} data-index={index} role="option" aria-selected={isSelected}
      aria-disabled={option.disabled || undefined} data-disabled={option.disabled ? "" : undefined}
      className="area-menu__item area-custom-select__option" data-highlighted={index === active ? "" : undefined}
      /* The chosen row shows the active plate and the check, as every value picker (plan B7.7); a grid's own rules mark
         its cell (the plate for words, the selected edge for a picture). */
      data-selected={isSelected && !grid ? "" : undefined}
     
      onPointerDown={event => event.preventDefault()}
      onPointerMove={() => { if (!option.disabled && index !== active) setActive(index); }}
      onClick={event => { if (option.disabled) return; choose(index, event); if (!multiple) close(event); if (!panel) triggerRef.current?.focus(); }}>
      {grid ? [
        option.preview ? <span key="preview" className="area-custom-select__preview" aria-hidden="true">{option.preview}</span>
          : option.icon ? <span key="icon" className="area-menu__icon" aria-hidden="true">{option.icon}</span> : null,
        <span key="caption" className="area-custom-select__caption">{option.label}</span>,
      ] : <>
      {option.icon ? <span className="area-menu__icon" aria-hidden="true">{option.icon}</span> : null}
      {option.description
        ? <span className="area-menu__lines"><span className="area-menu__text">{highlightMatch(option.label, filterText)}</span><span className="area-menu__description">{option.description}</span></span>
        : <span className="area-menu__text">{highlightMatch(option.label, filterText)}</span>}
      <span className="area-menu__check" aria-hidden="true"><Glyph name="check" /></span>
      </>}
    </div>;
  };

  // In a grid each run of options (the whole list, or a group's) is one grid of cells.
  const run = (indexes: number[], key: string) => grid
    ? <div key={key} className="area-custom-select__grid" role="presentation">{indexes.map(renderRow)}</div>
    : indexes.map(renderRow);

  const optionList = [...groups].map(([group, indexes], position) => group
    ? [position > 0 ? <div key={`${group}-rule`} className="area-menu__separator area-custom-select__separator" role="presentation" /> : null,
      <div key={group} role="group" aria-labelledby={`${id}-group-${position}`} className="area-custom-select__group">
        <div id={`${id}-group-${position}`} className="area-menu__label" role="presentation"><span className="area-menu__label-text">{group}</span></div>
        {run(indexes, `${group}-cells`)}
      </div>]
    : run(indexes, "cells"));

  // Select all (V7; SelectPanel's showSelectAll, the quick input's check-all): every enabled option shown, or none.
  const shown = rows.filter(option => !option.disabled);
  const allOn = shown.length > 0 && shown.every(isChosen);
  const someOn = !allOn && shown.some(isChosen);
  const selectAll = (event: SyntheticEvent) => {
    const off = new Set(allOn ? shown.map(option => option.value) : []);
    const on = new Set(allOn ? [] : shown.map(option => option.value));
    const next = options.filter(option => on.has(option.value) || (chosen.includes(option.value) && !off.has(option.value))).map(option => option.value);
    if (values === undefined) setOwnValues(next);
    onValuesChange?.(next, event);
    announce(`${next.length} selected`);
  };
  // The filter field's keys: the arrows move through the options and Enter chooses; Space and the rest type.
  const filterKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter and Escape while an input method composes belong to the composition, not the list (Q1, Q2).
    if (composing(event)) return;
    switch (event.key) {
      case "ArrowDown": event.preventDefault(); setActive(current => move(current < 0 ? -1 : current, 1)); break;
      case "ArrowUp":
        event.preventDefault();
        if (event.altKey) close(event); else setActive(current => move(current < 0 ? rows.length : current, -1));
        break;
      case "PageDown": event.preventDefault(); setActive(current => move(current, PAGE)); break;
      case "PageUp": event.preventDefault(); setActive(current => move(current, -PAGE)); break;
      case "Enter": event.preventDefault(); choose(active, event); if (!multiple) close(event); break;
      case "Escape": event.preventDefault(); close(event); break;
    }
  };

  const shownValue = <span className="area-custom-select__value" data-placeholder={chosenLabel ? undefined : ""}>{chosenLabel || placeholder}</span>;

  return <div ref={rootRef} className={customSelectVariants({ variant, size, fullWidth, layout }, className)} style={style}
    data-open={open ? "" : undefined}>
    <button ref={mergedRef}
      {...rest} type="button" form={form} className="area-custom-select__trigger" disabled={disabled}
      role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={listId} aria-activedescendant={activeId}
      aria-invalid={status === "error" || undefined} aria-required={required || undefined} aria-readonly={readOnly || undefined}
      {...validationAttributes(status)} data-read-only={readOnly ? "" : undefined}
      onClick={event => { onClick?.(event); if (event.defaultPrevented) return; if (open) close(event); else openList("selected", event); }}
      onKeyDown={handleKeyDown}
      onBlur={event => { onBlur?.(event); leave(event); }}>
      {selectedOption?.icon ? <span className="area-custom-select__icon" aria-hidden="true">{selectedOption.icon}</span> : null}
      {sizer === undefined ? shownValue
        : <span className="area-custom-select__sizer" data-labels={sizer} data-multiple={multiple ? "" : undefined}
          data-icon={!selectedOption?.icon && options.some(option => option.icon) ? "" : undefined}>{shownValue}</span>}
      <span className="area-custom-select__chevron" aria-hidden="true"><Glyph name="chevron-down" /></span>
    </button>
    {/* The form gets the option's value, never its label. */}
    <FormValue name={name} form={form} disabled={disabled} value={multiple ? chosen : selected ?? ""} />
    {/* A button can't be required, so a hidden required value is (plan C3). */}
    <RequiredValue required={required} value={multiple ? chosen.join(" ") : selected ?? ""} form={form} disabled={disabled || readOnly}
      control={() => triggerRef.current} onInvalid={() => setMissing(true)} />
    {panel
      ? <div ref={listRef} popover="manual" className="area-menu area-custom-select__listbox area-custom-select__panel" onBlur={leave}
          onKeyDown={event => { if (event.key === "Escape" && !event.defaultPrevented && !composing(event)) { event.preventDefault(); close(event); } }}>
          {filterable ? <div className="area-menu__header area-custom-select__header">
            <Input ref={filterRef} size="sm" variant="soft" fullWidth icon={<Glyph name="search" />} className="area-custom-select__filter"
              role="combobox" aria-label={filterLabel} placeholder={filterLabel} aria-expanded={open} aria-controls={listId}
              aria-autocomplete="list" aria-activedescendant={activeId} autoComplete="off" spellCheck={false}
              value={filterText} onChange={event => setFilterText(event.target.value)} onKeyDown={filterKeyDown} />
            {multiple ? <button type="button" role="checkbox" aria-checked={allOn ? true : someOn ? "mixed" : false}
              className="area-menu__item area-custom-select__select-all" disabled={!shown.length}
              onPointerDown={event => event.preventDefault()} onClick={selectAll}>
              <span className="area-menu__text">{selectAllLabel}</span>
              <span className="area-menu__check" aria-hidden="true"><Glyph name={someOn ? "subtract" : "check"} /></span>
            </button> : null}
          </div> : null}
          {/* A listbox holds only options, so the loading row and the empty words sit beside it (audit B-31, Q14). */}
          {loading ? <div className="area-menu__list"><ListLoadingRow>{loadingText}</ListLoadingRow></div> : null}
          {rows.length === 0 && !loading ? <div className="area-menu__list"><div className="area-menu__empty"><span className="area-menu__text">{emptyText}</span></div></div> : null}
          <ScrollArea id={listId} role="listbox" aria-multiselectable={multiple || undefined} aria-busy={loading || undefined} aria-label={typeof label === "string" ? label : undefined}
            aria-labelledby={typeof label === "string" ? undefined : labelledBy} hidden={rows.length === 0 || undefined}
            className="area-menu__list" viewportProps={{ tabIndex: undefined }}>
            {optionList}
          </ScrollArea>
          {panel && footer !== undefined && footer !== null && footer !== false ? <div className="area-menu__footer area-custom-select__footer">{footer}</div> : null}
        </div>
      : <ScrollArea ref={listRef} id={listId} role="listbox" aria-multiselectable={multiple || undefined} aria-label={typeof label === "string" ? label : undefined}
          aria-labelledby={typeof label === "string" ? undefined : labelledBy}
          popover="manual" className="area-menu area-custom-select__listbox" tabIndex={-1} viewportProps={{ tabIndex: undefined }}>
          {optionList}
        </ScrollArea>}
  </div>;
}));
