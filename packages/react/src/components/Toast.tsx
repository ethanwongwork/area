import type { VariantProps } from "../variants.ts";
import { MANIFESTS } from "../variants.ts";
import { Button } from "./Button.tsx";
import { Glyph } from "./Glyph.tsx";
import { toneGlyphs } from "./glyph-tone.ts";
import { Children, forwardRef } from "react";
import type { ReactNode } from "react";
import { toastVariants } from "../variants.ts";
import type { Div } from "./shared.ts";
export interface ToastProps extends Omit<Div, "title"> {
  /** The status it reports, which sets its colour; neutral by default. */
  tone?: VariantProps<typeof MANIFESTS.toast>["tone"];
  /** An icon before the message: its tone's by default (none for neutral), so a tone always shows; `null` for none. */
  icon?: ReactNode;
  /** A bold first line over the message. */
  title?: ReactNode;
  /** The toast's actions (an Undo, a View), as Alert's. */
  actions?: ReactNode;
  /** @deprecated Use `actions`, which wins. Kept for one release. */
  action?: ReactNode;
  /** Adds a dismiss button, and Escape on the focused toast; the parent removes the toast. */
  onDismiss?: () => void;
  /** The dismiss button's accessible name; "Dismiss notification" by default. */
  dismissLabel?: string;
  /**
   * Announces itself: `status`, or `alert` for danger as Alert does. A Toaster turns this off and says the toast
   * through the shared announcer.
   */
  live?: boolean;
}

/** Each tone's icon (owner, 2026-12-28, P3-05): only it is colored, so a toast without one hid its tone. Warning and caution, two close colors, have a shape each (RV2-16). Neutral has none to show. */
const TONE_ICON = { neutral: null, info: "info", success: "check", warning: "warning", caution: "octagon-alert", danger: "error", discovery: "sparkle" } as const;

/** A tone's icon: a shared glyph, or one no other component draws (glyph-tone.ts), drawn as Glyph draws a line glyph. */
function ToneGlyph({ name }: { name: NonNullable<(typeof TONE_ICON)[keyof typeof TONE_ICON]> }) {
  if (name === "info" || name === "check") return <Glyph name={name} />;
  const { paths, dots } = toneGlyphs[name];
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false" data-area-glyph={name}>
      {paths.map((d, i) => dots.includes(i)
        ? <path key={d} d={d} fill="currentColor" stroke="none" />
        : <path key={d} d={d} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
  );
}

export const Toast = /* @__PURE__ */ forwardRef<HTMLDivElement, ToastProps>(function Toast(
  { tone = "neutral", icon: iconProp, title, actions: actionsProp, action, onDismiss, dismissLabel = "Dismiss notification", live = true, className, children, onKeyDown, ...rest },
  ref,
) {
  const actions = actionsProp ?? action;
  const body = Children.toArray(children).some(child => child !== ""); // no message, no line for it (C7A-13)
  const icon = iconProp === undefined ? TONE_ICON[tone] && <ToneGlyph name={TONE_ICON[tone]} /> : iconProp;
  return (
    <div ref={ref} className={toastVariants({ tone }, className)} {...rest}
      onKeyDown={event => {
        onKeyDown?.(event);
        // Escape on a focused toast dismisses it (audit Q4), and goes no further (an open dialog under it stays open).
        if (event.defaultPrevented || event.key !== "Escape" || !onDismiss) return;
        event.preventDefault();
        event.stopPropagation();
        onDismiss();
      }}>
      {icon ? (
        <span className="area-toast__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <div className="area-toast__content" role={live ? (tone === "danger" ? "alert" : "status") : undefined} aria-atomic={live || undefined}>{title ? <div className="area-toast__title">{title}</div> : null}{body ? <div className={title ? "area-toast__description" : undefined}>{children}</div> : null}</div>
      {actions ? <div className="area-toast__actions">{actions}</div> : null}
      {onDismiss ? <span className="area-toast__dismiss"><Button size="sm" variant="ghost" tone="neutral" iconOnly icon={<Glyph name="dismiss" />} aria-label={dismissLabel} onClick={onDismiss} /></span> : null}
    </div>
  );
});

