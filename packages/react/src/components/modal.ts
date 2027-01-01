/*
 * One modal rule for Dialog, Drawer, Confirm dialog and Command palette (plan C5.3, docs/specs/dialog.md "Modal").
 * The platform's showModal() supplies the focus trap, Escape, inertness and focus return; these helpers add what it
 * leaves to the page: where focus starts, a backdrop press that began on the backdrop, a page that neither scrolls nor
 * shifts behind the modal, nested modals that close one at a time, and a modal that holds while its action runs.
 */
import { useEffect, useRef, useState } from "react";
import { giveFocusBack } from "./overlay.ts";
import type { MouseEvent, PointerEvent, RefObject, SyntheticEvent, UIEvent } from "react";

const CONTROL = "button:not(:disabled), [href], input:not(:disabled):not([type='hidden']), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex='-1']), [contenteditable='true']";
const visible = (node: HTMLElement) => node.getClientRects().length > 0 && !node.closest("[inert], [hidden]");
const first = (root: Element | null | undefined, selector = CONTROL) =>
  root ? Array.from(root.querySelectorAll<HTMLElement>(selector)).find(visible) : undefined;

/**
 * Moves focus to where a modal, or a popover, starts (ref-behaviour 2.17): an `[autofocus]` element; else the body's first control;
 * else the footer's least destructive action (its first button: Cancel comes first in Area's footers); else the
 * surface itself. Never the corner close control, which the platform would pick first in DOM order.
 */
export function focusInitial(surface: HTMLElement | null | undefined, parts: { body?: string; footer?: string; dismiss?: string; preventScroll?: boolean } = {}): void {
  if (!surface) return;
  const { body = ".area-dialog__body, .area-drawer__body", footer = ".area-dialog__footer, .area-drawer__footer", dismiss = ".area-dialog__dismiss, .area-drawer__dismiss", preventScroll } = parts;
  const target = first(surface, "[autofocus]")
    ?? first(surface.querySelector(body))
    ?? first(surface.querySelector(footer))
    ?? Array.from(surface.querySelectorAll<HTMLElement>(CONTROL)).find(node => visible(node) && !node.matches(dismiss));
  if (target) { target.focus({ preventScroll }); return; }
  if (!surface.hasAttribute("tabindex")) surface.tabIndex = -1;
  surface.focus({ preventScroll });
}

/*
 * What a press outside closes: a Popover, Menu or date panel (and the page's own), a field's list, a Toggletip's note and
 * the browser's styled select. A Tooltip and a Hover card only follow the pointer. Read as a press begins, on the window
 * before any other listener, since each then closes in its own way, some before the dialog hears of the press.
 */
const POPUP = ':is([popover="auto"]:popover-open, .area-menu:popover-open, .area-toggletip__surface:popover-open, select:open)';
let popups: Element[] = [];
let focused: Element | null = null;
if (typeof window !== "undefined") addEventListener("pointerdown", () => {
  popups = document.querySelector("dialog[open]") ? Array.from(document.querySelectorAll(POPUP)) : [];
  focused = document.activeElement;
}, { capture: true, passive: true });

/**
 * A backdrop press closes only when it also began on the backdrop: a selection dragged out of a field, or a press
 * that starts inside the surface and ends on the scrim, never closes it (audit E-20, ref-behaviour 2.16). With a popup
 * open in the modal the press closes that alone and the next one the modal, one at a time as Escape does (owner,
 * 2026-12-30, C7B-09), and focus is where Escape leaves it: on the popup's trigger, or in the field whose list it was.
 * Spread the handlers on the `<dialog>`; a click whose target is the dialog itself landed on the backdrop.
 */
export function useBackdropDismiss(close: (event: MouseEvent<HTMLDialogElement>) => void, enabled = true) {
  const began = useRef(false);
  const popup = useRef<{ node: Element; from: Element | null } | null>(null);
  return {
    onPointerDown: (event: PointerEvent<HTMLDialogElement>) => {
      began.current = event.target === event.currentTarget;
      const node = popups.find(open => event.currentTarget.contains(open));
      popup.current = node ? { node, from: focused } : null;
    },
    onClick: (event: MouseEvent<HTMLDialogElement>) => {
      const landed = began.current && event.target === event.currentTarget, closed = popup.current;
      began.current = false;
      popup.current = null;
      if (!landed) return;
      // One the press did not close (a list the page opened, with focus elsewhere) is not in the way: Escape passes it too.
      if (!closed || closed.node.matches(POPUP)) { if (enabled) close(event); return; }
      // Focus that was in the popup goes to its trigger by its own rule (`giveFocusBack`); any other goes back where it was.
      // The browser's select has none, so it takes its own back.
      const from = closed.node.localName === "select" ? closed.node : closed.from;
      if (from instanceof HTMLElement && (from === closed.node || !closed.node.contains(from))) giveFocusBack(null, from);
    },
  };
}

