import { cloneElement, createContext, forwardRef, useContext, useRef } from "react";
import type { HTMLAttributes, KeyboardEvent, ReactElement, ReactNode } from "react";
import { cx, toolbarVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { InToolbar, ToolbarSize, toolbarItemProps } from "./toolbar-context.ts";
import { Button } from "./Button.tsx";
import { useSystemDefault } from "./SystemDefaults.tsx";
import { Glyph } from "./Glyph.tsx";
import { Menu, type MenuProps } from "./Menu.tsx";

export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  /** `plain` (default): no plate, inside an existing surface. `surface`: its own raised bar, over the canvas. */
  variant?: VariantProps<typeof MANIFESTS.toolbar>["variant"];
  /** Every control's height and type: `md` (default), `sm` or `lg`. */
  size?: VariantProps<typeof MANIFESTS.toolbar>["size"];
  /** `horizontal` (default) or `vertical`; the arrow keys follow it. */
  orientation?: VariantProps<typeof MANIFESTS.toolbar>["orientation"];
  /** The bar fills its container's width. */
  fullWidth?: boolean;
  /**
   * The hover action bar: over the top-end corner of its parent (a row, a block), shown while the parent is hovered or
   * holds focus, and always on a touch screen. Give it one to four actions, `size="sm"` and `variant="surface"` for the
   * small floating bar; it stays in the tab order, so Tab reaches it.
   */
  floating?: boolean;
}

// An inactive button (`data-inactive`, components audit V2) is aria-disabled but stays reachable, so it can say why.
const itemsIn = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLElement>("[data-area-toolbar-item]"))
  .filter(item => !item.matches(":disabled, [aria-disabled='true']:not([data-inactive])") && item.getClientRects().length > 0);
/**
 * A text field keeps its caret keys (WAI-ARIA toolbar; audit Q8): Home and End are always its own, and an arrow is
 * the toolbar's only when the caret already sits at the field's edge in that arrow's direction.
 */
const TEXT_ENTRY = "input:not([type=button], [type=checkbox], [type=radio], [type=range], [type=color], [type=file], [type=image], [type=reset], [type=submit]), textarea, [contenteditable]:not([contenteditable=false])";
function keepsKey(target: HTMLElement, key: string, forward: string, backward: string): boolean {
  if (!target.matches(TEXT_ENTRY)) return false;
  if (key === "Home" || key === "End") return true;
  if (key !== forward && key !== backward) return false;
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    let start: number | null, end: number | null;
    try { start = target.selectionStart; end = target.selectionEnd; } catch { return true; }
    if (start === null || end === null || start !== end) return true; // no caret to read (a number field), or a selection
    return key === forward ? end < target.value.length : start > 0;
  }
  return Boolean(target.textContent); // a contenteditable with text keeps its arrows
}
const ToolbarOrientation = /* @__PURE__ */ createContext<"horizontal" | "vertical">("horizontal");

/** One Tab stop. Arrow keys move across commands without activating them. */
export const Toolbar = /* @__PURE__ */ forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar(
  { variant, size, orientation: orientationProp, fullWidth, floating, className, onFocusCapture, onBlurCapture, onKeyDown, ...rest }, ref,
) {
  // The system's defaults (SystemDefaults) where the use gives none.
  variant = useSystemDefault("toolbar", "variant", variant, toolbarVariants.manifest.variants.variant);
  size = useSystemDefault("toolbar", "size", size, toolbarVariants.manifest.variants.size);
  const orientation = useSystemDefault("toolbar", "orientation", orientationProp, toolbarVariants.manifest.variants.orientation) ?? "horizontal";
  const lastFocused = useRef<HTMLElement | null>(null);
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const root = event.currentTarget;
    const target = event.target as HTMLElement;
    const item = target.closest<HTMLElement>("[data-area-toolbar-item]");
    if (!item || !root.contains(item)) return;
    const items = itemsIn(root);
    const index = items.indexOf(item);
    if (index < 0) return;
    const rtl = getComputedStyle(root).direction === "rtl";
    const forward = orientation === "vertical" ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const backward = orientation === "vertical" ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    if (keepsKey(target, event.key, forward, backward)) return;
    let next = -1;
    if (event.key === forward) next = (index + 1) % items.length;
    else if (event.key === backward) next = (index - 1 + items.length) % items.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    if (next < 0) return;
    event.preventDefault();
    items[next]?.focus();
  }
  return <InToolbar.Provider value={true}><ToolbarSize.Provider value={size ?? undefined}><ToolbarOrientation.Provider value={orientation}><div ref={ref} {...rest} role="toolbar" aria-orientation={orientation} tabIndex={0}
    className={toolbarVariants({ variant, size, orientation, fullWidth, floating }, className)}
    onFocusCapture={event => {
      onFocusCapture?.(event);
      if (event.defaultPrevented) return;
      const root = event.currentTarget;
      if (event.target === root) {
        const items = itemsIn(root);
        const destination = lastFocused.current && items.includes(lastFocused.current) ? lastFocused.current : items[0];
        if (destination) destination.focus();
      } else if ((event.target as HTMLElement).matches("[data-area-toolbar-item]")) {
        lastFocused.current = event.target as HTMLElement;
        root.tabIndex = -1;
      }
    }}
    onBlurCapture={event => {
      onBlurCapture?.(event);
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) event.currentTarget.tabIndex = 0;
    }}
    onKeyDown={handleKeyDown} /></ToolbarOrientation.Provider></ToolbarSize.Provider></InToolbar.Provider>;
});

