// Shared by fixtures/refs.jsx (React 19) and fixtures/react18.jsx (React 18.3): Area parts whose own ref is merged with
// the consumer's (quality 2026-12-11, A3, merge-refs.ts). Each consumer ref is a stable callback that counts what it
// receives in window.__refCalls; #rerender re-renders the parts with nothing changed, which must not detach and
// re-attach any ref. The Checkbox is indeterminate, so its DOM property must survive a re-render, and a render after a click puts it back.
import { useCallback, useState } from "react";
import { Button, Checkbox, Menu, MenuItem, Nav, NavItem, Popover, SearchField, Tooltip } from "@area/react";

window.__refCalls = {};
const useCounted = name => useCallback(node => {
  const calls = (window.__refCalls[name] ??= { node: 0, null: 0 });
  calls[node ? "node" : "null"]++;
}, [name]);

export function RefChurn() {
  const [renders, setRenders] = useState(0);
  return <section id="ref-churn" data-renders={renders} style={{ display: "flex", gap: 16, alignItems: "center", padding: 16 }}>
    <Button id="rerender" onClick={() => setRenders(n => n + 1)}>Action</Button>
    <Checkbox id="churn-checkbox" ref={useCounted("checkbox")} label="Label" indeterminate />
    <SearchField ref={useCounted("search")} aria-label="Search" />
    <Nav ref={useCounted("nav")} aria-label="Label"><NavItem href="#a">Item</NavItem></Nav>
    <Popover ref={useCounted("popover-surface")} trigger={<Button ref={useCounted("popover-trigger")}>Details</Button>}><p>Body</p></Popover>
    <Menu trigger={<Button ref={useCounted("menu-trigger")}>Options</Button>}><MenuItem>Rename</MenuItem></Menu>
    <Tooltip trigger={<Button ref={useCounted("tooltip-trigger")}>Hover me</Button>}>Tip</Tooltip>
  </section>;
}
