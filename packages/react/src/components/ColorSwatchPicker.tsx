import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { useFormReset } from "./form-value.tsx";
import { useMergedRefs } from "./merge-refs.ts";
import type { ChangeEvent, CSSProperties, HTMLAttributes, KeyboardEvent } from "react";
import { ColorSwatch } from "./ColorSwatch.tsx";
import { colorSwatchPickerVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { NO_ITEMS } from "./shared.ts";

export interface ColorSwatchOption {
  /** Submitted value and CSS color used to paint the swatch. Values must be unique. */
  value: string;
  /** Human-readable color name announced by assistive technology. */
  label: string;
  disabled?: boolean;
}

export interface ColorSwatchPickerProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Accessible name for the color choice. */
  label: string;
  /** The swatches. */
  items?: readonly ColorSwatchOption[];
  /** @deprecated Use `items`. */
  options?: readonly ColorSwatchOption[];
  /** The form name its radios submit under. */
  name?: string;
  /** The chosen swatch's value, controlled. */
  value?: string;
  /** The swatch chosen at first, uncontrolled. */
  defaultValue?: string;
  /** Called with the chosen swatch's value and the change event. */
  onValueChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
  /** The swatches' size: `md` (default), `sm` or `lg`. */
  size?: VariantProps<typeof MANIFESTS.colorSwatchPicker>["size"];
  /**
   * `grid` (default): separate swatches in `columns`. `row`: one row that wraps. `palette`: touching cells that fill
   * the width.
   */
  layout?: VariantProps<typeof MANIFESTS.colorSwatchPicker>["layout"];
  /** The most columns in grid layout (6), fewer where they do not fit, and the number in a palette. */
  columns?: number;
  /** Disables every swatch. */
  disabled?: boolean;
  /** A form cannot submit without a swatch chosen. */
  required?: boolean;
}

const drawnColumns = (node: HTMLElement) => {
  const tracks = getComputedStyle(node).gridTemplateColumns;
  return tracks && tracks !== "none" ? tracks.split(" ").length : undefined;
};

/** A single color choice backed by native radio inputs. */
export const ColorSwatchPicker = /* @__PURE__ */ forwardRef<HTMLDivElement, ColorSwatchPickerProps>(function ColorSwatchPicker(
  { label, items, options: legacyOptions, name, value, defaultValue, onValueChange, size, layout = "grid", columns = 6,
    disabled, required, className, style, onKeyDown, ...rest }, ref,
) {
  const options = items ?? legacyOptions ?? NO_ITEMS;
  const generatedName = useId();
  const root = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRefs(root, ref);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  // No preselection: with neither value nor defaultValue nothing is chosen, so `required` can
  // fail and "no colour" is representable (audit S17, F-19).
  const initial = defaultValue ?? "";
  const [localValue, setLocalValue] = useState(initial);
  const selected = value ?? localValue;
  const columnCount = Math.max(1, Math.floor(Number.isFinite(columns) ? columns : 6));

  useFormReset(root, () => { if (value === undefined) setLocalValue(defaultValue ?? ""); });

  function move(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || !(event.target instanceof HTMLInputElement)) return;
    const index = inputs.current.indexOf(event.target);
    if (index < 0) return;
    const enabled = (candidate: number) => candidate >= 0 && candidate < options.length && !options[candidate]?.disabled;
    const rtl = getComputedStyle(root.current!).direction === "rtl";
    let next = -1;
    if (event.key === "Home") next = options.findIndex((_, candidate) => enabled(candidate));
    else if (event.key === "End") next = options.findLastIndex((_, candidate) => enabled(candidate));
    else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
      const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
      const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
      if ((layout === "grid" || layout === "palette") && !horizontal) {
        // The columns drawn: a grid in a narrow place has fewer than `columns` (PK-28).
        const count = layout === "grid" ? drawnColumns(root.current!) ?? columnCount : columnCount;
        const rows = Math.ceil(options.length / count);
        const column = index % count;
        const currentRow = Math.floor(index / count);
        for (let turn = 1; turn < rows && next < 0; turn++) {
          const row = ((currentRow + (forward ? turn : -turn)) % rows + rows) % rows;
          for (let distance = 0; distance < count && next < 0; distance++) {
            for (const offset of distance === 0 ? [0] : [-distance, distance]) {
              const candidateColumn = column + offset;
              if (candidateColumn >= 0 && candidateColumn < count && enabled(row * count + candidateColumn)) {
                next = row * count + candidateColumn;
                break;
              }
            }
          }
        }
      } else {
        const direction = horizontal && rtl ? (forward ? -1 : 1) : (forward ? 1 : -1);
        for (let turn = 1; turn <= options.length; turn++) {
          const candidate = ((index + direction * turn) % options.length + options.length) % options.length;
          if (enabled(candidate)) { next = candidate; break; }
        }
      }
    } else return;
    event.preventDefault();
    if (next >= 0 && next !== index) {
      inputs.current[next]?.focus();
      inputs.current[next]?.click();
    }
  }

  return <div ref={mergedRef} {...rest} role="radiogroup" aria-label={rest["aria-label"] ?? label} aria-disabled={disabled || undefined}
    className={colorSwatchPickerVariants({ size, layout }, className)}
    style={{ ...style, "--_columns": columnCount } as CSSProperties} onKeyDown={move}>
    {options.map((option, index) => <label className="area-color-swatch-picker__cell" key={option.value}>
      <input ref={node => { inputs.current[index] = node; }} type="radio" name={name ?? generatedName}
        value={option.value} checked={selected === option.value} disabled={disabled || option.disabled}
        required={required} aria-label={option.label}
        onChange={event => {
          if (value === undefined) setLocalValue(option.value);
          onValueChange?.(option.value, event);
        }} />
      <ColorSwatch color={option.value} aria-hidden="true" />
    </label>)}
  </div>;
});