export interface ToolbarItemProps {
  /**
   * One Button, link or other focusable control, which joins the toolbar's arrow-key order. A text field keeps its
   * caret keys: Home and End, and the arrows until its caret reaches the field's edge.
   */
  children: ReactElement<{ tabIndex?: number; "data-area-toolbar-item"?: string }>;
}
/** Marks an existing Button, link, or other focusable control for toolbar navigation. */
export function ToolbarItem({ children }: ToolbarItemProps) {
  return cloneElement(children, { tabIndex: -1, "data-area-toolbar-item": "" });
}

/** Groups related commands. One-of-several choices (a mode switch, text alignment) are a
 * Segmented control placed in the toolbar, not a group variant. */
export type ToolbarGroupProps = HTMLAttributes<HTMLDivElement>;
export const ToolbarGroup = /* @__PURE__ */ forwardRef<HTMLDivElement, ToolbarGroupProps>(function ToolbarGroup(
  { className, ...rest }, ref,
) {
  return <div ref={ref} role="group" className={cx("area-toolbar__group", className)} {...rest} />;
});

/** ToolbarSeparator's props: its element's own attributes. */
export type ToolbarSeparatorProps = HTMLAttributes<HTMLSpanElement>;
export const ToolbarSeparator = /* @__PURE__ */ forwardRef<HTMLSpanElement, ToolbarSeparatorProps>(function ToolbarSeparator(
  { className, ...rest }, ref,
) {
  const orientation = useContext(ToolbarOrientation);
  return <span ref={ref} role="separator" aria-orientation={orientation === "horizontal" ? "vertical" : "horizontal"}
    className={cx("area-toolbar__separator", className)} {...rest} />;
});

export interface ToolbarOverflowProps extends Omit<MenuProps, "trigger"> {
  /** Names the trigger that opens the menu, as Split button's `menuLabel`. */
  menuLabel?: string;
  /** @deprecated Use `menuLabel`. */
  label?: string;
  /** Replaces the trigger's dots. */
  icon?: ReactNode;
}
/**
 * Commands that do not fit in the primary row: a ghost icon Button that opens a Menu of
 * MenuItems, SplitButton's model (audit S16, A-8). The trigger is one of the toolbar's roving
 * items; the menu opens in the top layer, placed by the shared overlay engine.
 */
export const ToolbarOverflow = /* @__PURE__ */ forwardRef<HTMLDivElement, ToolbarOverflowProps>(function ToolbarOverflow(
  { menuLabel, label, icon, side, align, ...rest }, ref,
) {
  const orientation = useContext(ToolbarOrientation);
  // A horizontal bar opens below, ending at the trigger (it usually closes the row); a vertical
  // one opens beside it.
  return <Menu ref={ref} side={side ?? (orientation === "vertical" ? "right" : "bottom")} align={align ?? (orientation === "vertical" ? "start" : "end")} {...rest}
    trigger={<Button variant="ghost" iconOnly aria-label={menuLabel ?? label ?? "More actions"} icon={icon ?? <Glyph name="more" />} {...toolbarItemProps} />} />;
});
