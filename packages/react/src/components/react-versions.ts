/**
 * React 18.3 and 19 are both declared peers (package.json). Where the two majors differ, the difference lives here,
 * one helper per kind, so a family never branches on the version itself (quality 2026-12-11, R2). Each helper writes
 * the form the running major understands without a development warning. The toggle event, the fourth difference,
 * is `useToggleEvent` in overlay.ts, since it is a hook. tests/react18 renders every export on 18.
 */
import { version } from "react";
import type { ReactElement, Ref } from "react";

/** True on React 18: refs live on `element.ref`, and `inert` and `popoverTarget` are attributes it doesn't know. */
export const REACT_18 = Number.parseInt(version, 10) < 19;

type WarningGetter = (() => unknown) & { isReactWarning?: boolean };
const warns = (target: object, key: string) =>
  Boolean((Object.getOwnPropertyDescriptor(target, key)?.get as WarningGetter | undefined)?.isReactWarning);

/**
 * The ref a consumer put on an element: `element.ref` on 18, `element.props.ref` on 19. Each major's development
 * build guards the other's place with a getter that warns, so the one without that getter is read (Radix Slot's
 * `getElementRef`). Production builds have no getters: the two places are tried in turn.
 */
export function childRef<T = unknown>(element: ReactElement): Ref<T> | undefined {
  const props = (element.props ?? {}) as { ref?: Ref<T> };
  const legacy = element as unknown as { ref?: Ref<T> };
  if (warns(props, "ref")) return legacy.ref ?? undefined; // 18 in development
  if (warns(element, "ref")) return props.ref; // 19 in development
  return props.ref ?? legacy.ref ?? undefined;
}

/**
 * `inert` as a JSX prop. 19 knows it as a boolean. 18 doesn't: `true` warns and is dropped, so on 18 the attribute
 * is written as present (`""`) or left out. Spread it: `<div {...inertProp()}>`.
 */
export function inertProp(on = true): { inert?: boolean } {
  if (!on) return {};
  return (REACT_18 ? { inert: "" } : { inert: true }) as { inert?: boolean };
}

/**
 * A button's `popovertarget`. 19 knows the property `popoverTarget`; 18 doesn't, and warns about the camel-cased
 * name, so on 18 it is written as the lowercase attribute, which 18 passes through. Spread it on the button, or into
 * a `cloneElement` config.
 */
export function popoverTargetProp(id: string | undefined): { popoverTarget?: string } {
  if (id === undefined) return {};
  return (REACT_18 ? { popovertarget: id } : { popoverTarget: id }) as { popoverTarget?: string };
}
