import { useSystemDefault } from "./SystemDefaults.tsx";
import { fieldControl, useFieldControl } from "./field-context.ts";
import { forwardRef, useContext, useRef } from "react";
import { useLayoutEffect } from "./layout-effect.ts";
import { useMergedRefs } from "./merge-refs.ts";
import { ToolbarSize } from "./toolbar-context.ts";
import { InputGroupContext } from "./input-group-context.ts";
import type { SelectHTMLAttributes, ChangeEvent } from "react";
import { MANIFESTS, selectVariants } from "../variants.ts";
import type { VariantProps } from "../variants.ts";
/* --- Select / Textarea ---------------------------------------------------- */

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size" | "multiple"> {
  /** `soft` is the flat filled field, shared with Input, Textarea and NumberField. */
  variant?: VariantProps<typeof MANIFESTS.select>["variant"];
  /** The field's height and type: `md` (default), `sm` or `lg`. */
  size?: VariantProps<typeof MANIFESTS.select>["size"];
  /** Stretch to the available inline size. On its own a Select is as wide as its longest option; in a Field, a Setting row or a Panel row, a contained 16rem. */
  fullWidth?: boolean;
  /** Internal Field-to-Select validation bridge; plain HTML uses the matching data attribute. */
  "data-validation-status"?: "error" | "success" | "warning";
  /** Semantic validation paint. `invalid` remains the compatibility alias for `error`. */
  validationStatus?: "error" | "success" | "warning";
  /** Paints the field as an error and sets `aria-invalid`; the same as `validationStatus="error"`. */
  invalid?: boolean;
  /** Called with the chosen option's value and the change event, after native `onChange`. */
  onValueChange?: (value: string, event: ChangeEvent<HTMLSelectElement>) => void;
}

export const Select = /* @__PURE__ */ fieldControl(/* @__PURE__ */ forwardRef<HTMLSelectElement, SelectProps>(function Select(
  props,
  ref,
) {
  // A Field around it passes its id, description and state by context (field-context.ts).
  let {
    variant,
    size: sizeProp,
    fullWidth,
    validationStatus: validationStatusProp,
    invalid,
    disabled: disabledProp,
    onChange,
    onValueChange,
    className,
    "aria-invalid": ariaInvalid,
    "data-validation-status": fieldValidationStatus,
    ...rest
  } = useFieldControl(Select, props);
  variant = useSystemDefault("select", "variant", variant, selectVariants.manifest.variants.variant); // the system's default (SystemDefaults) where the use gives none
  // In a Toolbar, a Select without its own size takes the bar's tier (audit A-7).
  const toolbarSize = useContext(ToolbarSize);
  const size = sizeProp ?? toolbarSize;
  // Inside an InputGroup, the group's Field state reaches the control (audit B-14).
  const group = useContext(InputGroupContext);
  const disabled = disabledProp ?? group.disabled;
  const validationStatus = validationStatusProp ?? group.validationStatus;
  const invalidState = validationStatus === "error" || invalid || (ariaInvalid !== undefined && ariaInvalid !== false && ariaInvalid !== "false");
  const resolvedValidationStatus = invalidState ? "error" : validationStatus ?? fieldValidationStatus;

  // On its own the field is as wide as its longest option (P3-04; select.css, "The sizer"): the browser's styled select
  // measures only the chosen one, so the labels it holds are written where the CSS can measure them, before it paints.
  const select = useRef<HTMLSelectElement>(null);
  const refs = useMergedRefs(select, ref);
  useLayoutEffect(() => {
    const node = select.current;
    if (!node) return;
    const options = Array.from(node.options);
    node.dataset.sizer = options.map(option => option.label).join("\n");
    // A form reset sets the browser's select to its options' own `selected`, which React leaves at the first default. They
    // follow the value held, else the latest default (C7C-11); what is chosen now stays.
    const back = rest.value ?? rest.defaultValue, chosen = node.selectedIndex;
    if (back === undefined || options.every(option => option.defaultSelected === (option.value === String(back)))) return;
    for (const option of options) option.defaultSelected = option.value === String(back);
    node.selectedIndex = chosen;
  });

  return (
    <select
      ref={refs}
      className={selectVariants({ variant, size, fullWidth }, className)}
      disabled={disabled}
      aria-invalid={invalidState ? true : ariaInvalid}
      data-invalid={invalidState ? "" : undefined}
      data-success={resolvedValidationStatus === "success" ? "" : undefined}
      data-warning={resolvedValidationStatus === "warning" ? "" : undefined}
      {...rest}
      onChange={onChange || onValueChange ? (event: ChangeEvent<HTMLSelectElement>) => {
        onChange?.(event);
        if (!event.defaultPrevented) onValueChange?.(event.target.value, event);
      } : undefined}
    />
  );
}));

