// CopyButton: a Button that copies text and says so, the one copy control Code block, Token row and the app share.
// The name stays fixed (audit G-21); the icon swaps to a check and the shared announcer says what happened, once
// (components audit D1).
// The check holds 2000ms (Untitled UI's useClipboard and shadcn's CopyButton; Mantine's hook), then the icon returns.
// Spec: docs/specs/copy-button.md.
import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { Button, type ButtonProps } from "./Button.tsx";
import { cx } from "../variants.ts";
import { announce } from "./announce.ts";
import { Glyph } from "./Glyph.tsx";
import { COPY_FEEDBACK } from "./timing.ts";

/**
 * The copy glyphs are Area's own (packages/icons/sources `copy` and `check`), drawn by Glyph as every component's
 * icons are. Until 2026-12-15 they were two filled 16px cuts kept from the first documentation toolbar.
 */
export const CopyGlyph = () => <Glyph name="copy" />;

export const CopiedGlyph = () => <Glyph name="check" />;

export type CopyState = "idle" | "copied" | "failed";

/** What to copy: the text, or a function that reads it at the moment of the click. */
export type CopyValue = string | (() => string | Promise<string>);

/** How long the check (or the failure) shows before the control returns to rest. */
export const COPY_FEEDBACK_MS = COPY_FEEDBACK;

/**
 * The copy behaviour on its own, for a control that is not a Button (Token row copies from its whole row).
 * `copy` writes the value, then holds `copied` or `failed` for `timeout` ms; a second copy restarts the clock. The
 * result is said through the shared announcer (`copiedLabel`, `failedLabel`), politely, once per copy.
 */
export function useCopy(value: CopyValue, { timeout = COPY_FEEDBACK_MS, onCopied, onCopyError, copiedLabel = "Copied to clipboard", failedLabel = "Copy failed" }: {
  timeout?: number;
  onCopied?: (text: string) => void;
  onCopyError?: (error: unknown) => void;
  /** Said once after a copy succeeds. */
  copiedLabel?: string;
  /** Said once when the clipboard refuses. */
  failedLabel?: string;
} = {}) {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const copy = useCallback(async () => {
    const settle = (next: "copied" | "failed") => {
      setState(next);
      announce(next === "copied" ? copiedLabel : failedLabel);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setState("idle"), timeout);
    };
    try {
      const text = typeof value === "function" ? await value() : value;
      if (!navigator.clipboard?.writeText) throw new Error("The clipboard is not available");
      await navigator.clipboard.writeText(text);
      settle("copied");
      onCopied?.(text);
    } catch (error) {
      settle("failed");
      onCopyError?.(error);
    }
  }, [value, timeout, onCopied, onCopyError, copiedLabel, failedLabel]);
  return { state, copy };
}

/** @deprecated CopyStatus's props; it renders nothing. */
export interface CopyStatusProps {
  state: CopyState;
  copiedLabel?: string;
  failedLabel?: string;
}

/**
 * @deprecated `useCopy` says the result through the shared announcer (pass `copiedLabel` and `failedLabel` to it);
 * this renders nothing. Kept for one release (components audit D1, 2026-11-07).
 */
export function CopyStatus(_props: CopyStatusProps) {
  return null;
}

export interface CopyButtonProps extends Omit<ButtonProps, "value" | "selected" | "defaultSelected" | "onSelectedChange" | "loading"> {
  /** The text to copy, or a function that returns it (read when pressed). */
  value: CopyValue;
  /** With no children, the icon-only button's name. Fixed: the result is announced, not renamed. */
  label?: string;
  /** Said once after a copy succeeds. */
  copiedLabel?: string;
  /** Said once when the clipboard refuses. */
  failedLabel?: string;
  /** The glyph at rest; the copy glyph by default. */
  icon?: ReactNode;
  /** The glyph shown while copied; a check by default. */
  copiedIcon?: ReactNode;
  /** How long the check holds, in ms. */
  timeout?: number;
  /** Called with the text once it is on the clipboard. */
  onCopied?: (text: string) => void;
  /** Called with the error when the clipboard refuses. */
  onCopyError?: (error: unknown) => void;
}

/**
 * Copies `value` and shows a check for two seconds. With no children it is an icon-only Button named by `label`
 * ("Copy"); with children the label stays as written and only the icon changes. Button's variants,
 * tones and sizes apply; ghost, neutral and sm by default, as Code block's copy.
 */
export const CopyButton = /* @__PURE__ */ forwardRef<HTMLButtonElement, CopyButtonProps>(function CopyButton(
  {
    value,
    label = "Copy",
    copiedLabel,
    failedLabel,
    icon = <CopyGlyph />,
    copiedIcon = <CopiedGlyph />,
    timeout,
    onCopied,
    onCopyError,
    variant = "ghost",
    tone = "neutral",
    size = "sm",
    iconOnly,
    children,
    className,
    onClick,
    "aria-label": ariaLabel,
    ...rest
  },
  ref,
) {
  const { state, copy } = useCopy(value, { timeout, onCopied, onCopyError, copiedLabel, failedLabel });
  const bare = children == null;
  const press = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) void copy();
  };
  return (
      <Button
        ref={ref}
        variant={variant}
        tone={tone}
        size={size}
        iconOnly={iconOnly ?? bare}
        className={cx("area-copy-button", className)}
        aria-label={ariaLabel ?? (bare ? label : undefined)}
        data-copy-state={state === "idle" ? undefined : state}
        icon={state === "copied" ? copiedIcon : icon}
        onClick={press}
        {...rest}
      >
        {children}
      </Button>
  );
});
