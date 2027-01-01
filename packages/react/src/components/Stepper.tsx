// Stepper: where a person is in a flow of steps, on Timeline's geometry: numbered markers, a check once done, joined
// by Timeline's line. Spec: docs/specs/stepper.md.
import { Children, cloneElement, forwardRef, isValidElement, useCallback, useId, useRef, useState } from "react";
import type { HTMLAttributes, LiHTMLAttributes, ReactElement, ReactNode } from "react";
import { stepperVariants, stepperStepVariants, type VariantProps, MANIFESTS } from "../variants.ts";
import { Glyph } from "./Glyph.tsx";
import { useLayoutEffect } from "./layout-effect.ts";
import { useMergedRefs } from "./merge-refs.ts";
import { useRoom } from "./room.ts";

/** The shared status words (Governance § 4, 2026-11-07): complete, current, pending, error. `upcoming` and `invalid` are
 * deprecated aliases of pending and error, kept for one release. */
export type StepStatus = NonNullable<VariantProps<typeof MANIFESTS.stepperStep>["status"]> | /** @deprecated use "pending" */ "upcoming" | /** @deprecated use "error" */ "invalid";
type SharedStatus = Exclude<StepStatus, "upcoming" | "invalid">;
const shared = (status: StepStatus): SharedStatus => status === "upcoming" ? "pending" : status === "invalid" ? "error" : status;

export interface StepperProps extends Omit<HTMLAttributes<HTMLOListElement>, "onSelect"> {
  /** The current step's index, from 0. Steps before it are complete, steps after it are still to come. */
  current: number;
  /** `horizontal` (default): the steps in a row, or one under another while the row has no room for them. `vertical`: one
   * under another, each step's content beside its line. */
  orientation?: VariantProps<typeof MANIFESTS.stepper>["orientation"];
  /**
   * Makes steps buttons that go to them, called with the step's index: complete steps by default, so a person can go
   * back but not skip ahead; with `nonLinear`, every step but the current one.
   */
  onStepSelect?: (index: number) => void;
  /** With `onStepSelect`, every step but the current one is a button, so steps can be taken in any order. */
  nonLinear?: boolean;
  /** Words that follow each title for assistive tech, by status. */
  statusLabels?: Partial<Record<StepStatus, string>>;
}

export interface StepperStepProps extends Omit<LiHTMLAttributes<HTMLLIElement>, "title"> {
  /** The step's name. */
  title: ReactNode;
  /** A muted line under the title. */
  description?: ReactNode;
  /**
   * What the step holds, under its text and in line with its title, the line running on beside it: the open step's
   * sub-steps or settings, opened in place. Keep it to the step that is open; a person reads the others by their
   * titles.
   */
  children?: ReactNode;
  /** Overrides the status the step's place gives it, for a step with a problem (`error`). */
  status?: StepStatus;
  /** The step can't be pressed, even where `onStepSelect` makes the others buttons. */
  disabled?: boolean;
}

const STATUS_LABELS: Record<SharedStatus, string> = { complete: "completed", current: "current step", pending: "not started", error: "has a problem" };

type Injected = { index?: number; placed?: SharedStatus; current?: boolean; select?: (() => void) | undefined; statusLabel?: string };

/**
 * An ordered list of steps (`ol`, named by `aria-label`), the current one `aria-current="step"` (ARIA 1.2's token
 * for step indicators). Status has no ARIA state of its own, so each title is followed by a hidden word
 * ("completed", "current step", "not started"); the markers are hidden.
 */
export const Stepper = /* @__PURE__ */ forwardRef<HTMLOListElement, StepperProps>(function Stepper(
  { current, orientation, onStepSelect, nonLinear, statusLabels, className, children, ...rest },
  ref,
) {
  const given = statusLabels ?? {};
  const labels: Record<SharedStatus, string> = { ...STATUS_LABELS, ...given,
    pending: given.pending ?? given.upcoming ?? STATUS_LABELS.pending, error: given.error ?? given.invalid ?? STATUS_LABELS.error };
  const steps = Children.toArray(children).filter(isValidElement) as ReactElement<StepperStepProps & Injected>[];
  // In a row the steps need their longest words side by side; without that room they stand one under another (room.ts, SF-28).
  const root = useRef<HTMLOListElement>(null);
  const merged = useMergedRefs(ref, root);
  const stacked = useRoom(root, node => node.scrollWidth > node.clientWidth + 1 || [...node.querySelectorAll<HTMLElement>(".area-stepper-step__title")].some(title => title.getClientRects().length > 0 && title.offsetHeight > 2.5 * parseFloat(getComputedStyle(title).lineHeight)), orientation === "vertical" ? 0 : 1, String(steps.length)) > 0;
  return (
    <ol ref={merged} className={stepperVariants({ orientation: stacked ? "vertical" : orientation }, className)} {...rest}>
      {steps.map((step, index) => {
        const placed: SharedStatus = index < current ? "complete" : index === current ? "current" : "pending";
        const status = step.props.status ? shared(step.props.status) : placed;
        const reachable = onStepSelect && !step.props.disabled && index !== current && (nonLinear || index < current);
        return cloneElement(step, {
          key: step.key ?? index,
          index,
          placed: status,
          current: index === current,
          statusLabel: labels[status],
          select: reachable ? () => onStepSelect(index) : undefined,
        });
      })}
    </ol>
  );
});

