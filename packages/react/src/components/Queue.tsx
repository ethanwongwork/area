// Queue, one of the chat additions around the Composer. Spec: docs/specs/queue.md.
import { forwardRef, useId } from "react";
import { useControllableValue } from "./controllable-value.ts";
import type { HTMLAttributes, MouseEvent, ReactNode } from "react";
import { queueVariants } from "../variants.ts";
import { focusAfterRemoval } from "./focus-after.ts";
import { useAnnouncement } from "./announce.ts";
import { Button } from "./Button.tsx";
import { Glyph } from "./Glyph.tsx";
import { Spinner } from "./Spinner.tsx";
// ---- Queue ----

export interface QueueItem {
  id: string;
  text: string;
  /** queued (default), sending (dimmed, a spinner), error (a mark; Retry in place of Send now). queued and sending are
   * the Queue's own words; error is every family's (Governance § 4, 2026-11-07). `failed` is a deprecated alias. */
  status?: "queued" | "sending" | "error" | /** @deprecated use "error" */ "failed";
}

export interface QueueLabels {
  queued: (count: number) => string;
  sending: string;
  notSent: string;
  retry: string;
  retryItem: (text: string) => string;
  sendNow: string;
  /** Send now's tooltip. */
  sendNowHint: string;
  sendNowItem: (text: string) => string;
  remove: (text: string) => string;
}
const LABELS: QueueLabels = {
  queued: count => `${count} queued`, sending: "Sending", notSent: "Not sent", retry: "Retry", retryItem: text => `Retry “${text}”`,
  sendNow: "Send now", sendNowHint: "Stops the run and sends this now", sendNowItem: text => `Send now “${text}”`, remove: text => `Remove “${text}”`,
};

export interface QueueProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** The waiting messages, in the order they will be sent. With none, the Queue draws nothing. */
  items: QueueItem[];
  /** "2 queued" by default. */
  title?: ReactNode;
  /** Shows each row's Send now control, which stops the run and sends that message; called with its id. */
  onSendNow?: (id: string) => void;
  /** Removes a message from the queue: shows each row's remove control. */
  onDismiss?: (id: string) => void;
  /** @deprecated Use `onDismiss`, which wins. Kept for one release. */
  onRemove?: (id: string) => void;
  /** Shows Retry on a message that failed to send; called with its id. */
  onRetry?: (id: string) => void;
  /** Whether the list is shown under the head, controlled. */
  open?: boolean;
  /** Whether the list starts shown, uncontrolled; shown by default. */
  defaultOpen?: boolean;
  /** Called when the head folds or unfolds the list, with the click that did it. */
  onOpenChange?: (open: boolean, event?: MouseEvent<HTMLButtonElement>) => void;
  /** The Queue's own words, to translate them. `retry`, `sendNow` and `sendNowHint` are what the row shows; `queued` is
   *  the title from the count, and `remove`, `retryItem` and `sendNowItem` name a row's control from its message. */
  labels?: Partial<QueueLabels>;
}

/** Where focus goes when the last message takes the Queue away: the message field of the composer or form that
 *  follows (a composer's Add button can stand before it), else the control after `root` in the page, else the one before it. */
const besides = (root: Element | null | undefined): HTMLElement | null => {
  if (!root) return null;
  const all = [...root.ownerDocument.querySelectorAll<HTMLElement>("button, a[href], input, select, textarea, [contenteditable='true'], [tabindex]")]
    .filter(el => !root.contains(el) && el.tabIndex >= 0 && !el.matches(":disabled") && !el.closest("[inert]") && el.getClientRects().length > 0);
  const next = all.find(el => root.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING), composer = next?.closest(".area-composer, form");
  return (composer && !composer.contains(root) && all.find(el => composer.contains(el) && el.matches("textarea, [contenteditable='true']"))) || next || all.at(-1) || null;
};

/** Messages waiting their turn above the composer; each can be sent now (stopping the run) or removed. With none it draws nothing. */
export const Queue = /* @__PURE__ */ forwardRef<HTMLElement, QueueProps>(function Queue(
  { items, title, onSendNow, onDismiss: onDismissProp, onRemove, onRetry, open: openProp, defaultOpen = true, onOpenChange, labels, className, ...rest }, ref,
) {
  const words = { ...LABELS, ...labels };
  const onDismiss = onDismissProp ?? onRemove;
  const listId = useId();
  const titleId = useId();
  const [open, setOpen] = useControllableValue(openProp, defaultOpen, onOpenChange);
  // A message that could not be sent is said with its words, as Message and Attachment say theirs (components audit O6).
  // Remove, Send now and Retry take their own row's controls away: focus goes to the next message's, else the head (SF-48).
  // The last message takes the Queue with it: then to the message field after it (C5C-28, RV2-09).
  const settle = (event: MouseEvent<HTMLButtonElement>, act: (() => void)) => {
    const row = event.currentTarget.closest("li"), root = row?.closest(".area-queue"), next = besides(root);
    focusAfterRemoval(event.currentTarget, { row, fallback: () => root?.isConnected ? root.querySelector<HTMLElement>(".area-queue__head") : next });
    act();
  };
  const unsent = items.filter(item => item.status === "error" || item.status === "failed").map(item => `“${item.text}”`);
  useAnnouncement(unsent.length ? `${unsent.join(", ")}: ${words.notSent}` : null);
  if (!items.length) return null;
  return (
    <section ref={ref} className={queueVariants({}, className)} data-open={open ? "" : undefined} aria-labelledby={titleId} {...rest}>
      <button type="button" className="area-queue__head" aria-expanded={open} aria-controls={listId}
        onClick={event => setOpen(!open, event)}>
        <span id={titleId} className="area-queue__title">{title ?? words.queued(items.length)}</span>
        <span className="area-queue__chevron" aria-hidden="true"><Glyph name="chevron-down" size={12} /></span>
      </button>
      <ol id={listId} className="area-queue__items" hidden={!open} aria-labelledby={titleId}>
        {items.map(item => {
          const status = item.status === "failed" ? "error" : item.status ?? "queued";
          return (
            <li key={item.id} className={["area-queue__item", status !== "queued" ? `area-queue__item--${status}` : ""].filter(Boolean).join(" ")}>
              {status === "sending" ? <span className="area-queue__status"><Spinner size="sm" label={words.sending} /></span>
                : status === "error" ? <span className="area-queue__status" role="img" aria-label={words.notSent}><Glyph name="dismiss-circle" /></span> : null}
              <span className="area-queue__text">{item.text}</span>
              {status === "sending" ? null : (
                <span className="area-queue__actions">
                  {status === "error"
                    ? (onRetry ? <Button variant="ghost" tone="neutral" size="sm" onClick={event => settle(event, () => onRetry(item.id))} aria-label={words.retryItem(item.text)}>{words.retry}</Button> : null)
                    : (onSendNow ? <Button variant="ghost" tone="neutral" size="sm" title={words.sendNowHint} onClick={event => settle(event, () => onSendNow(item.id))} aria-label={words.sendNowItem(item.text)}>{words.sendNow}</Button> : null)}
                  {onDismiss ? <Button variant="ghost" tone="neutral" size="sm" iconOnly icon={<Glyph name="dismiss" />} aria-label={words.remove(item.text)} onClick={event => settle(event, () => onDismiss(item.id))} /> : null}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
});

