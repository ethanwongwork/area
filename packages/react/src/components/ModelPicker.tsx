import { forwardRef, useState } from "react";
import type { HTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import { modelPickerVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { Button, type ButtonProps } from "./Button.tsx";
import { Glyph } from "./Glyph.tsx";
import { Menu, MenuItem, MenuLabel, type MenuProps } from "./Menu.tsx";
import { useCloseWhenOff, useOpenState } from "./overlay.ts";
import { NO_ITEMS } from "./shared.ts";

/** The trigger's sizes, Button's axis. */
type TriggerSize = VariantProps<typeof MANIFESTS.button>["size"];

export interface ModelOption {
  value: string;
  label: string;
  /** A muted note under the label ("Leaving on October 14", "Best for code"). */
  description?: ReactNode;
  disabled?: boolean;
}

export interface ModelPickerProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** The models. */
  items?: ModelOption[];
  /** @deprecated Use `items`. */
  models?: ModelOption[];
  /** The chosen model's value, controlled. */
  value?: string;
  /** The model chosen at first, uncontrolled; the first model by default. */
  defaultValue?: string;
  /** Called with the chosen model's value and the press that chose it. */
  onValueChange?: (value: string, event: MouseEvent<HTMLButtonElement>) => void;
  /** Props and a ref for the trigger Button; `ref` and the rest land on the wrapper. */
  triggerProps?: Omit<ButtonProps, "children" | "variant" | "tone" | "size" | "trailingIcon"> & { ref?: Ref<HTMLButtonElement> };
  /** Names the menu and the trigger ("Model"). */
  label?: string;
  /** An optional heading over the rows. */
  heading?: ReactNode;
  /**
   * How hard the model works ("Light", "Medium", "High"): shown muted after the model's name on the trigger ("Opus
   * 5.5 Medium"), chosen in an Effort group under the models.
   */
  efforts?: ModelOption[];
  /** The chosen effort's value, controlled. */
  effort?: string;
  /** The effort chosen at first, uncontrolled; the first effort by default. */
  defaultEffort?: string;
  /** Called with the chosen effort's value and the press that chose it. */
  onEffortChange?: (effort: string, event: MouseEvent<HTMLButtonElement>) => void;
  /** Names the effort group ("Effort"). */
  effortLabel?: string;
  /** The trigger's size, one of Button's. */
  size?: TriggerSize;
  /** Dims the trigger, which then opens nothing and leaves the tab order; an open menu closes. */
  disabled?: boolean;
  /** Whether the menu is open, controlled. */
  open?: boolean;
  /** Whether the menu starts open, uncontrolled; closed by default. */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes, as Menu's. */
  onOpenChange?: MenuProps["onOpenChange"];
}

/**
 * Picks the model a message is sent with, from a ghost trigger in the composer. The menu is
 * Menu's own trigger path (audit G-11): the shared placement engine (flip and shift, opening
 * back across the composer from the trigger's end), Enter, Space and the arrows to open,
 * Escape and Tab to close, and focus back on the trigger after a choice.
 */
export const ModelPicker = /* @__PURE__ */ forwardRef<HTMLDivElement, ModelPickerProps>(function ModelPicker(
  { items, models: legacyModels, value, defaultValue, onValueChange, triggerProps, label = "Model", heading, size = "md",
    efforts, effort: effortProp, defaultEffort, onEffortChange, effortLabel = "Effort", disabled: disabledProp,
    open: openProp, defaultOpen, onOpenChange, className, ...rest }, ref,
) {
  const models = items ?? legacyModels ?? NO_ITEMS;
  const [own, setOwn] = useState(defaultValue ?? models[0]?.value);
  const current = value ?? own;
  const currentModel = models.find(model => model.value === current);

  const choose = (next: string, event: MouseEvent<HTMLButtonElement>) => {
    if (value === undefined) setOwn(next);
    onValueChange?.(next, event);
  };
  const [ownEffort, setOwnEffort] = useState(defaultEffort ?? efforts?.[0]?.value);
  const currentEffort = efforts?.find(option => option.value === (effortProp ?? ownEffort));
  const chooseEffort = (next: string, event: MouseEvent<HTMLButtonElement>) => {
    if (effortProp === undefined) setOwnEffort(next);
    onEffortChange?.(next, event);
  };
  const disabled = disabledProp ?? triggerProps?.disabled;
  const [shownOpen, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  useCloseWhenOff(Boolean(disabled), shownOpen, setOpen);
  return <div ref={ref} className={modelPickerVariants({}, className)} {...rest}>
    <Menu aria-label={label} align="end" open={shownOpen && !disabled} onOpenChange={setOpen}
      trigger={<Button {...triggerProps} disabled={disabled} className={["area-model-picker__trigger", triggerProps?.className].filter(Boolean).join(" ")} variant="ghost" tone="neutral" size={size}
        aria-label={`${label}: ${currentModel?.label ?? ""}${currentEffort ? `, ${currentEffort.label}` : ""}`} trailingIcon={<Glyph name="chevron-down" />}>
        {currentEffort ? <><span className={modelPickerVariants.element("name")}>{currentModel?.label}</span>{" "}<span className={modelPickerVariants.element("effort")}>{currentEffort.label}</span></> : currentModel?.label}
      </Button>}>
      {heading ? <MenuLabel>{heading}</MenuLabel> : null}
      {models.map(model => <MenuItem key={model.value} radio checked={model.value === current}
        description={model.description} disabled={model.disabled} onClick={event => choose(model.value, event)}>{model.label}</MenuItem>)}
      {efforts?.length ? <>
        <MenuLabel>{effortLabel}</MenuLabel>
        {efforts.map(option => <MenuItem key={option.value} radio checked={option.value === currentEffort?.value}
          description={option.description} disabled={option.disabled} onClick={event => chooseEffort(option.value, event)}>{option.label}</MenuItem>)}
      </> : null}
    </Menu>
  </div>;
});