export const StepperStep = /* @__PURE__ */ forwardRef<HTMLLIElement, StepperStepProps>(function StepperStep(props, ref) {
  const { title, description, status: _status, disabled, index = 0, placed = "pending", current = placed === "current", select, statusLabel, className, children, ...rest } = props as StepperStepProps & Injected;
  // Taking a step makes it current, and the current step is not a button, so the button that held focus goes. Focus
  // stays on the step: its body takes it (tabindex -1 until it loses it), and Tab goes on from there.
  const body = useRef<HTMLSpanElement>(null);
  const lost = useRef(false);
  const held = useRef<HTMLButtonElement | null>(null);
  const button = useCallback((node: HTMLButtonElement | null) => {
    if (!node && held.current && held.current.ownerDocument.activeElement === held.current) lost.current = true;
    held.current = node;
  }, []);
  useLayoutEffect(() => {
    if (!lost.current) return;
    lost.current = false;
    const el = body.current, active = el?.ownerDocument.activeElement;
    if (!el || (active && active !== el.ownerDocument.body)) return;
    el.tabIndex = -1;
    el.addEventListener("blur", () => el.removeAttribute("tabindex"), { once: true });
    el.focus({ preventScroll: true });
  });
  // A step that becomes a button, or stops being one, gets a new marker, which has no color to fade from. It is told the
  // status it had for its first paint (stepper.css, @starting-style), so it fades as a kept marker does (C7B-12).
  const pressable = Boolean(select);
  const mark = useRef<HTMLSpanElement>(null);
  const [was, setWas] = useState<{ placed: SharedStatus; pressable: boolean; from?: SharedStatus }>({ placed, pressable });
  if (was.placed !== placed || was.pressable !== pressable) setWas({ placed, pressable, from: was.pressable !== pressable && was.placed !== placed ? was.placed : undefined });
  useLayoutEffect(() => {
    if (!was.from || !mark.current) return;
    void getComputedStyle(mark.current).backgroundColor; // starts the fade
    setWas({ placed: was.placed, pressable: was.pressable });
  }, [was]);
  // The hidden status word is an absolutely positioned box, which the browser's name computation reads as a block, so a
  // name from content puts a space before its comma ("Item one , completed"). A plain-text title names the button
  // directly instead (interaction pass, 2026-12-15); its description, which the name then leaves out, describes it.
  const named = select && statusLabel && (typeof title === "string" || typeof title === "number") ? `${title}, ${statusLabel}` : undefined;
  const uid = useId();
  const described = named && description ? `${uid}-description` : undefined;
  const marker = (
    <span ref={mark} className="area-stepper-step__marker" data-from={was.from} aria-hidden="true">
      {placed === "complete" ? <Glyph name="check" size={12} /> : placed === "error" ? "!" : index + 1}
    </span>
  );
  const text = (
    <span className="area-stepper-step__text">
      <span className="area-stepper-step__title">
        {title}
        {statusLabel ? <span className="area-sr-only">{`, ${statusLabel}`}</span> : null}
      </span>
      {description ? <span id={described} className="area-stepper-step__description">{description}</span> : null}
    </span>
  );
  return (
    <li
      ref={ref}
      className={stepperStepVariants({ status: placed }, className)}
      // The step the person is on keeps aria-current="step" even when its status is error.
      aria-current={current ? "step" : undefined}
      {...(disabled ? { "data-disabled": "" } : {})}
      {...rest}
    >
      {select ? (
        <button ref={button} type="button" className="area-stepper-step__button" aria-label={named} aria-describedby={described} onClick={select}>{marker}{text}</button>
      ) : (
        <span ref={body} className="area-stepper-step__body">{marker}{text}</span>
      )}
      {children != null && children !== false ? <div className="area-stepper-step__content">{children}</div> : null}
    </li>
  );
});
