import { useSystemDefault } from "./SystemDefaults.tsx";
import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useId,
  useState,
} from "react";
import type {
  FormEvent,
  HTMLAttributes,
  LabelHTMLAttributes,
  ReactElement,
  ReactNode,
} from "react";
import { FieldControlContext, fieldControlOverrides, isFieldControl, mergeIds } from "./field-context.ts";
import type { FieldControlProps as FieldControlAttributes, FieldControlState } from "./field-context.ts";
import type { VariantProps } from "../variants.ts";
import { fieldVariants, MANIFESTS, cx } from "../variants.ts";

type Div = HTMLAttributes<HTMLDivElement>;
type FieldOrientation = VariantProps<typeof MANIFESTS.field>["orientation"];

interface FieldControlProps extends FieldControlAttributes {
  value?: unknown;
  defaultValue?: unknown;
  maxLength?: number;
  /** A Tooltip, Toggletip, Hover card or Popover around the control holds it here. */
  trigger?: ReactNode;
}

export interface FieldProps extends Div {
  /** The control's visible name. */
  label?: ReactNode;
  /**
   * Beside the label, after it: a Toggletip that explains the setting, or another small action. It sits outside the
   * `<label>`, so its name never joins the control's.
   */
  labelAction?: ReactNode;
  /** Help text under the label, read as the control's description. */
  description?: ReactNode;
  /**
   * A validation message, painted by `validationStatus`. Without a status it is an error (sets
   * `aria-invalid` and `aria-errormessage`); pass `"success"` or `"warning"` for the others.
   * Help text that isn't validation belongs in `description`. `error` remains the shorthand.
   */
  validation?: ReactNode;
  /** How `validation` is painted and announced; an error by default. */
  validationStatus?: "error" | "success" | "warning";
  /** An error message: shorthand for `validation` with the error status. */
  error?: ReactNode;
  /** Marks the field as required and sets it on the control. */
  required?: boolean;
  /** Disables the control and dims the label. */
  disabled?: boolean;
  /** Explicitly overrides the generated control id. */
  htmlFor?: string;
  /**
   * `vertical` (default): the label over the control. `horizontal`: beside it. `auto`: beside it while the control
   * fits the control column at its natural width, under it when it does not, so a row reflows with the panel's width,
   * the type size and the control's content, never with its value.
   */
  orientation?: FieldOrientation;
  /** Visually hides the label while keeping it as the control's accessible name. */
  visuallyHiddenLabel?: boolean;
  /**
   * Shows how many characters the control holds, "12 / 320" against its `maxLength`, at the end of the line under
   * it. A function formats the count. It is read with the control's description, never announced on each key.
   */
  characterCount?: boolean | ((length: number, maxLength?: number) => ReactNode);
  /** @deprecated Use orientation="horizontal". */
  inline?: boolean;
}

function hasContent(value: ReactNode): boolean {
  return value !== null && value !== undefined && value !== false && value !== "";
}

/**
 * Associates one control with its label, help text, and validation message.
 * Area's controls read the field's state from context (`useFieldControl`), also as the trigger of a Tooltip,
 * Toggletip, Hover card or Popover that is the field's child. Any other direct child gets the native `id`,
 * `aria-*`, `required` and `disabled` props by cloning, so it must forward them.
 * Pages with multiple independent React roots must give each root an identifierPrefix.
 */
