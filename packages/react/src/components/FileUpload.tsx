// FileUpload: a drop zone that takes files by click or drag and drop; FileUploadList and FileUploadItem show
// each file's upload. Spec: docs/specs/file-upload.md.
import { cutTitle } from "./cut-title.ts";
import { forwardRef, useId, useRef, useState } from "react";
import type { DragEvent, HTMLAttributes, LiHTMLAttributes, ReactNode } from "react";
import { fileUploadItemVariants, fileUploadListVariants, fileUploadVariants, linkVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { composeProps } from "./compose.ts";
import { focusAfterRemoval } from "./focus-after.ts";
import { Button } from "./Button.tsx";
import { Glyph } from "./Glyph.tsx";
import { Progress } from "./Progress.tsx";
import { useAnnouncement } from "./announce.ts";
import { fieldControl, mergeIds, useFieldControl } from "./field-context.ts";
import { RequiredValue, useFormReset } from "./form-value.tsx";
import { resolveValidation } from "./validation.ts";

export interface FileRejection { file: File; reason: "type" | "size" | "count" }

export interface FileUploadProps extends Omit<HTMLAttributes<HTMLDivElement>, "onDrop"> {
  /** Called with the files that pass `accept`, `maxSize` and `multiple`. */
  onFiles?: (files: File[]) => void;
  /** Called with the files that did not, and why. */
  onReject?: (rejections: FileRejection[]) => void;
  /** As the file input's `accept`: extensions (".pdf") and MIME types ("image/*"). */
  accept?: string;
  /** Takes several files at once; otherwise one. */
  multiple?: boolean;
  /** The largest file accepted, in bytes. */
  maxSize?: number;
  /** The line under the prompt, such as the types and size allowed. */
  hint?: ReactNode;
  /** The area takes no files, by drop or by the picker. */
  disabled?: boolean;
  /** Paints the area as an error and sets `aria-invalid` on its button. */
  invalid?: boolean;
  /**
   * The input's name, so a form submits the files last accepted, chosen or dropped. A choice with none accepted submits
   * none: a rejected file is never sent.
   */
  name?: string;
  /** A form can't be submitted until a file has been accepted; off by default. A required Field sets it. */
  required?: boolean;
  /** The prompt's words, to translate them: `action` ("Click to upload") and `drag` ("or drag and drop"). */
  labels?: { action?: string; drag?: string };
}

/** Whether a file matches an `accept` list, as the browser's picker filters it. */
export function fileMatchesAccept(file: File, accept?: string) {
  if (!accept) return true;
  const type = file.type.toLowerCase(), fileName = file.name.toLowerCase();
  return accept.split(",").map(part => part.trim().toLowerCase()).filter(Boolean).some(rule =>
    rule.startsWith(".") ? fileName.endsWith(rule) : rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule);
}

export const FileUpload = /* @__PURE__ */ fieldControl(/* @__PURE__ */ forwardRef<HTMLDivElement, FileUploadProps>(function FileUpload(props, ref) {
  const merged = useFieldControl(FileUpload, props) as FileUploadProps & { "data-validation-status"?: string };
  // In a Field, what the field gives goes to the button, the control its label points at (SF-46).
  const inField = merged !== props;
  const { onFiles, onReject, accept, multiple, maxSize, hint, disabled, invalid, name, required, labels, className, onClick,
    "aria-invalid": ariaInvalid, "aria-errormessage": errorMessage, "data-validation-status": fieldStatus, ...own } = merged;
  const { id, "aria-labelledby": labelledBy, "aria-describedby": describedBy, ...others } = own;
  const rest = inField ? others : own;
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const hintId = useId();
  const [accepted, setAccepted] = useState("");
  const [missing, setMissing] = useState(false);
  const bad = resolveValidation({ invalid, ariaInvalid, fieldStatus }).invalid || missing;
  useFormReset(input, () => { setAccepted(""); setMissing(false); });
  const [dragging, setDragging] = useState(false);
  // dragenter and dragleave fire for every child the pointer crosses; count them to know when files leave.
  const depth = useRef(0);

  const take = (list: FileList | null) => {
    if (!list?.length) return;
    const taken: File[] = [], rejected: FileRejection[] = [];
    for (const file of Array.from(list)) {
      if (!fileMatchesAccept(file, accept)) rejected.push({ file, reason: "type" });
      else if (maxSize != null && file.size > maxSize) rejected.push({ file, reason: "size" });
      else if (!multiple && taken.length) rejected.push({ file, reason: "count" });
      else taken.push(file);
    }
    // What the form submits is what was accepted: the picker put its own choice in the input, a drop put nothing.
    if (name && input.current) {
      const files = new DataTransfer();
      for (const file of taken) files.items.add(file);
      input.current.files = files.files;
    }
    setAccepted(taken.map(file => file.name).join(" ")); setMissing(false);
    if (taken.length) onFiles?.(taken);
    if (rejected.length) onReject?.(rejected);
  };
  const browse = () => {
    const control = input.current;
    if (disabled || !control) return;
    // Emptied first, so choosing the same file again is still a change; closing the picker puts the files back.
    const held = control.files;
    if (held?.length) {
      const kept = new DataTransfer();
      for (const file of Array.from(held)) kept.items.add(file);
      control.value = "";
      control.addEventListener("cancel", () => { if (!control.files?.length) control.files = kept.files; }, { once: true });
    }
    control.click();
  };
  const drag = (event: DragEvent<HTMLDivElement>) => {
    if (disabled || !event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    if (event.type === "dragenter") { depth.current += 1; setDragging(true); }
    if (event.type === "dragleave" && --depth.current <= 0) { depth.current = 0; setDragging(false); }
    if (event.type === "drop") { depth.current = 0; setDragging(false); take(event.dataTransfer.files); }
  };

  return (
    <div ref={ref} className={fileUploadVariants({}, className)}
      data-dragging={dragging ? "" : undefined} data-invalid={bad ? "" : undefined} data-disabled={disabled ? "" : undefined} {...rest}
      // The whole zone opens the picker; the button inside is its keyboard and assistive-tech handle.
      onClick={event => { onClick?.(event); if (!event.defaultPrevented && !(event.target as HTMLElement).closest("button, input")) browse(); }}
      {...composeProps(rest, { onDragEnter: drag, onDragOver: drag, onDragLeave: drag, onDrop: drag })}>
      <span className={fileUploadVariants.element("icon")} aria-hidden="true"><Glyph name="upload" size={20} /></span>
      <div className={fileUploadVariants.element("text")}>
        <p className={fileUploadVariants.element("prompt")}>
          <button ref={button} type="button" id={inField ? id : undefined} className={linkVariants({ ink: "action" }, fileUploadVariants.element("action"))} disabled={disabled}
            // The field's label, then the button's own words: "Attachments, Click to upload".
            aria-labelledby={inField && labelledBy ? mergeIds(labelledBy, id) : undefined}
            aria-describedby={mergeIds(hint ? hintId : undefined, inField ? describedBy : undefined)}
            aria-invalid={bad || undefined} aria-errormessage={errorMessage} onClick={browse}>{labels?.action ?? "Click to upload"}</button>
          {` ${labels?.drag ?? "or drag and drop"}`}
        </p>
        {hint ? <p id={hintId} className={fileUploadVariants.element("hint")}>{hint}</p> : null}
      </div>
      <RequiredValue required={required} value={accepted} disabled={disabled} control={() => button.current} onInvalid={() => setMissing(true)} />
      <input ref={input} type="file" className={fileUploadVariants.element("input")} tabIndex={-1} aria-hidden="true"
        accept={accept} multiple={multiple} name={name} disabled={disabled}
        onChange={event => { take(event.currentTarget.files); if (!name) event.currentTarget.value = ""; }} />
    </div>
  );
}));

/** FileUploadList's props: its element's own attributes. */
export type FileUploadListProps = HTMLAttributes<HTMLUListElement>;
export const FileUploadList = /* @__PURE__ */ forwardRef<HTMLUListElement, FileUploadListProps>(function FileUploadList({ className, ...rest }, ref) {
  return <ul ref={ref} className={fileUploadListVariants({}, className)} {...rest} />;
});

/** Bytes as people read them: 720 KB, 1.2 MB. */
export function formatFileSize(bytes: number) {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes, unit = 0;
  while (value >= 1000 && unit < units.length - 1) { value /= 1000; unit += 1; }
  return `${unit === 0 || value >= 10 ? Math.round(value) : Math.round(value * 10) / 10} ${units[unit]}`;
}

export interface FileUploadItemProps extends Omit<LiHTMLAttributes<HTMLLIElement>, "name"> {
  /** The file's name; it also names the row's controls. */
  name: ReactNode;
  /** In bytes. */
  size?: number;
  /** `uploading` (default), `complete` or `error`; a change is announced with the file's name. */
  status?: VariantProps<typeof MANIFESTS.fileUploadItem>["status"];
  /** 0 to 100 while uploading. Omit for an upload of unknown length. */
  progress?: number;
  /**
   * What went wrong, shown in place of the status.
   * @default "Upload failed"
   */
  error?: ReactNode;
  /** A glyph for the file's kind; a document by default. */
  icon?: ReactNode;
  /** Shows the remove (or, while uploading, cancel) control; called when it is pressed. */
  onDismiss?: () => void;
  /** @deprecated Use `onDismiss`. Kept for one release. */
  onRemove?: () => void;
  /** Shows Retry on a failed upload; called when it is pressed. */
  onRetry?: () => void;
  /**
   * The row's words, to translate them: `uploading`, `complete`, and the `remove`, `cancel` and `retry` controls'
   * names (each followed by the file's name).
   */
  labels?: { uploading?: string; complete?: string; remove?: string; cancel?: string; retry?: string };
}

export const FileUploadItem = /* @__PURE__ */ forwardRef<HTMLLIElement, FileUploadItemProps>(function FileUploadItem(
  { name, size, status = "uploading", progress, error, icon, onDismiss: onDismissProp, onRemove, onRetry, labels, className, ...rest },
  ref,
) {
  const onDismiss = onDismissProp ?? onRemove;
  const label = typeof name === "string" ? name : "file";
  const statusText = status === "error" ? error ?? "Upload failed" : status === "complete" ? labels?.complete ?? "Complete" : labels?.uploading ?? "Uploading…";
  // A change of state is said through the shared announcer with the file's name, so "Complete" says which file
  // (components audit D1); the row's own status is plain text.
  useAnnouncement(`${label}: ${typeof statusText === "string" ? statusText : "Upload failed"}`);
  return (
    <li ref={ref} className={fileUploadItemVariants({ status }, className)} {...rest}>
      <span className={fileUploadItemVariants.element("icon")} aria-hidden="true">{icon ?? <Glyph name="document" size={20} />}</span>
      <div className={fileUploadItemVariants.element("body")}>
        <div className={fileUploadItemVariants.element("header")}>
          <div className={fileUploadItemVariants.element("text")}>
            <p className={fileUploadItemVariants.element("name")} {...cutTitle}>{name}</p>
            <p className={fileUploadItemVariants.element("meta")}>
              {size != null ? <span>{formatFileSize(size)}</span> : null}
              <span className={fileUploadItemVariants.element("status")}>
                {size != null ? <span className={fileUploadItemVariants.element("separator")} aria-hidden="true" /> : null}
                {status === "complete" ? <Glyph name="check" /> : null}<span>{statusText}</span>
              </span>
            </p>
          </div>
          <div className={fileUploadItemVariants.element("actions")}>
            {status === "error" && onRetry ? <Button variant="ghost" size="sm" iconOnly icon={<Glyph name="reset" />} onClick={onRetry}>{`${labels?.retry ?? "Retry"} ${label}`}</Button> : null}
            {onDismiss ? <Button variant="ghost" size="sm" iconOnly icon={<Glyph name="dismiss" />} onClick={event => { focusAfterRemoval(event.currentTarget, { row: event.currentTarget.closest("li") }); onDismiss(); }}>
              {`${status === "uploading" ? labels?.cancel ?? "Cancel upload of" : labels?.remove ?? "Remove"} ${label}`}
            </Button> : null}
          </div>
        </div>
        {status === "uploading" ? (
          <div className={fileUploadItemVariants.element("progress")}>
            <Progress size="lg" value={progress} label={`Uploading ${label}`} />
            {progress != null ? <span className={fileUploadItemVariants.element("percent")} aria-hidden="true">{Math.round(progress)}%</span> : null}
          </div>
        ) : null}
      </div>
    </li>
  );
});

