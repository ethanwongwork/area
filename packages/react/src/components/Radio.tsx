import { useSystemDefault } from "./SystemDefaults.tsx";
import { useFormReset, useHeldCheck } from "./form-value.tsx";
import { useMergedRefs } from "./merge-refs.ts";
import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useMemo,
  useRef,
} from "react";
import { useControllableValue } from "./controllable-value.ts";
import type { FieldsetHTMLAttributes, ChangeEvent, ReactNode } from "react";
import { MANIFESTS, radioGroupVariants, radioVariants } from "../variants.ts";
import type { VariantProps } from "../variants.ts";
import type { ChoiceProps } from "./choice.ts";
interface RadioGroupContextValue {
  /** The form the fieldset names, which the browser never hands its inputs. */
  form?: string;
  name?: string;
  value?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}

const RadioGroupContext = /* @__PURE__ */ createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "children" | "onChange"> {
  /** `vertical` (default): one option under another. `horizontal`: in a row that wraps. */
  orientation?: VariantProps<typeof MANIFESTS.radioGroup>["orientation"];
  /** Visible group label. Renders the native fieldset legend. */
  label: ReactNode;
  /** Help text under the legend, read as the group's description. */
  description?: ReactNode;
  /** The Radios. */
  children: ReactNode;
  /** An error message under the options; it marks the group invalid. */
  error?: ReactNode;
  /** Validation message for an otherwise valid group (a hint once chosen), as Checkbox group's. */
  validation?: ReactNode;
  /** Semantic status for a non-error validation message: `success` or `warning`, as Checkbox group's. */
  validationStatus?: "success" | "warning";
  /** Shared native radio name. Generated when omitted, so the options always form one native
   * group (one Tab stop, arrow keys, form submission). An individual Radio name takes precedence. */
  name?: string;
  /** Controlled selected value. */
  value?: string;
  /** Initial selected value for uncontrolled use. */
  defaultValue?: string;
  /**
   * Shows a value that isn't chosen here (a past answer in a conversation, a setting set elsewhere): the chosen
   * option keeps its paint, its dot and a card's selected edge and tint, the pointer paints nothing, and the group
   * ignores changes. The group becomes a radiogroup with `aria-readonly`, named by its legend.
   */
  readOnly?: boolean;
  /**
   * A form cannot submit without an option chosen: each radio is natively `required`, so the browser's own check and
   * message apply, and the group announces `aria-required`.
   */
  required?: boolean;
  /** Called with the chosen option's value and the change event. */
  onValueChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
}

export const RadioGroup = /* @__PURE__ */ forwardRef<HTMLFieldSetElement, RadioGroupProps>(function RadioGroup(
  { children, label, description, error, validation, validationStatus, name, value, defaultValue, onValueChange, orientation, readOnly, required, className, disabled,
    "aria-describedby": describedBy, ...rest },
  ref,
) {
  const [selectedValue, setSelectedValue, putSelectedValue] = useControllableValue(value, defaultValue, onValueChange);
  const root = useRef<HTMLFieldSetElement | null>(null);
  const mergedRef = useMergedRefs(root, ref);
  const descriptionId = useId();
  const errorId = useId();
  const generatedName = useId();
  const groupName = name ?? generatedName;
  const validationMessage = error ?? validation;
  const status = error ? "error" : validationStatus;
  const resolvedDescription = [describedBy, description ? descriptionId : undefined, validationMessage ? errorId : undefined].filter(Boolean).join(" ") || undefined;
  const legendId = useId();
  // The radios render when what they read changes, not each time the page does (K-14): a choice calls this render's setter.
  const choose = useRef<((event: ChangeEvent<HTMLInputElement>) => void) | null>(null);
  choose.current = event => { if (!readOnly) setSelectedValue(event.target.value, event); };
  const form = rest.form;
  const context = useMemo<RadioGroupContextValue>(() => ({
    name: groupName, value: selectedValue, disabled, readOnly, required, onChange: event => choose.current!(event), form,
  }), [groupName, selectedValue, disabled, readOnly, required, form]);

  // A form reset returns an uncontrolled group to its default, as Switch and Slider do
  // (audit C-9); the radios are controlled by the group, so the native reset alone can't.
  useFormReset(root, () => putSelectedValue(defaultValue));

  return (
    <fieldset
      ref={mergedRef}
      className={radioGroupVariants({ orientation }, className)}
      disabled={disabled}
      // A radiogroup (APG), named by its legend, so its error, requirement and read-only state are announced on entering
      // it: `aria-invalid` and `aria-required` aren't supported on a fieldset's group role (Q9).
      role="radiogroup"
      aria-readonly={readOnly || undefined}
      // Named by its legend, unless the use names it itself.
      aria-labelledby={rest["aria-label"] === undefined ? legendId : undefined}
      aria-describedby={resolvedDescription}
      aria-invalid={error ? true : undefined}
      aria-required={required || undefined}
      {...(error ? { "data-invalid": "" } : {})}
      {...(status === "success" ? { "data-success": "" } : {})}
      {...(status === "warning" ? { "data-warning": "" } : {})}
      {...(readOnly ? { "data-read-only": "" } : {})}
      {...rest}
    >
      <legend className="area-radio-group__legend" id={legendId}>{label}</legend>
      {description ? <span className="area-radio-group__description" id={descriptionId}>{description}</span> : null}
      <div className="area-radio-group__options">
        <RadioGroupContext.Provider value={context}>
          {children}
        </RadioGroupContext.Provider>
      </div>
      {validationMessage ? <span className="area-radio-group__validation" id={errorId}>{validationMessage}</span> : null}
    </fieldset>
  );
});

