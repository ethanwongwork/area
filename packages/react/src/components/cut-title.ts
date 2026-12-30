import type { PointerEvent } from "react";

const given = /* @__PURE__ */ new WeakSet<HTMLElement>();

/**
 * For a row's name that may be cut (DESIGN_SYSTEM.md, "Text that cannot fit"): spread on the element that cuts it, or on the
 * button that holds it. While
 * the pointer is on a name that is cut, its whole text is the browser's own tooltip; one that fits has none, and a title
 * the page gave the name or anything round it stands (system review T-11).
 */
export const cutTitle = {
  onPointerEnter({ currentTarget: name }: PointerEvent<HTMLElement>) {
    if (given.delete(name)) name.removeAttribute("title");
    if (![name, ...name.children].some(part => part.scrollWidth > part.clientWidth) || name.closest("[title]")) return;
    given.add(name);
    name.title = name.textContent?.trim() ?? "";
  },
};
