import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import { FormValue, useFormReset } from "./form-value.tsx";
import { fieldControl, useFieldControl } from "./field-context.ts";
import { useMergedRefs } from "./merge-refs.ts";
import { useControllableValue } from "./controllable-value.ts";
import { useValueView } from "./value-view.ts";
import { stepEnabled } from "./list-keys.ts";
import { useLayoutEffect } from "./layout-effect.ts";
import type { KeyboardEvent, ReactNode, SyntheticEvent } from "react";
import { comboboxVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { Glyph } from "./Glyph.tsx";
import { highlightMatch } from "./highlight.tsx";
import { scrollOptionIntoList, useAnchoredPosition, useCloseWhenOff, useOpenState, type OpenChangeEvent } from "./overlay.ts";
import { ScrollArea } from "./ScrollArea.tsx";
import { announce } from "./announce.ts";
import { MENU_OFFSET, OVERLAY_PADDING } from "./Overlays.tsx";
import { Input, InputAction, type InputProps } from "./Input.tsx";
import { composing } from "./composing.ts";
import { ListLoadingRow } from "./list-status.tsx";
import { NO_ITEMS } from "./shared.ts";

export interface ComboboxOption {
  value: string;
  /** What the field shows and filtering matches. */
  label: string;
  /** Muted text at the row's end (a shortcut, a count, a detail). */
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /** Options with the same group are listed together under it. */
  group?: string;
}

export interface ComboboxProps extends Omit<InputProps, "value" | "defaultValue" | "onChange" | "size" | "trailingAction" | "role"> {
  /** The field's height and type, as Input's: `md` by default. */
  size?: VariantProps<typeof MANIFESTS.input>["size"];
  /** The field's treatment, as Input's. */
  variant?: InputProps["variant"];
  /** The suggestions. */
  items?: ComboboxOption[];
  /** Shown when nothing matches (and nothing can be created). */
  emptyText?: ReactNode;
  /** Name of the list toggle button. */
  toggleLabel?: string;
  /** The selected option's value (controlled). */
  value?: string | null;
  /** The option chosen at first, uncontrolled; none by default. */
  defaultValue?: string | null;
  /** The text in the field (controlled). */
  inputValue?: string;
  /** The text in the field at first, uncontrolled. */
  defaultInputValue?: string;
  /** Keep typed text that matches no option (a font size, a tag); otherwise the field reverts on blur. */
  allowsCustomValue?: boolean;
  /** How options match the text. Defaults to a case-insensitive "contains". */
  filter?: (option: ComboboxOption, text: string) => boolean;
  /** The list is open (controlled); `defaultOpen` opens it at first; `onOpenChange` hears it open and close. */
  open?: boolean;
  /** Whether the list starts open, uncontrolled. */
  defaultOpen?: boolean;
  /** @deprecated Use `items`. */
  options?: ComboboxOption[];
  /** Called with the chosen value and the event that chose it (no event when a created option resolves later). */
  onValueChange?: (value: string | null, event?: SyntheticEvent) => void;
  /** Called with the field's text as it is typed. */
  onInputChange?: (text: string) => void;
  /** Offer a "Create" row for text that matches no option. */
  onCreate?: (text: string) => void;
  /** The Create row's words, to translate them: `create` takes the typed text (“Create “Teal””). */
  labels?: { create?: (text: string) => string };
  /** Called when the list opens or closes. `event` is what did it, absent where nothing was pressed. */
  onOpenChange?: (open: boolean, event?: OpenChangeEvent) => void;
  /**
   * The suggestions are on their way (a search sent to a server): the field shows Input's Spinner, and the open list a
   * loading row (a Spinner and `loadingText`) above the options it has, after a short wait, said politely; the list is
   * `aria-busy`. The empty words and their announcement wait until it ends. The same prop as Tag picker's and Custom
   * select's.
   */
  loading?: boolean;
  /** The loading row's words, also the field Spinner's name. Defaults to "Loading", as Menu's. */
  loadingText?: string;
}

const contains = (option: ComboboxOption, text: string) => option.label.toLocaleLowerCase().includes(text.trim().toLocaleLowerCase());
type Row = { kind: "option"; option: ComboboxOption } | { kind: "create"; text: string };

/**
 * An editable field with a list of suggestions that filters as you type. Arrow keys move
 * through the list without leaving the field, Enter picks, Escape closes; the list is
 * Menu's surface and rows.
 */
export const Combobox = /* @__PURE__ */ fieldControl(/* @__PURE__ */ forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  props, ref,
) {
  // A Field around it passes its id, description and state by context (field-context.ts).
  const { items, options: legacyOptions, value, defaultValue = null, onValueChange, inputValue, defaultInputValue, onInputChange,
    allowsCustomValue, onCreate, filter = contains, emptyText = "No results", loading = false, loadingText = "Loading", size, toggleLabel = "Show suggestions", labels,
    fullWidth, disabled, readOnly, open: openProp, defaultOpen, onOpenChange, className, style, onKeyDown, onBlur, onFocus, placeholder, name, form,
    ...rest } = useFieldControl(Combobox, props);
  const options = items ?? legacyOptions ?? NO_ITEMS;
  const id = useId();
  const listId = `${id}-listbox`;
  const [selected, setSelected, putSelected] = useControllableValue(value, defaultValue, onValueChange, true);
  const selectedOption = options.find(option => option.value === selected) ?? null;
  // The text follows a value the page holds: one chosen from outside shows its label, and one the page refused goes (C7C-01).
  // Only a value draws it, never typing or a label that changes.
  const [ownText, setOwnText, ask] = useValueView(value, (value === undefined ? defaultInputValue : undefined) ?? selectedOption?.label ?? "", next => options.find(option => option.value === next)?.label ?? "");
  const text = inputValue ?? ownText;
  const [shownOpen, setOpenState] = useOpenState(openProp, defaultOpen, onOpenChange);
  const open = shownOpen && !readOnly && !disabled;
  useCloseWhenOff(Boolean(disabled || readOnly), shownOpen, setOpenState);
  // Read through a ref, so a form reset's listener (set up once) sees the list as it is now.
  const openNow = useRef(open);
  openNow.current = open;
  const setOpen = (next: boolean, event?: OpenChangeEvent) => { if (next !== openNow.current) setOpenState(next, event); };
  // While the list is open from a toggle (not typing), show every option, not just matches.
  const [showAll, setShowAll] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  const listRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const initial = useRef({ value: defaultValue, text: defaultInputValue ?? selectedOption?.label ?? "" });

  const setText = (next: string) => { setOwnText(next); onInputChange?.(next); };
  const choose = (next: ComboboxOption | null, event?: SyntheticEvent) => {
    const label = next?.label ?? "";
    ask(next?.value ?? null, label);
    setSelected(next?.value ?? null, event);
    onInputChange?.(label);
  };
  // A form reset returns an uncontrolled combobox to its first value and text (audit B-12).
  useFormReset(inputRef, () => {
    putSelected(initial.current.value);
    setOwnText(value === undefined ? initial.current.text : selectedOption?.label ?? "");
    setOpen(false); setActive(-1); setShowAll(false);
  });

  // The field showing the selection is not a search: list everything until the text changes.
  const typed = !showAll && text.trim() !== "" && text !== selectedOption?.label;
  const rows = useMemo<Row[]>(() => {
    const found = typed ? options.filter(option => filter(option, text)) : options;
    // Grouped options are listed group by group, in the order each group first appears.
    const groupOrder = [...new Set(found.map(option => option.group))];
    const matches = [...found].sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group));
    const list: Row[] = matches.map(option => ({ kind: "option", option }));
    const exact = options.some(option => option.label.toLocaleLowerCase() === text.trim().toLocaleLowerCase());
    if (onCreate && text.trim() && !exact && !showAll) list.push({ kind: "create", text: text.trim() });
    return list;
  }, [options, text, showAll, filter, onCreate, typed]);
  // "No results" is said through the shared announcer, outside the listbox, which may hold only options (audit B-31,
  // components audit D1); not while the suggestions are loading, when nothing found yet means nothing (Q5).
  const empty = open && !loading && rows.length === 0;
  useEffect(() => {
    if (empty && typeof emptyText === "string") announce(emptyText);
  }, [empty]); // eslint-disable-line react-hooks/exhaustive-deps -- the words are read as they are now
  const enabled = (index: number) => rows[index] !== undefined && !(rows[index]?.kind === "option" && (rows[index] as { option: ComboboxOption }).option.disabled);
  const step = (from: number, delta: 1 | -1) => stepEnabled(from, delta, rows.length, enabled);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || typeof list.showPopover !== "function") return;
    const shown = list.matches(":popover-open");
    if (open && !shown) list.showPopover();
    if (!open && shown) list.hidePopover();
  }, [open]);
  // Menu's engine (audit S16, B-15): flips, shifts, and works without CSS anchor positioning.
  // The list starts at the field's start, 4 below it, as a menu under its trigger.
  useAnchoredPosition(rootRef, listRef, open, { side: "bottom", align: "start", offset: MENU_OFFSET, padding: OVERLAY_PADDING, onAnchorLeave: () => close() });
  useEffect(() => {
    if (!open || active < 0) return;
    scrollOptionIntoList(listRef.current, listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`));
  }, [open, active]);

  const openList = (all: boolean, highlight: "first" | "last" | "selected" | "none", event: OpenChangeEvent) => {
    if (disabled || readOnly) return;
    setShowAll(all);
    setOpen(true, event);
    const typed = !all && text.trim() !== "" && text !== selectedOption?.label;
    const found = typed ? options.filter(option => filter(option, text)) : options;
    const groupOrder = [...new Set(found.map(option => option.group))];
    const pool = [...found].sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group));
    const selectedIndex = pool.findIndex(option => option.value === selected);
    setActive(highlight === "none" ? -1 : highlight === "selected" && selectedIndex >= 0 ? selectedIndex
      : highlight === "last" ? pool.length - 1 : pool.length ? 0 : -1);
  };
  const close = (event?: OpenChangeEvent) => { setOpen(false, event); setActive(-1); setShowAll(false); };
  // A created option is selected once the host adds it to `options`.
  const pendingCreate = useRef<string | null>(null);
  useEffect(() => {
    const label = pendingCreate.current;
    if (label === null) return;
    const created = options.find(option => option.label === label);
    if (created) { pendingCreate.current = null; choose(created); }
  }, [options]); // eslint-disable-line react-hooks/exhaustive-deps -- runs when the host adds the option; choose is read as it is now
  const commitRow = (row: Row | undefined, event?: SyntheticEvent) => {
    if (!row) return;
    if (row.kind === "create") { pendingCreate.current = row.text; onCreate?.(row.text); setText(row.text); }
    else if (!row.option.disabled) {
      // The chosen option chosen again puts its label back and changes nothing, as in Custom select (C5A-22).
      if (row.option.value === selected) setText(row.option.label); else choose(row.option, event);
    }
    close(event);
  };
  // Leaving the field: keep custom text if allowed, otherwise show the selection again.
  const settle = (event?: SyntheticEvent) => {
    close(event);
    if (readOnly) return;
    const exact = options.find(option => option.label.toLocaleLowerCase() === text.trim().toLocaleLowerCase());
    if (exact) { if (exact.value !== selected) choose(exact, event); else setText(exact.label); return; }
    if (allowsCustomValue) { if (selected !== null && text.trim() !== selectedOption?.label) { ask(null, text); setSelected(null, event); } return; }
    if (!text.trim()) { if (selected !== null) choose(null, event); return; }
    setText(selectedOption?.label ?? "");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    // Enter while an input method is composing confirms the composition, not an option (audit B-13).
    if (event.defaultPrevented || composing(event)) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) openList(false, event.altKey ? "none" : "selected", event);
        else if (!event.altKey) setActive(current => step(current, 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        // Alt+Up closes the list, keeping the highlighted option if there is one (APG; audit B-31).
        if (open && event.altKey) { if (active >= 0 && rows[active]?.kind === "option") commitRow(rows[active], event); else close(event); }
        else if (!open) openList(false, "last", event);
        else setActive(current => step(current, -1));
        break;
      case "Enter":
        if (open && active >= 0) { event.preventDefault(); commitRow(rows[active], event); }
        else if (open) { event.preventDefault(); settle(event); }
        break;
      case "Escape":
        if (open) { event.preventDefault(); close(event); }
        else if (text && !readOnly) { event.preventDefault(); if (selected !== null) choose(null, event); else setText(""); }
        break;
      case "Tab":
        if (open && active >= 0 && rows[active]?.kind === "option") commitRow(rows[active], event);
        break;
    }
  };

  const activeId = open && active >= 0 ? `${id}-option-${active}` : undefined;
  let index = -1;
  const renderRow = (row: Row) => {
    index += 1;
    const current = index;
    const highlighted = current === active;
    if (row.kind === "create") {
      return <div key="__create" id={`${id}-option-${current}`} data-index={current} role="option" aria-selected={false}
        className="area-menu__item area-combobox__option" data-highlighted={highlighted ? "" : undefined}
        onPointerDown={event => event.preventDefault()} onPointerMove={() => setActive(current)} onClick={event => commitRow(row, event)}>
        <span className="area-menu__icon" aria-hidden="true"><Glyph name="add" /></span>
        <span className="area-menu__text">{labels?.create?.(row.text) ?? `Create “${row.text}”`}</span>
      </div>;
    }
    const { option } = row;
    const isSelected = option.value === selected;
    return <div key={option.value} id={`${id}-option-${current}`} data-index={current} role="option" aria-selected={isSelected}
      aria-disabled={option.disabled || undefined} data-disabled={option.disabled ? "" : undefined} className="area-menu__item area-combobox__option"
      /* The chosen option shows the active plate and the check, as every value picker (plan B7.7). */
      data-selected={isSelected ? "" : undefined}
      data-highlighted={highlighted ? "" : undefined}
      onPointerDown={event => event.preventDefault()} onPointerMove={() => { if (!option.disabled) setActive(current); }}
      onClick={event => { if (!option.disabled) commitRow(row, event); }}>
      {option.icon ? <span className="area-menu__icon" aria-hidden="true">{option.icon}</span> : null}
      {/* While the text is a search, the typed text is marked in each option (highlightMatch; components audit V4). */}
      <span className="area-menu__text">{typed ? highlightMatch(option.label, text) : option.label}</span>
      {option.description ? <span className="area-combobox__description">{option.description}</span> : null}
      <span className="area-menu__check" aria-hidden="true"><Glyph name="check" /></span>
    </div>;
  };
  // While the list fades out it keeps the rows it last showed: committing sets the text to the
  // option's label, which would otherwise list every option during the exit (docs/MOTION.md).
  const shownRows = useRef(rows);
  if (open) shownRows.current = rows;
  const listRows = open ? rows : shownRows.current;
  const groups = new Map<string | undefined, Row[]>();
  for (const row of listRows) {
    const key = row.kind === "option" ? row.option.group : undefined;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }

  return <div ref={rootRef} className={comboboxVariants({ fullWidth }, className)} style={style}
    data-open={open ? "" : undefined}>
    <Input ref={mergedRef}
      {...rest} form={form} size={size} fullWidth={fullWidth} disabled={disabled} readOnly={readOnly} placeholder={placeholder}
      loading={loading} loadingText={loadingText}
      role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={listId} aria-activedescendant={activeId}
      autoComplete="off" value={text}
      onChange={event => { setText(event.target.value); setShowAll(false); if (!open) setOpen(true, event); setActive(event.target.value.trim() ? 0 : -1); }}
      onKeyDown={handleKeyDown}
      onFocus={onFocus}
      onBlur={event => { onBlur?.(event); settle(event); }}
      trailingAction={<InputAction tabIndex={-1} tooltip={toggleLabel} aria-expanded={open} aria-controls={listId} disabled={disabled || readOnly}
        onPointerDown={event => event.preventDefault()}
        onClick={event => { if (open) close(event); else { inputRef.current?.focus(); openList(true, "selected", event); } }}
        icon={<Glyph name="chevron-down" />} />} />
    {/* The form gets the option's value, not its label; typed text only where custom values are allowed (audit B-12). */}
    <FormValue name={name} form={form} disabled={disabled} value={selected ?? (allowsCustomValue ? text : "")} />
    {/* The popup holds the loading and empty rows beside the listbox, which owns only options and groups (Q14); the
        listbox is `display: contents`, so its rows stack in the popup as before. */}
    <ScrollArea ref={listRef} popover="manual" className="area-menu area-combobox__listbox" tabIndex={-1} viewportProps={{ tabIndex: undefined }}>
      {loading ? <ListLoadingRow>{loadingText}</ListLoadingRow> : null}
      {listRows.length === 0 && !loading ? <div className="area-menu__empty" role="presentation"><span className="area-menu__text">{emptyText}</span></div> : null}
      <div id={listId} role="listbox" className="area-combobox__options" aria-busy={loading || undefined}
        aria-label={typeof rest["aria-label"] === "string" ? rest["aria-label"] : undefined}
        aria-labelledby={typeof rest["aria-label"] === "string" ? undefined : rest["aria-labelledby"]}>
        {/* Group ids come from the index: a label with a space ("Recent files") made an id the group couldn't name (C2.3). */}
        {[...groups].map(([group, list], g) => group
          ? <div key={group} role="group" aria-labelledby={`${id}-group-${g}`} className="area-combobox__group">
              <div id={`${id}-group-${g}`} className="area-menu__label" role="presentation"><span className="area-menu__label-text">{group}</span></div>
              {list.map(renderRow)}
            </div>
          : list.map(renderRow))}
      </div>
    </ScrollArea>
  </div>;
}));
