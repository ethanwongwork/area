import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { useFormReset } from "./form-value.tsx";
import { useMergedRefs } from "./merge-refs.ts";
import { useLayoutEffect } from "./layout-effect.ts";
import type { CSSProperties, ChangeEvent, ClipboardEvent, DragEvent, HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode, SyntheticEvent, TextareaHTMLAttributes } from "react";
import { composerGroupVariants, composerVariants, cx, type VariantProps, MANIFESTS } from "../variants.ts";
import { Button, type ButtonProps } from "./Button.tsx";
import { Glyph } from "./Glyph.tsx";
import { composing } from "./composing.ts";
import { announce } from "./announce.ts";

/** Dropped and pasted files are said, since the drop zone's paint is the only other sign (Q20; React Aria's "Dropped N items"). */
const announceFiles = (count: number) => announce(`${count} ${count === 1 ? "file" : "files"} added`);

export interface ComposerProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "onSubmit" | "defaultValue"> {
  /** `inline` (default): the actions on the field's row. `stacked`: the field above a row of actions. */
  layout?: VariantProps<typeof MANIFESTS.composer>["layout"];
  /** Fills its column, where it stops at the composer's own width (`--area-composer-inline-size`, 480) without it. */
  fullWidth?: boolean;
  /** The draft text, controlled. */
  value?: string;
  /** The draft text at first, uncontrolled. */
  defaultValue?: string;
  /** Called with the draft text and the change event that produced it. */
  onValueChange?: (value: string, event: ChangeEvent<HTMLTextAreaElement>) => void;
  /** Called with the trimmed draft when the send button or Enter sends it; an uncontrolled field then clears. */
  onSubmit?: (value: string) => void;
  /** The field's placeholder. */
  placeholder?: string;
  /** The field's accessible name. */
  label?: string;
  /** Disables the field and every action. */
  disabled?: boolean;
  /**
   * A reply is streaming: the field stays editable and focused so the next prompt can be drafted, Enter doesn't send,
   * and send turns into Stop.
   */
  loading?: boolean;
  /** @deprecated Use `loading`. */
  busy?: boolean;
  /** Called by the Stop button while `loading`. */
  onStop?: () => void;
  /**
   * While `loading`, Enter queues the draft instead of doing nothing: it is handed here and the field clears, and the
   * button stays Stop.
   */
  onQueue?: (value: string) => void;
  /** Names the Stop button. */
  stopLabel?: string;
  /** The most characters the draft can hold. */
  maxLength?: number;
  /** Buttons at the start: before the field in the inline layout, at the start of the actions row when stacked. */
  leadingActions?: ReactNode;
  /** Buttons at the end, before the send button. */
  trailingActions?: ReactNode;
  /** A mode or model control: before the trailing actions inline, after the leading ones when stacked. */
  mode?: ReactNode;
  /** The send button's accessible name. */
  submitLabel?: string;
  /** A round send button; the composer's corner follows it to a pill. */
  submitPill?: boolean;
  /** Enter submits; Shift+Enter inserts a newline. Meta/Ctrl+Enter always submits. */
  submitOnEnter?: boolean;
  /**
   * What the message is about, inside the shell above the field: context chips (Chip `input`) and Attachments. They
   * wrap, the composer's gap apart.
   */
  context?: ReactNode;
  /** A ComposerMenu (the @ and / suggestions), drawn above the composer at its width. */
  menu?: ReactNode;
  /**
   * A row above the shell, outside it: where the message runs. With `footer`, the root becomes a group holding the
   * rows around the shell; `className` and the rest land on the group.
   */
  header?: ReactNode;
  /** A row under the shell, outside it: tools, a ComposerNote, the model. */
  footer?: ReactNode;
  /**
   * Files dropped on the composer or pasted into it. While files are dragged over, the shell takes File upload's
   * drop paint. Pair it with a ComposerAttach for picking.
   */
  onFiles?: (files: File[], event: DragEvent<HTMLDivElement> | ClipboardEvent<HTMLTextAreaElement>) => void;
  /**
   * Room for a long prompt: once the draft passes the field's eight lines (or while expanded), an Expand control at the
   * field's top end opens it to the container's height, and Collapse closes it. The container gives the room.
   */
  expandable?: boolean;
  /** Whether the field is open to its container (controlled); pair with `onExpandedChange`. */
  expanded?: boolean;
  /** Whether the field starts open to its container, uncontrolled. */
  defaultExpanded?: boolean;
  /** Called when Expand, Collapse or Escape opens or closes the field. */
  onExpandedChange?: (expanded: boolean, event?: SyntheticEvent) => void;
  /** Name the control: "Expand" and "Collapse". */
  expandLabel?: string;
  /** The Collapse control's name. */
  collapseLabel?: string;
  /** More attributes for the textarea (`name`, `autoFocus`, `aria-describedby`). */
  inputProps?: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue" | "onChange" | "onKeyDown" | "rows" | "disabled" | "placeholder" | "maxLength">;
  /** Called on every key in the field before the composer's own handling; `preventDefault()` skips it. */
  onInputKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
}

