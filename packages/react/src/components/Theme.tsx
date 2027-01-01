"use client";

import { createContext, forwardRef, useContext, useMemo } from 'react';
import type { HTMLAttributes } from 'react';
import { DEFAULT_AXES, mergeAxes, pillsAttribute, themeAttributes } from '@area/tokens/config';
import type { AxisSelection, PillShape } from '@area/tokens/config';

const ThemeContext = /* @__PURE__ */ createContext<Readonly<AxisSelection>>(DEFAULT_AXES);
export interface ThemeProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Omitted axes inherit from the nearest React Theme; a root Theme starts at defaults. `theme` is `"light"`, `"dark"`
   * or `"system"`, which follows the device's `prefers-color-scheme` in CSS alone (`color-scheme: light dark`).
   * Written inline is fine: the selection is kept while its contents stay the same.
   */
  value?: Partial<AxisSelection>;
  /**
   * Which components draw a pill in this scope instead of the radius setting's corner; every other
   * pillable component follows the radius. Omitted inherits (defaults: badge, chip, count, switch,
   * avatar). `[]` makes every one follow the radius.
   */
  pills?: readonly PillShape[];
  /**
   * A brand (2026-10-26): its custom properties from `@area/tokens/brand`, set on this scope, so every colour inside
   * (accent, status, secondary, tertiary, supporting, brand surfaces) is the brand's while every other setting still
   * applies over it. Taken already computed, so the brand solver loads only in a product that sets one; memoise it:
   * `const brand = useMemo(() => brandDeclarations({ primary: "#00b65c" }), [])`.
   */
  brand?: Readonly<Record<string, string>>;
  /**
   * Exact colours (2026-10-27): the light and dark page and the accent, each one exact colour, as the custom properties
   * `colourDeclarations` from `@area/tokens/colours` works out, set on this scope and marked `data-area-colours`, so every
   * grey derives from the picked pages while the other settings still apply over them. Taken already computed, as `brand`
   * is: `const colours = useMemo(() => colourDeclarations({ page: { light: "oklch(0.9634 0.012 255)" } }), [])`.
   */
  colours?: Readonly<Record<string, string>>;
}
/**
 * A selection as a string of its set axes in name order, so two objects with the same contents give the same key. A
 * value that is not a plain object is returned as it is, for mergeAxes to reject.
 */
function selectionKey(value: Partial<AxisSelection> | undefined): string | Partial<AxisSelection> | undefined {
  if (value===undefined) return "{}";
  if (value===null||typeof value!=="object"||Array.isArray(value)) return value;
  const entries=Object.keys(value).sort().flatMap(axis=>{const v=(value as Record<string, unknown>)[axis]; return v===undefined?[]:[[axis,v]];});
  return JSON.stringify(Object.fromEntries(entries));
}
/** Complete attribute boundary, including when mounted through a React portal. */
export const Theme = /* @__PURE__ */ forwardRef<HTMLDivElement, ThemeProps>(function Theme(
  {value, pills, brand, colours, style, children, ...props}, ref,
) {
  const parent=useContext(ThemeContext);
  // Keyed on the selection's contents, not the object (audit R4): a `value` written inline is a new object every render,
  // and handing out a new selection for it re-rendered every nested Theme and every useTheme reader.
  const key=selectionKey(value);
  const selection=useMemo(()=>mergeAxes(parent,typeof key==="string"?JSON.parse(key) as Partial<AxisSelection>:key),[parent,key]);
  return <ThemeContext.Provider value={selection}>
    <div {...props} {...themeAttributes(selection)} data-area-pills={pills ? pillsAttribute(pills) : undefined}
      data-area-brand={brand ? "" : undefined} data-area-colours={colours ? "" : undefined}
      style={brand || colours ? { ...brand, ...colours, ...style } : style} ref={ref}>{children}</div>
  </ThemeContext.Provider>;
});

/** React scope selection. Raw DOM attributes outside Theme are not React context. */
export function useTheme(): Readonly<AxisSelection> {
  return useContext(ThemeContext);
}
export type { AxisSelection, PillShape } from '@area/tokens/config';
