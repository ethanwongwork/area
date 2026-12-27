import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import { useControllableValue } from "./controllable-value.ts";
import { compose } from "./compose.ts";
import { focusAfterRemoval } from "./focus-after.ts";
import { fieldControl, useFieldControl } from "./field-context.ts";
import { useMergedRefs } from "./merge-refs.ts";
import { stepEnabled } from "./list-keys.ts";
import { useLayoutEffect } from "./layout-effect.ts";
import type { InputHTMLAttributes, KeyboardEvent, ReactNode, SyntheticEvent } from "react";
import { tagPickerVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { Tag, type TagColor, type TagTone } from "./Tag.tsx";
import { Glyph } from "./Glyph.tsx";
import { scrollOptionIntoList, useAnchoredPosition, useCloseWhenOff, useOpenState, type OpenChangeEvent } from "./overlay.ts";
import { resolveValidation, validationAttributes, type ValidationStatus } from "./validation.ts";
import { ScrollArea } from "./ScrollArea.tsx";
import { announce } from "./announce.ts";
import { MENU_OFFSET, OVERLAY_PADDING } from "./Overlays.tsx";
import { composing } from "./composing.ts";
import { ListLoadingRow } from "./list-status.tsx";
import { FormValue, RequiredValue, useFormReset } from "./form-value.tsx";
import { NO_ITEMS } from "./shared.ts";

export interface TagOption {
  value: string;
  label: string;
  /** The tag's colour, Tag's label colours (neutral, gray, brown, orange, yellow, green, blue, purple, pink, red). */
  color?: TagColor;
  /** @deprecated Use `color` (2026-11-07). */
  tone?: TagTone;
  disabled?: boolean;
}

type Manifest = VariantProps<typeof MANIFESTS.tagPicker>;

export interface TagPickerProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "size" | "role"> {
  /** The tags to choose from. */
  items?: TagOption[];
  /** The chosen values, in the order they were added (controlled). */
  value?: string[];
  /** The tags chosen at first, uncontrolled; none by default. */
  defaultValue?: string[];
  /** Called with the chosen tags' values and the event that changed them. */
  onValueChange?: (value: string[], event?: SyntheticEvent) => void;
  /** Offer a "Create" row for text that matches no tag; add the tag to `items` to choose it. */
  onCreate?: (text: string) => void;
  /** The list's heading; `null` hides it. */
  hint?: ReactNode;
  /** Shown when nothing matches (and nothing can be created). */
  emptyText?: ReactNode;
  /** The field's treatment, as Input's; outline by default. */
  variant?: Manifest["variant"];
  /** The field's height, as Input's; md by default. */
  size?: Manifest["size"];
  /** Stretch to the width of the container. */
  fullWidth?: boolean;
  /** Marks the choice as wrong: the danger edge and `aria-invalid`. */
  invalid?: boolean;
  /** Semantic validation paint, as Input's: `error` (also `invalid`), `success` or `warning`. A Field passes its own. */
  validationStatus?: ValidationStatus;
  /** Internal Field-to-control validation bridge; plain HTML uses the matching data attribute. */
  "data-validation-status"?: ValidationStatus;
  /** Submits each chosen value under this name. */
  name?: string;
  /** The list is open (controlled); `defaultOpen` opens it at first; `onOpenChange` hears it open and close. */
  open?: boolean;
  /** Whether the list starts open, uncontrolled; closed by default. */
  defaultOpen?: boolean;
  /** Called when the list opens or closes. `event` is what did it, absent where nothing was pressed. */
  onOpenChange?: (open: boolean, event?: OpenChangeEvent) => void;
  /** A form cannot submit with no tag chosen: the field takes focus, shows the error and the browser's message is said. */
  required?: boolean;
  /**
   * The tags are on their way (a search sent to a server): the list shows a loading row (a Spinner and `loadingText`)
   * above the tags it has, after a short wait, says it politely, and is `aria-busy`. The empty words wait until it ends.
   * The same prop as Combobox's and Custom select's.
   */
  loading?: boolean;
  /**
   * The fixed words, to translate them: the Create row (before the new tag), a tag's remove button, and what is said when
   * a tag is added or removed, each from the tag's label. The list's heading is `hint`.
   */
  labels?: { create?: string; remove?: (tag: string) => string; added?: (tag: string) => string; removed?: (tag: string) => string };
  /** The loading row's words. Defaults to "Loading", as Menu's. */
  loadingText?: string;
}

const contains = (option: TagOption, text: string) => option.label.toLocaleLowerCase().includes(text.trim().toLocaleLowerCase());
type Row = { kind: "option"; option: TagOption } | { kind: "create"; text: string };

/**
 * Picks several values, shown as colored tags in the field.
 * Typing filters the list; ↑/↓ move, Enter adds or removes the highlighted tag and keeps the list
 * open, Backspace in an empty field removes the last tag, Escape closes. With `onCreate`, text
 * that matches nothing offers to create a tag.
 */
export const TagPicker = /* @__PURE__ */ fieldControl(/* @__PURE__ */ forwardRef<HTMLInputElement, TagPickerProps>(function TagPicker(
  props, ref,
) {
  // A Field around it passes its id, description and state by context (field-context.ts).
  const { items, value, defaultValue, onValueChange, onCreate, hint, emptyText = "No tags", variant, size, fullWidth, invalid, validationStatus, name,
    open: openProp, defaultOpen, onOpenChange, disabled, readOnly, placeholder, className, style, onKeyDown, onBlur, form, required,
    loading = false, loadingText = "Loading", labels, "aria-invalid": ariaInvalid, "aria-describedby": describedBy, "data-validation-status": fieldStatus, ...rest } = useFieldControl(TagPicker, props);
  const options = items ?? NO_ITEMS;
  const id = useId();
  const listId = `${id}-listbox`;
  const [chosen, commit, put] = useControllableValue(value, defaultValue ?? (NO_ITEMS as string[]), onValueChange);
  const [text, setText] = useState("");
  const [shownOpen, setOpenState] = useOpenState(openProp, defaultOpen, onOpenChange);
  const open = shownOpen && !readOnly && !disabled;
  useCloseWhenOff(Boolean(disabled || readOnly), shownOpen, setOpenState);
  // Read through a ref, so a form reset's listener (set up once) sees the list as it is now.
  const openNow = useRef(open);
  openNow.current = open;
  const setOpen = (next: boolean, event?: OpenChangeEvent) => { if (next !== openNow.current) setOpenState(next, event); };
  // A submit that found no tag marks the field invalid until one is chosen (form contract, plan C3).
  const [missing, setMissing] = useState(false);
  if (missing && chosen.length) setMissing(false);
  const { status } = resolveValidation({ validationStatus, invalid: invalid || missing, ariaInvalid, fieldStatus });
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  const listRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const initial = useRef(defaultValue ?? NO_ITEMS);
  const byValue = (target: string) => options.find(option => option.value === target);

  const rows = useMemo<Row[]>(() => {
    const list: Row[] = options.filter(option => !text.trim() || contains(option, text)).map(option => ({ kind: "option", option }));
    const exact = options.some(option => option.label.toLocaleLowerCase() === text.trim().toLocaleLowerCase());
    if (onCreate && text.trim() && !exact) list.push({ kind: "create", text: text.trim() });
    return list;
  }, [options, text, onCreate]);
  const enabled = (index: number) => !!rows[index] && !(rows[index]!.kind === "option" && (rows[index] as { option: TagOption }).option.disabled);
  const step = (from: number, delta: 1 | -1) => stepEnabled(from, delta, rows.length, enabled);

  const say = (tag: string, added: boolean) => announce(added ? labels?.added?.(tag) ?? `${tag} added` : labels?.removed?.(tag) ?? `${tag} removed`);
  const toggle = (option: TagOption, event?: SyntheticEvent) => {
    if (option.disabled) return;
    const has = chosen.includes(option.value);
    commit(has ? chosen.filter(item => item !== option.value) : [...chosen, option.value], event);
    say(option.label, !has);
  };
  const remove = (target: string, event?: SyntheticEvent) => {
    commit(chosen.filter(item => item !== target), event);
    say(byValue(target)?.label ?? target, false);
  };

  // A created tag is chosen once the host adds it to `items`.
  const pendingCreate = useRef<string | null>(null);
  useEffect(() => {
    const label = pendingCreate.current;
    if (label === null) return;
    const created = options.find(option => option.label === label);
    if (created) { pendingCreate.current = null; if (!chosen.includes(created.value)) toggle(created); }
  }, [options]); // eslint-disable-line react-hooks/exhaustive-deps -- runs when the host adds the tag; chosen and toggle are read as they are now

  const activate = (row: Row | undefined, event?: SyntheticEvent) => {
    if (!row) return;
    if (row.kind === "create") { pendingCreate.current = row.text; onCreate?.(row.text); setText(""); setActive(0); return; }
    toggle(row.option, event);
    // Picking from a search clears it, so the next tag starts fresh (Notion).
    if (text) { setText(""); setActive(options.findIndex(option => option.value === row.option.value)); }
  };

  // A form reset returns an uncontrolled picker to its first tags.
  useFormReset(inputRef, () => {
    put(initial.current);
    setText(""); setOpen(false); setActive(-1); setMissing(false);
  });

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || typeof list.showPopover !== "function") return;
    const shown = list.matches(":popover-open");
    if (open && !shown) list.showPopover();
    if (!open && shown) list.hidePopover();
  }, [open]);
  // Combobox's placement: 4 below the field, flips and shifts; it moves as tags wrap the field.
  useAnchoredPosition(rootRef, listRef, open, { side: "bottom", align: "start", offset: MENU_OFFSET, padding: OVERLAY_PADDING, onAnchorLeave: () => close() });
  useEffect(() => {
    if (!open || active < 0) return;
    scrollOptionIntoList(listRef.current, listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`));
  }, [open, active]);

  const openList = (event: OpenChangeEvent) => {
    if (disabled || readOnly || open) return;
    setOpen(true, event);
    setActive(rows.findIndex((_, index) => enabled(index)));
  };
  const close = (event?: OpenChangeEvent) => { setOpen(false, event); setActive(-1); setText(""); };

  // Tags are one stop with the field (plan C2.3, ref-behaviour 2.21): their remove buttons leave the Tab order and are
  // reached with ← from the start of the field; ← and → move between them, → past the last returns to the field,
  // Backspace or Delete removes the focused tag and focus goes to its neighbour (else the field).
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const tagButtons = () => Array.from(fieldRef.current?.querySelectorAll<HTMLButtonElement>(".area-tag__dismiss") ?? []);
  useLayoutEffect(() => { for (const button of tagButtons()) button.tabIndex = -1; });
  const handleTagKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const buttons = tagButtons();
    const at = buttons.indexOf(event.target as HTMLButtonElement);
    if (at < 0) return;
    // The tags read from the field's start: in a right-to-left field ← and → swap, as Tabs' and Toolbar's (Q13).
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const back = rtl ? "ArrowRight" : "ArrowLeft", forward = rtl ? "ArrowLeft" : "ArrowRight";
    if (event.key === back) { event.preventDefault(); buttons[Math.max(0, at - 1)]?.focus(); }
    else if (event.key === forward) { event.preventDefault(); (buttons[at + 1] ?? inputRef.current)?.focus(); }
    else if ((event.key === "Backspace" || event.key === "Delete") && !readOnly) {
      event.preventDefault();
      const item = chosen[at];
      if (item === undefined) return;
      const back = event.key === "Backspace";
      focusAfterRemoval(buttons[at]!, { row: buttons[at]!.closest(".area-tag"), toward: back ? "previous" : "next", both: back,
        pick: tag => tag.querySelector<HTMLElement>(".area-tag__dismiss"), fallback: () => inputRef.current });
      remove(item, event);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || composing(event)) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) openList(event); else setActive(current => step(current, 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!open) openList(event); else setActive(current => step(current, -1));
        break;
      case "Enter":
        if (open && active >= 0) { event.preventDefault(); activate(rows[active], event); }
        break;
      case "Escape":
        if (open) { event.preventDefault(); close(event); }
        break;
      case "Backspace":
        if (!text && chosen.length && !readOnly) { event.preventDefault(); remove(chosen[chosen.length - 1]!, event); }
        break;
      case "ArrowLeft":
      case "ArrowRight": {
        const input = event.currentTarget;
        // Toward the field's start: ← in a left-to-right field, → in a right-to-left one (Q13).
        if (event.key !== (getComputedStyle(input).direction === "rtl" ? "ArrowRight" : "ArrowLeft")) break;
        if (input.selectionStart === 0 && input.selectionEnd === 0 && chosen.length && !readOnly && !disabled) {
          const last = tagButtons().at(-1);
          if (last) { event.preventDefault(); last.focus(); }
        }
        break;
      }
    }
  };

  const activeId = open && active >= 0 ? `${id}-option-${active}` : undefined;
  // While the list fades out it keeps the rows it last showed: closing clears the search, which
  // would otherwise list every option during the exit (docs/MOTION.md).
  const shownRows = useRef(rows);
  if (open) shownRows.current = rows;
  const listRows = open ? rows : shownRows.current;
  const label = rest["aria-label"];
  const tagSize = size === "lg" ? "lg" : "md";  // Tag 20, or 24 in the large field
  // Notion heads the list with what it does ("Select an option or create one"); `hint={null}` drops it.
  const hintText = hint === undefined ? (onCreate ? "Select a tag or create one" : "Select tags") : hint;
  // The hint sits beside the listbox, which owns only options (Q14), and describes the field instead.
  const hintId = `${id}-hint`;
  const description = [describedBy, hintText !== null ? hintId : undefined].filter(Boolean).join(" ") || undefined;

  return <div ref={rootRef} className={tagPickerVariants({ variant, size, fullWidth }, className)} style={style} data-open={open ? "" : undefined}>
    <div ref={fieldRef} onKeyDown={handleTagKeys} className="area-tag-picker__field" data-disabled={disabled ? "" : undefined} aria-invalid={status === "error" || undefined}
      {...validationAttributes(status)} data-read-only={readOnly ? "" : undefined}
      onPointerDown={event => { if (event.target === event.currentTarget) { event.preventDefault(); inputRef.current?.focus(); openList(event); } }}>
      {chosen.map(item => {
        const option = byValue(item);
        const tagLabel = option?.label ?? item;
        return <Tag key={item} size={tagSize} color={option?.color} tone={option?.tone} disabled={disabled}
          {...(disabled || readOnly ? {} : { onDismiss: (event: SyntheticEvent) => { remove(item, event); inputRef.current?.focus(); }, dismissLabel: labels?.remove?.(tagLabel) ?? `Remove ${tagLabel}` })}>
          {tagLabel}
        </Tag>;
      })}
      <input ref={mergedRef}
        {...rest} form={form} className="area-tag-picker__input" disabled={disabled} readOnly={readOnly}
        placeholder={chosen.length ? undefined : placeholder}
        role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={listId} aria-activedescendant={activeId}
        aria-invalid={status === "error" || undefined} aria-required={required || undefined} aria-describedby={description} autoComplete="off" value={text}
        onChange={event => { setText(event.target.value); if (!open) setOpen(true, event); setActive(0); }}
        onClick={compose(rest.onClick, openList)}
        onKeyDown={handleKeyDown}
        onBlur={event => { onBlur?.(event); close(event); }} />
    </div>
    <FormValue name={name} form={form} disabled={disabled} value={chosen} />
    {/* The text field can't hold the tags, so a hidden required value does (plan C3). */}
    <RequiredValue required={required} value={chosen.join(" ")} form={form} disabled={disabled || readOnly} control={() => inputRef.current}
      onInvalid={() => setMissing(true)} />
    {/* The popup holds the hint, loading and empty rows beside the listbox, which owns only options (Q14); the listbox is
        `display: contents`, so its rows stack in the popup as before. */}
    <ScrollArea ref={listRef} popover="manual" className="area-menu area-tag-picker__listbox" tabIndex={-1} viewportProps={{ tabIndex: undefined }}>
      {hintText !== null ? <div id={hintId} className="area-menu__label area-tag-picker__hint" role="presentation"><span className="area-menu__label-text">{hintText}</span></div> : null}
      {loading ? <ListLoadingRow>{loadingText}</ListLoadingRow> : null}
      {listRows.length === 0 && !loading ? <div className="area-menu__empty" role="presentation"><span className="area-menu__text">{emptyText}</span></div> : null}
      <div id={listId} role="listbox" aria-multiselectable="true" className="area-tag-picker__options" aria-busy={loading || undefined}
        aria-label={typeof label === "string" ? label : undefined} aria-labelledby={typeof label === "string" ? undefined : rest["aria-labelledby"]}>
      {listRows.map((row, index) => {
        const highlighted = index === active;
        if (row.kind === "create") {
          return <div key="__create" id={`${id}-option-${index}`} data-index={index} role="option" aria-selected={false}
            className="area-menu__item area-tag-picker__option area-tag-picker__create" data-highlighted={highlighted ? "" : undefined}
            onPointerDown={event => event.preventDefault()} onPointerMove={() => setActive(index)} onClick={event => activate(row, event)}>
            <span className="area-menu__text">{labels?.create ?? "Create"}</span>
            <Tag size={tagSize}>{row.text}</Tag>
          </div>;
        }
        const { option } = row;
        const isChosen = chosen.includes(option.value);
        return <div key={option.value} id={`${id}-option-${index}`} data-index={index} role="option" aria-selected={isChosen}
          aria-disabled={option.disabled || undefined} data-disabled={option.disabled ? "" : undefined}
          className="area-menu__item area-tag-picker__option" data-highlighted={highlighted ? "" : undefined}
          onPointerDown={event => event.preventDefault()} onPointerMove={() => { if (!option.disabled) setActive(index); }}
          onClick={event => activate(row, event)}>
          <Tag size={tagSize} color={option.color} tone={option.tone}>{option.label}</Tag>
          <span className="area-menu__check" aria-hidden="true"><Glyph name="check" /></span>
        </div>;
      })}
      </div>
    </ScrollArea>
  </div>;
}));