/** Message entry with native multiline editing and separate action and mode slots. */
export const Composer = /* @__PURE__ */ forwardRef<HTMLTextAreaElement, ComposerProps>(function Composer(
  { layout = "inline", fullWidth, value, defaultValue = "", onValueChange, onSubmit,
    placeholder = "Write a message…", label = "Message", disabled, loading: loadingProp, busy, onStop, onQueue, stopLabel = "Stop", maxLength,
    leadingActions, trailingActions, mode, submitLabel = "Send message", submitPill, submitOnEnter = true, context, menu, inputProps, onInputKeyDown,
    header, footer, onFiles, expandable, expanded: expandedProp, defaultExpanded = false, onExpandedChange, expandLabel = "Expand", collapseLabel = "Collapse",
    className, ...attributes }, ref,
) {
  // The one width hook the shell, the group and Prompt suggestions read; a width set in `style` still wins.
  const rest = fullWidth ? { ...attributes, style: { "--area-composer-inline-size": "100%", ...attributes.style } as CSSProperties } : attributes;
  const loading = loadingProp ?? busy;
  const [ownExpanded, setOwnExpanded] = useState(defaultExpanded);
  const expanded = Boolean(expandable) && (expandedProp ?? ownExpanded);
  const setExpanded = (next: boolean, event?: SyntheticEvent) => { if (expandedProp === undefined) setOwnExpanded(next); onExpandedChange?.(next, event); };
  // Whether the draft has passed the field's cap: the Expand control shows from then on (and while expanded).
  const [overflowing, setOverflowing] = useState(false);
  // Files over the shell: counted, since dragenter and dragleave fire for every child crossed.
  const [dragging, setDragging] = useState(0);
  const hasFiles = (event: DragEvent) => Array.from(event.dataTransfer?.types ?? []).includes("Files");
  const drop = onFiles && !disabled ? {
    onDragEnter: (event: DragEvent<HTMLDivElement>) => { if (hasFiles(event)) { event.preventDefault(); setDragging(count => count + 1); } },
    onDragOver: (event: DragEvent<HTMLDivElement>) => { if (hasFiles(event)) { event.preventDefault(); event.dataTransfer.dropEffect = "copy"; } },
    onDragLeave: (event: DragEvent<HTMLDivElement>) => { if (hasFiles(event)) setDragging(count => Math.max(0, count - 1)); },
    onDrop: (event: DragEvent<HTMLDivElement>) => {
      if (!hasFiles(event)) return;
      event.preventDefault(); setDragging(0);
      const files = Array.from(event.dataTransfer.files);
      if (files.length) { onFiles(files, event); announceFiles(files.length); }
    },
  } : {};
  // Pasted files go to onFiles; pasted text stays the textarea's.
  const paste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    inputProps?.onPaste?.(event);
    if (event.defaultPrevented || !onFiles || disabled) return;
    const files = Array.from(event.clipboardData?.files ?? []);
    if (!files.length) return;
    event.preventDefault();
    onFiles(files, event);
    announceFiles(files.length);
  };
  const [ownValue, setOwnValue] = useState(defaultValue);
  const text = value === undefined ? ownValue : value;
  const id = useId();
  // A consumer's inputProps.id wins over the generated one (audit G-15).
  const inputId = inputProps?.id ?? id;
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  // Fit the height to the text. Where the browser sizes fields natively (field-sizing:
  // content, composer.css) it also refits on font and density changes, so no script runs.
  // Elsewhere, measure; wrapping depends on width too, so refit when the width changes (a
  // narrow first layout, a resized panel); height-only changes are ignored.
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    if (expandable) setOverflowing(input.scrollHeight > input.clientHeight + 1);
    if (expanded || (typeof CSS !== "undefined" && CSS.supports?.("field-sizing: content"))) {
      input.style.blockSize = "";
      return;
    }
    const fit = () => {
      input.style.blockSize = "auto";
      input.style.blockSize = `${input.scrollHeight}px`;
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    let width = input.clientWidth;
    const observer = new ResizeObserver(() => {
      if (input.clientWidth === width) return;
      width = input.clientWidth;
      fit();
    });
    observer.observe(input);
    return () => observer.disconnect();
  }, [text, layout, expanded, expandable]);
  const change = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (value === undefined) setOwnValue(event.target.value);
    onValueChange?.(event.target.value, event);
  };
  // Leading blank lines and trailing whitespace go; a pasted block keeps its indentation (audit G-15).
  const submit = () => {
    if (disabled || !text.trim()) return;
    if (loading && !onQueue) return;
    (loading ? onQueue : onSubmit)?.(text.replace(/^\s*\n/, "").trimEnd());
    if (value === undefined) setOwnValue("");
  };
  // A form reset clears an uncontrolled composer, as the native textarea would (audit G-15).
  useFormReset(inputRef, () => { if (value === undefined) setOwnValue(defaultValue); });
  const keyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onInputKeyDown?.(event);
    if (event.defaultPrevented) return;
    // Escape closes an expanded field (the draft stays); an Escape that dismisses an input method's candidates doesn't (Q2).
    if (event.key === "Escape" && expanded && !composing(event)) { event.preventDefault(); setExpanded(false, event); return; }
    // Safari can deliver the Enter that commits an IME candidate after compositionend, with
    // isComposing false but keyCode 229 (audit G-15).
    if (event.key !== "Enter" || composing(event) || event.shiftKey) return;
    if (!submitOnEnter && !event.metaKey && !event.ctrlKey) return;
    event.preventDefault();
    submit();
  };
  // While loading the send slot is Stop: same Button, so the slot doesn't move or change paint.
  const sendButton = loading && !disabled
    ? <Button className="area-composer__submit" variant="solid" tone="neutral" size="md" iconOnly pill={submitPill}
      aria-label={stopLabel} disabled={!onStop} onClick={onStop} icon={<Glyph name="stop" />} />
    : <Button className="area-composer__submit" variant="solid" tone="neutral" size="md" iconOnly pill={submitPill}
      aria-label={submitLabel} disabled={disabled || loading || !text.trim()} onClick={submit} icon={<Glyph name="arrow-up" />} />;
  const grouped = Boolean(header || footer);
  // A press on the shell's empty room (its padding, the actions row between the buttons) goes to the field, as a press on
  // a text box's padding does (CD-10).
  const press = (event: MouseEvent<HTMLDivElement>) => {
    if (!grouped) rest.onMouseDown?.(event);
    if (event.defaultPrevented || disabled || event.button !== 0) return;
    if (!(event.target as Element).matches(".area-composer, .area-composer__entry, .area-composer__context, .area-composer__footer, .area-composer__actions")) return;
    event.preventDefault();
    inputRef.current?.focus();
  };
  const shell = <div {...(grouped ? {} : rest)} {...drop} onMouseDown={press} className={composerVariants({ layout }, grouped ? undefined : className)}
    data-disabled={disabled ? "" : undefined} data-dragging={dragging ? "" : (rest as Record<string, unknown>)["data-dragging"] as string | undefined}
    data-expanded={expanded ? "" : undefined} aria-busy={loading || undefined}>
    {menu}
    {context ? <div className="area-composer__context">{context}</div> : null}
    <div className="area-composer__entry">
      {/* A fieldset disables every nested action natively when the composer is disabled (audit G-14). */}
      {layout === "inline" && leadingActions && <fieldset disabled={disabled} className="area-composer__actions area-composer__actions--leading">{leadingActions}</fieldset>}
      <label htmlFor={inputId} className="area-sr-only">{label}</label>
      {expandable && (overflowing || expanded) ? <Button className="area-composer__expand" variant="ghost" tone="neutral" size="sm" iconOnly
        aria-label={expanded ? collapseLabel : expandLabel} aria-controls={inputId} disabled={disabled}
        icon={<Glyph name={expanded ? "minimize" : "maximize"} />} onClick={event => { setExpanded(!expanded, event); inputRef.current?.focus(); }} /> : null}
      <textarea {...inputProps} id={inputId} ref={mergedRef} className={cx("area-composer__input", inputProps?.className)} rows={layout === "inline" ? 1 : 2} value={text}
        onChange={change} onKeyDown={keyDown} onPaste={paste} placeholder={placeholder} disabled={disabled} maxLength={maxLength} />
      {layout === "inline" && <fieldset disabled={disabled} className="area-composer__actions area-composer__actions--trailing">
        {mode}<span className="area-composer__extras">{trailingActions}</span>
        {sendButton}
      </fieldset>}
    </div>
    {layout === "stacked" && <div className="area-composer__footer">
      <fieldset disabled={disabled} className="area-composer__actions area-composer__actions--leading">{leadingActions}{mode}</fieldset>
      <fieldset disabled={disabled} className="area-composer__actions area-composer__actions--trailing">{trailingActions}
        {sendButton}
      </fieldset>
    </div>}
  </div>;
  if (!grouped) return shell;
  const group = composerGroupVariants;
  return <div {...rest} className={group({}, className)}>
    {header ? <div className={group.element("header")}>{header}</div> : null}
    {shell}
    {footer ? <div className={group.element("footer")}>{footer}</div> : null}
  </div>;
});