export const Radio = /* @__PURE__ */ forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { variant, layout, size, label, description, caption, leadingVisual, meta, className, disabled, name, value, checked, defaultChecked, onChange, "aria-describedby": describedBy, ...rest },
  ref,
) {
  // The system's defaults (SystemDefaults) where the use gives none.
  size = useSystemDefault("radio", "size", size, radioVariants.manifest.variants.size);
  const group = useContext(RadioGroupContext);
  const descriptionId = useId();
  const resolvedDisabled = disabled ?? group?.disabled;
  const resolvedName = name ?? group?.name;
  const resolvedChecked = checked ?? (group?.value !== undefined && value !== undefined ? group.value === value : undefined);
  const control = useRef<HTMLInputElement | null>(null);
  const setControl = useMergedRefs(control, ref);
  useHeldCheck(control, resolvedChecked, defaultChecked);
  const resolvedCaption = caption ?? description;
  const resolvedDescription = resolvedCaption ? [describedBy, descriptionId].filter(Boolean).join(" ") : describedBy;
  // Named by its title (and its meta), not by the whole label: the description was in the name and read again as the
  // description (SF-34, as Switch). A name of the caller's own stays.
  const titled = label && resolvedCaption && !rest["aria-label"] ? [`${descriptionId}-title`, meta != null ? `${descriptionId}-meta` : null].filter(Boolean).join(" ") : undefined;
  const change = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    group?.onChange?.(event);
  };

  return (
    <label className={radioVariants({ variant: variant === "card" ? "surface" : variant, layout: variant ? layout : undefined, size }, className)} {...(resolvedDisabled ? { "data-disabled": "" } : {})}
      {...(group?.readOnly ? { "data-read-only": "" } : {})}>
      <input
        ref={setControl}
        type="radio"
        className="area-radio__control"
        disabled={resolvedDisabled}
        required={group?.required || undefined}
        name={resolvedName}
        value={value}
        checked={resolvedChecked}
        defaultChecked={resolvedChecked === undefined ? defaultChecked : undefined}
        aria-labelledby={titled}
        aria-describedby={resolvedDescription}
        onChange={change}
        form={group?.form}
        {...rest}
      />
      {leadingVisual ? <span className="area-radio__visual" aria-hidden="true">{leadingVisual}</span> : null}
      {label || resolvedCaption ? (
        <span className="area-choice-label">
          {label ? <span id={titled ? `${descriptionId}-title` : undefined} className="area-choice-label__title">{label}</span> : null}
          {resolvedCaption ? <span className="area-choice-label__description" id={descriptionId}>{resolvedCaption}</span> : null}
        </span>
      ) : null}
      {meta != null ? <span id={titled ? `${descriptionId}-meta` : undefined} className="area-radio__meta">{meta}</span> : null}
    </label>
  );
});

export type RadioProps = Omit<ChoiceProps, "size"> & {
  /** A contained, full-width option: `surface` (an edge) or `soft` (a fill, the chosen one darker), as Checkbox. */
  variant?: VariantProps<typeof MANIFESTS.radio>["variant"] | /** @deprecated Use `surface`. */ "card";
  /** Card layout: `row`, `list` (the control first), `tile`, `preview`, `thumbnail`, `media` or `media-row`, as Checkbox. */
  layout?: VariantProps<typeof MANIFESTS.radio>["layout"];
  /** A short value at the option's end, as Checkbox. */
  meta?: ReactNode;
  /** Decorative context beside the text. The visible label must still name the option. */
  leadingVisual?: ReactNode;
  /** Alias for description, as Checkbox. */
  caption?: ReactNode;
  /** The circle and its row: `md` (default), its size from the type, or `lg`, the touch row. */
  size?: VariantProps<typeof MANIFESTS.radio>["size"];
};