export const Field = /* @__PURE__ */ forwardRef<HTMLDivElement, FieldProps>(function Field(
  {
    label,
    description,
    validation,
    validationStatus,
    error,
    required,
    disabled,
    labelAction,
    htmlFor,
    orientation,
    visuallyHiddenLabel,
    characterCount,
    inline,
    className,
    children,
    ...rest
  },
  ref,
) {
  orientation = useSystemDefault("field", "orientation", orientation, fieldVariants.manifest.variants.orientation); // the system's default (SystemDefaults) where the use gives none
  const reactId = useId().replace(/:/g, "");
  const childArray = Children.toArray(children);
  const controlIndex = childArray.findIndex(isValidElement);
  const child = controlIndex >= 0
    ? childArray[controlIndex] as ReactElement<FieldControlProps>
    : undefined;
  // An Area control reads the field from context (quality 2026-12-11, A2), also inside an Area overlay's trigger; any
  // other child is cloned, as before.
  const trigger = child && !isFieldControl(child.type) && isValidElement(child.props.trigger)
    ? child.props.trigger as ReactElement<FieldControlProps> : undefined;
  const control = child && isFieldControl(child.type) ? child : trigger && isFieldControl(trigger.type) ? trigger : child;
  const byContext = control !== undefined && isFieldControl(control.type);
  const controlId = htmlFor ?? control?.props.id ?? `area-field-${reactId}`;
  const labelId = `${controlId}-label`;
  const descriptionId = `${controlId}-description`;
  const validationId = `${controlId}-validation`;
  const hasDescription = hasContent(description);
  const resolvedValidation = hasContent(error) ? error : validation;
  const resolvedValidationStatus = hasContent(error) ? "error" : validationStatus ?? (hasContent(validation) ? "error" : undefined);
  const hasValidation = hasContent(resolvedValidation);
  const hasError = hasValidation && resolvedValidationStatus === "error";
  const countId = `${controlId}-count`;
  const lengthOf = (value: unknown) => (value === undefined || value === null ? 0 : String(value).length);
  const [typed, setTyped] = useState<number | null>(null);
  // A controlled value is the truth; otherwise the count follows what is typed, from the default.
  const length = control?.props.value !== undefined ? lengthOf(control.props.value) : typed ?? lengthOf(control?.props.defaultValue);
  const maxLength = control?.props.maxLength;
  const hasCount = Boolean(characterCount) && control !== undefined;

  const state: FieldControlState = {
    id: controlId,
    labelId: hasContent(label) ? labelId : undefined,
    describedBy: mergeIds(
      hasDescription ? descriptionId : undefined,
      hasValidation ? validationId : undefined,
      hasCount ? countId : undefined,
    ),
    errorMessage: hasError ? validationId : undefined,
    invalid: hasError,
    validationStatus: resolvedValidationStatus,
    required,
    disabled,
    onTyped: characterCount ? (event: FormEvent<HTMLElement>) => setTyped(lengthOf((event.target as HTMLInputElement).value)) : undefined,
  };
  // The fallback: a control that doesn't read the context gets the same props on its element.
  if (control && !byContext) childArray[controlIndex] = cloneElement(control, fieldControlOverrides(control.props, state));
  // Only the control's own child reads it: a sibling of the same kind is not this field's control.
  else if (child && byContext) childArray[controlIndex] = <FieldControlContext.Provider key={child.key} value={{ target: control.type, state }}>{child}</FieldControlContext.Provider>;

  const resolvedOrientation = inline ? "horizontal" : orientation;

  return (
    <div
      ref={ref}
      className={fieldVariants({ orientation: resolvedOrientation, inline }, className)}
      {...(disabled ? { "data-disabled": "" } : {})}
      {...rest}
    >
      {hasContent(label) && hasContent(labelAction) ? (
        <span className="area-field__head">
          <label
            id={labelId}
            className={cx("area-field__label", visuallyHiddenLabel && "area-sr-only")}
            htmlFor={controlId}
          >
            {label}
            {required ? <span className="area-field__required" aria-hidden="true">*</span> : null}
          </label>
          {labelAction}
        </span>
      ) : hasContent(label) ? (
        <label
          id={labelId}
          className={cx("area-field__label", visuallyHiddenLabel && "area-sr-only")}
          htmlFor={controlId}
        >
          {label}
          {required ? (
            <span className="area-field__required" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}
      {childArray}
      {hasDescription ? (
        <span id={descriptionId} className="area-field__description">
          {description}
        </span>
      ) : null}
      {hasCount ? (
        <span id={countId} className="area-field__count" data-full={maxLength !== undefined && length >= maxLength ? "" : undefined}>
          {typeof characterCount === "function" ? characterCount(length, maxLength) : maxLength !== undefined ? `${length} / ${maxLength}` : length}
        </span>
      ) : null}
      {hasValidation ? (
        <span id={validationId} className="area-field__validation" data-tone={resolvedValidationStatus ?? "error"}>
          {resolvedValidation}
        </span>
      ) : null}
    </div>
  );
});

export type LabelProps = LabelHTMLAttributes<HTMLLabelElement>;

export const Label = /* @__PURE__ */ forwardRef<HTMLLabelElement, LabelProps>(function Label(
  { className, ...rest },
  ref,
) {
  return <label ref={ref} className={cx("area-field__label", className)} {...rest} />;
});