/**
 * Whether a `close` or `cancel` belongs to the `<dialog>` whose handler this is. The native events don't bubble, but
 * React hands them to every ancestor's handler, so a modal inside another closed them both (system review 2026-12-22,
 * floating/F-01). Every `onClose` and `onCancel` on a `<dialog>` asks this first.
 */
export function ownEvent(event: Pick<SyntheticEvent, "target" | "currentTarget">): boolean {
  return event.target === event.currentTarget;
}

/**
 * A rule under a surface's fixed header once its body has scrolled (`data-scrolled`, components audit V1): Dialog's and
 * Drawer's one mechanism. Spread `scrolled` on the surface and `onScroll` on the body's viewport; dialog.css draws it.
 */
export function useScrolledHeader() {
  const [is, setIs] = useState(false); // React skips the render when it doesn't change
  return { scrolled: is ? { "data-scrolled": "" } : {}, onScroll: (event: UIEvent<HTMLElement>) => setIs(event.currentTarget.scrollTop > 0) };
}

/**
 * Holds the modal around `inside` open while `held`: Escape does nothing. The key itself is stopped, on the document
 * (focus may have left the dialog), because the platform lets a page cancel only the first of two close requests; the
 * `cancel` is stopped too, for a close request that is no key (a system back gesture). A modal opened over this one
 * still closes.
 */
export function useModalHold(inside: RefObject<Element | null>, held: boolean): void {
  useEffect(() => {
    const dialog = held ? inside.current?.closest("dialog") : null;
    if (!dialog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const at = event.target instanceof Element ? event.target.closest("dialog") : null;
      if (!at || at === dialog) event.preventDefault();
    };
    const onCancel = (event: Event) => { if (event.target === dialog) event.preventDefault(); };
    document.addEventListener("keydown", onKeyDown, true);
    dialog.addEventListener("cancel", onCancel);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      dialog.removeEventListener("cancel", onCancel);
    };
  }, [inside, held]);
}

let locks = 0;
let saved: string | null = null;
/**
 * Keeps the page from scrolling or shifting while a modal is open. It marks the root `data-area-modal` while any lock
 * is held, and the modal's CSS hides the page's overflow on that mark (`html[data-area-modal]`, dialog.css). A mark, not
 * `html:has(…:modal)`: a `:has()` on the root made every DOM insertion anywhere restyle the root and, through its
 * ~3,500 custom properties, every element (performance round two, 2026-11-25). Hiding the overflow removes a classic
 * scrollbar; the body is padded by the bar's width, so the content behind stays where it was.
 * (`scrollbar-gutter: stable` on the root would be the CSS answer, but Chromium drops the root's gutter while a modal
 * dialog is open, verified 2026-11-15.) Overlay scrollbars (macOS) have no width and are left alone. Call it before
 * `showModal()`, while the bar still shows. Pass the dialog: the lock is also released when it closes by itself (a
 * controlled modal whose owner keeps `open` after the dialog closed), as the old `:modal` rule was. Returns the
 * release; calling it twice releases once.
 */
export function lockPageScroll(dialog?: HTMLDialogElement | null): () => void {
  if (typeof document === "undefined") return () => {};
  const root = document.documentElement, body = document.body;
  if (locks++ === 0) {
    const bar = window.innerWidth - root.clientWidth;
    saved = body.style.paddingInlineEnd;
    if (bar > 0) body.style.paddingInlineEnd = `calc(${getComputedStyle(body).paddingInlineEnd} + ${bar}px)`;
    root.setAttribute("data-area-modal", "");
  }
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    dialog?.removeEventListener("close", release);
    if (--locks === 0) { body.style.paddingInlineEnd = saved ?? ""; saved = null; root.removeAttribute("data-area-modal"); }
  };
  dialog?.addEventListener("close", release);
  return release;
}

/** Whether a modal dialog other than `except` is open: a global shortcut that opens a modal waits for it to close. */
export function anotherModalOpen(except?: Element | null): boolean {
  if (typeof document === "undefined") return false;
  return Array.from(document.querySelectorAll("dialog[open]")).some(dialog => {
    if (dialog === except) return false;
    try { return dialog.matches(":modal"); } catch { return false; }
  });
}