export interface ComposerMicProps extends Omit<ButtonProps, "icon" | "iconOnly" | "variant" | "tone" | "children"> {
  /** Names the button: "Dictate". Its name stays the same while on; `aria-pressed` says it is on. */
  label?: string;
}

/**
 * Dictation in the composer: a ghost icon-only toggle Button, the mic at rest and the waveform while on (it is a toggle,
 * so `selected` / `onSelectedChange`). The app does the listening and writes into the composer's value.
 */
export const ComposerMic = /* @__PURE__ */ forwardRef<HTMLButtonElement, ComposerMicProps>(function ComposerMic(
  { label = "Dictate", selected, defaultSelected, onSelectedChange, size = "md", className, ...rest }, ref,
) {
  const [own, setOwn] = useState(Boolean(defaultSelected));
  const on = selected ?? own;
  return <Button {...rest} ref={ref} className={cx("area-composer__mic", className)} variant="ghost" tone="neutral" size={size} iconOnly
    selected={on} onSelectedChange={(next, event) => { if (selected === undefined) setOwn(next); onSelectedChange?.(next, event); }}
    aria-label={label} icon={<Glyph name={on ? "waveform" : "mic"} />} />;
});

export interface ComposerAttachProps extends Omit<ButtonProps, "icon" | "iconOnly" | "variant" | "tone" | "children" | "onClick"> {
  /** The chosen files. */
  onFiles?: (files: File[]) => void;
  /** The file types offered (the input's `accept`). */
  accept?: string;
  /** More than one file at a time; on by default. */
  multiple?: boolean;
  /** Names the button: "Add files". */
  label?: string;
}

