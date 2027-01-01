import { forwardRef, useEffect, useRef, useState } from "react";
import type { HTMLAttributes, MouseEvent, ReactElement, ReactNode } from "react";
import { confirmDialogVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { Button } from "./Button.tsx";
import { Dialog } from "./Dialog.tsx";
import { useModalHold } from "./modal.ts";
import { useOpenState, type OpenChangeEvent } from "./overlay.ts";

/** The two of Button's tones a confirmation takes. */
type ConfirmTone = Extract<VariantProps<typeof MANIFESTS.button>["tone"], "neutral" | "danger">;

export interface ConfirmDialogProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "role"> {
  /** Names the action as a question ("Delete chat?"). */
  title: ReactNode;
  /** What happens, and that it can't be undone. */
  description?: ReactNode;
  /** The action's label, a verb phrase ("Delete chat"). */
  confirmLabel: ReactNode;
  /** The cancel button's words; "Cancel" by default. */
  cancelLabel?: ReactNode;
  /** The action button's tone: `danger` for an action that destroys something, which turns the button red. */
  tone?: ConfirmTone;
  /** Runs the action. Return a promise to keep the dialog open, the action busy, until it settles; Escape waits too. */
  onConfirm?: (event: MouseEvent<HTMLButtonElement>) => void | Promise<unknown>;
  /** Called when the person cancels: the button or Escape. */
  onCancel?: () => void;
  /** Opens it when clicked (a menu item or button). */
  trigger?: ReactElement<{ onClick?: (event: MouseEvent<HTMLElement>) => void }>;
  /** Whether the dialog is open, controlled, as Dialog's. */
  open?: boolean;
  /** Whether the dialog starts open, uncontrolled; closed by default. */
  defaultOpen?: boolean;
  /** Called when the dialog opens or closes. `event` is what did it, absent where nothing was pressed. */
  onOpenChange?: (open: boolean, event?: OpenChangeEvent) => void;
  /** Render the surface in place, not as a modal (documentation specimens). */
  inline?: boolean;
  /** More content between the description and the buttons (a checkbox, a name to type). */
  children?: ReactNode;
  /** Classes for the dialog's surface. */
  className?: string;
}

/**
 * A forced choice before an action that can't be undone ("Delete chat?"). An
 * `alertdialog` on Dialog's native modal: focus starts on Cancel, the least destructive choice;
 * Escape and Cancel close it without acting. A press on the backdrop does nothing: a forced choice is made with
 * its buttons (owner, plan C5.4; the APG alert dialog, Radix AlertDialog).
 */
export const ConfirmDialog = /* @__PURE__ */ forwardRef<HTMLDivElement, ConfirmDialogProps>(function ConfirmDialog(
  { title, description, confirmLabel, cancelLabel = "Cancel", tone = "neutral", onConfirm, onCancel, trigger, open: openProp, defaultOpen = false,
    onOpenChange, inline, children, className, ...rest }, ref,
) {
  // The latest `onOpenChange` hears an action finish, however long it took (useOpenState).
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const [busy, setBusy] = useState(false);
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  // Dialog opens the native modal in its own effect, which runs first; then focus moves to Cancel.
  // A busy action resets as the dialog opens again, not as it closes: the exit fades out what was
  // on screen, the action still busy, instead of swapping its spinner back mid-fade (motion
  // 2026-10-07).
  useEffect(() => {
    if (!open) return;
    setBusy(false);
    if (!inline) cancelRef.current?.focus();
  }, [open, inline]);

  // While the action runs nothing cancels it: Cancel is disabled and Escape does nothing, so no one is told it was
  // cancelled while it goes on (system review 2026-12-22, floating/F-07).
  useModalHold(cancelRef, busy && open);
  // An action that ends after the dialog closed, or was unmounted, closes nothing.
  const shown = useRef(open);
  useEffect(() => { shown.current = open; return () => { shown.current = false; }; }, [open]);

  const confirm = async (event: MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    const result = onConfirm?.(event);
    if (result && typeof (result as Promise<unknown>).then === "function") {
      // Safari doesn't focus a pressed button: focus would be lost with Cancel's, which the wait disables.
      button.focus({ preventScroll: true });
      setBusy(true);
      let done = false;
      // A failed action stays open and ready again; a finished one closes still busy.
      try { await result; done = true; if (shown.current) setOpen(false, event); } finally { if (!done) setBusy(false); }
    } else setOpen(false, event);
  };
  return <Dialog {...rest} ref={ref} role="alertdialog" className={confirmDialogVariants({}, className)} title={title} description={description}
    showCloseButton={false} dismissOnBackdrop={false} {...(inline ? {} : { trigger, open, onOpenChange: (next: boolean, event?: OpenChangeEvent) => { if (!next && !busy) onCancel?.(); setOpen(next, event); } })}
    footer={<>
      <Button ref={cancelRef} variant="soft" tone="neutral" disabled={busy} onClick={event => { onCancel?.(); setOpen(false, event); }}>{cancelLabel}</Button>
      <Button variant={tone === "danger" ? "soft" : "solid"} tone={tone} loading={busy} onClick={confirm}>{confirmLabel}</Button>
    </>}>
    {children}
  </Dialog>;
});
