// Renders every component @area/react exports, with no props, on whichever React this process resolves, and prints
// one JSON line: { version, results: { Name: { html } | { error } }, warnings: [...], refs: {...} }.
// react18.test.mjs runs it twice, once on the workspace's React 19 and once on 18.3 (through hooks.mjs).
import { createElement as h, forwardRef, version } from "react";
import { renderToString } from "react-dom/server";

const warnings = [];
for (const level of ["error", "warn"]) console[level] = (...args) => warnings.push(args.map(String).join(" ").split("\n")[0]);

const Area = await import("../../packages/react/dist/modules/index.js");
const { childRef, inertProp, popoverTargetProp } = await import("../../packages/react/dist/modules/components/react-versions.js");

// A component is a PascalCase export that React can render: a function, or a forwardRef / memo object.
const isComponent = (name, value) => /^[A-Z][a-z]/.test(name) && (typeof value === "function" || (value && typeof value === "object" && "$$typeof" in value));
const render = element => { try { return { html: renderToString(element) }; } catch (error) { return { error: String(error?.message ?? error).split("\n")[0] }; } };

const results = {};
for (const [name, value] of Object.entries(Area).sort(([a], [b]) => a.localeCompare(b))) if (isComponent(name, value)) results[name] = render(h(value));

const RouterLink = forwardRef(function RouterLink(props, ref) { return h("a", { "data-router": "", ...props, ref }); });
// The trigger families, with a trigger that carries the consumer's own ref (the R2 case), and the modal ones.
const { Button, Popover, Menu, MenuItem, Tooltip, Toggletip, HoverCard, Dialog, Drawer, Skeleton, LinkProvider, NavItem, Link, BreadcrumbLink } = Area;
const trigger = () => h(Button, { ref: () => {} }, "Open");
const cases = {
  "Popover+trigger": h(Popover, { trigger: trigger(), defaultOpen: true }, "Body"),
  "Menu+trigger": h(Menu, { trigger: trigger(), defaultOpen: true }, h(MenuItem, null, "Rename")),
  "Tooltip+trigger": h(Tooltip, { trigger: trigger(), content: "Tip" }),
  "Toggletip+trigger": h(Toggletip, { trigger: trigger(), content: "Tip" }),
  "HoverCard+trigger": h(HoverCard, { trigger: h("a", { href: "#", ref: () => {} }, "Link") }, "Card"),
  "Dialog+trigger": h(Dialog, { title: "Rename", trigger: trigger() }, "Body"),
  "Drawer+trigger": h(Drawer, { title: "Details", trigger: trigger() }, "Body"),
  "Skeleton+children": h(Skeleton, null, h("button", null, "Action")),
  // A router's link through LinkProvider (A1), with the consumer's ref; the external Link stays <a>.
  "LinkProvider+router": h(LinkProvider, { component: RouterLink },
    h(NavItem, { href: "/home", ref: () => {} }, "Home"), h(BreadcrumbLink, { href: "/projects" }, "Projects"),
    h(Link, { href: "https://example.com", external: true }, "Help")),
};
for (const [name, element] of Object.entries(cases)) results[name] = render(element);

// The helpers themselves, on this major: the ref comes back from an element and from a forwardRef element.
const ref = { current: null };
const refs = {
  dom: childRef(h("button", { ref })) === ref,
  component: childRef(h(Button, { ref })) === ref,
  none: childRef(h("button")) === undefined,
  inert: JSON.stringify(inertProp()),
  inertOff: JSON.stringify(inertProp(false)),
  popoverTarget: JSON.stringify(popoverTargetProp("menu")),
};
process.stdout.write(JSON.stringify({ version, results, warnings, refs }) + "\n");