/** The composer's +: a ghost icon-only Button that opens the file picker and hands the chosen files to `onFiles`. */
export const ComposerAttach = /* @__PURE__ */ forwardRef<HTMLButtonElement, ComposerAttachProps>(function ComposerAttach(
  { onFiles, accept, multiple = true, label = "Add files", size = "md", className, disabled, ...rest }, ref,
) {
  const input = useRef<HTMLInputElement | null>(null);
  return <>
    <Button {...rest} ref={ref} className={cx("area-composer__attach", className)} variant="ghost" tone="neutral" size={size} iconOnly
      disabled={disabled} aria-label={label} icon={<Glyph name="add" />} onClick={() => input.current?.click()} />
    <input ref={input} className="area-composer__file" type="file" accept={accept} multiple={multiple} hidden tabIndex={-1} aria-hidden="true"
      onChange={event => { const files = Array.from(event.target.files ?? []); if (files.length) onFiles?.(files); event.target.value = ""; }} />
  </>;
});

/** ComposerNote's props: its element's own attributes. */
export type ComposerNoteProps = HTMLAttributes<HTMLParagraphElement>;
/** A quiet line under the composer, in its footer ("Answers can contain mistakes."). */
export const ComposerNote = /* @__PURE__ */ forwardRef<HTMLParagraphElement, ComposerNoteProps>(function ComposerNote(
  { className, ...rest }, ref,
) {
  return <p {...rest} ref={ref} className={cx(composerGroupVariants.element("note"), className)} />;
});
