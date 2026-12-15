// React 18 fixture (quality 2026-12-11, R2): bundled against React 18.3 (harness.mjs, names starting "react18").
// A Menu, a Popover, a Tooltip and a Dialog, each with a trigger that carries the consumer's own ref, and a Skeleton
// whose placeholder content must be inert, and a Context menu, whose light dismiss reaches it through the popover's
// toggle event (React 18 delivers onToggle only from <details>). window.__refs holds what each consumer ref received; window.__warnings
// every console warning or error React gave. RefChurn (fixtures/ref-churn.jsx) holds the merged-ref checks (A3).
import { useEffect, useRef, version } from "react";
import { createRoot } from "react-dom/client";
import { Button, ContextMenu, Dialog, Menu, MenuItem, Popover, Skeleton, Tooltip } from "@area/react";
import "@area/styles/area.css";
import { RefChurn } from "./ref-churn.jsx";

window.__react = version;
window.__warnings = [];
window.__log = [];
for (const level of ["error", "warn"]) {
  const original = console[level].bind(console);
  console[level] = (...args) => { window.__warnings.push(args.map(String).join(" ").split("\n")[0]); original(...args); };
}

function App() {
  const refs = { menu: useRef(null), popover: useRef(null), tooltip: useRef(null), dialog: useRef(null) };
  useEffect(() => { window.__refs = Object.fromEntries(Object.entries(refs).map(([name, ref]) => [name, ref.current?.id ?? null])); }, []);
  return <>
    <div style={{ display: "flex", gap: 24, paddingInlineStart: 200 }}>
      <Menu trigger={<Button id="menu-trigger" ref={refs.menu}>Options</Button>}>
        <MenuItem>Rename</MenuItem>
        <MenuItem>Duplicate</MenuItem>
      </Menu>
      <Popover trigger={<Button id="popover-trigger" ref={refs.popover}>Details</Button>}><p>Body</p></Popover>
      <Tooltip trigger={<Button id="tooltip-trigger" ref={refs.tooltip}>Hover me</Button>}>Tip</Tooltip>
      <Dialog title="Rename" trigger={<Button id="dialog-trigger" ref={refs.dialog}>Dialog</Button>}><Button id="inside">Inside</Button></Dialog>
    </div>
    <Skeleton><Button id="placeholder">Placeholder</Button></Skeleton>
    <Button id="after">After</Button>
    <ContextMenu menuLabel="Page actions" onOpenChange={open => window.__log.push(`context:${open}`)} menu={<MenuItem>Copy</MenuItem>}>
      <div id="context-area" tabIndex={0} style={{ width: 320, height: 80, border: "1px dashed #999" }}>Page</div>
    </ContextMenu>
    <RefChurn />
  </>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
