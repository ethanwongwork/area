// Modal fixture: Dialog, Drawer, Confirm dialog and Command palette, each opened from its own button on a page tall
// enough to scroll, inside a Toaster. Each modal body can raise a toast with an action. window.__log records actions.
//   ?nested   an outer Dialog, Drawer and non-modal Drawer, each holding a Dialog, a Drawer and a Confirm dialog; a
//             Confirm dialog whose action runs until window.__settle(ok) (alone, and inside each)
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Button, Dialog, Drawer, ConfirmDialog, CommandPalette, Input, Toaster, useToaster } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const log = what => () => window.__log.push(what);

function Body({ id }) {
  const toaster = useToaster();
  return <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
    <Input id={`${id}-name`} aria-label="Name" defaultValue="Draft" />
    <Button id={`${id}-toast`} onClick={() => toaster.show({ message: "Saved", actions: <Button id="undo" size="sm" onClick={log("undo")}>Undo</Button> })}>Raise toast</Button>
  </div>;
}
const Footer = ({ id }) => <><Button id={`${id}-cancel`} variant="ghost" onClick={log(`${id}:cancel`)}>Cancel</Button><Button id={`${id}-save`} onClick={log(`${id}:save`)}>Save</Button></>;

function App() {
  const [palette, setPalette] = useState(false);
  return <>
    <Button id="open-dialog-before">Before</Button>
    <Dialog title="Rename" description="Choose a new name." trigger={<Button id="open-dialog">Dialog</Button>} footer={<Footer id="dialog" />}><Body id="dialog" /></Dialog>
    <Drawer title="Details" trigger={<Button id="open-drawer">Drawer</Button>} footer={<Footer id="drawer" />}><Body id="drawer" /></Drawer>
    <ConfirmDialog title="Delete the page?" description="This can't be undone." confirmLabel="Delete" tone="danger" onConfirm={log("confirm:delete")} onCancel={log("confirm:cancel")}
      trigger={<Button id="open-confirm">Confirm</Button>} />
    <Button id="open-palette" onClick={() => setPalette(true)}>Commands</Button>
    <CommandPalette open={palette} onOpenChange={setPalette} label="Commands" items={[
      { id: "export", label: "Export", onSelect: log("cmd:export") },
      { id: "rename", label: "Rename", onSelect: log("cmd:rename") },
    ]} />
    <Button id="after">After</Button>
    <div style={{ blockSize: 2400 }} />
  </>;
}

function Pending({ id }) {
  return <ConfirmDialog title="Delete the page?" confirmLabel="Delete" tone="danger" onCancel={log(`${id}:cancel`)} onOpenChange={open => window.__log.push(`${id}:${open}`)}
    onConfirm={() => new Promise((done, fail) => { window.__settle = ok => ok ? done() : fail(new Error("failed")); })}
    trigger={<Button id={`open-${id}`}>Delete</Button>} />;
}
function Inner({ id }) {
  const said = what => open => window.__log.push(`${id}-${what}:${open}`);
  return <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
    <Input id={`${id}-name`} aria-label="Name" defaultValue="Draft" />
    <Dialog title="Inner dialog" onOpenChange={said("dialog")} trigger={<Button id={`${id}-open-dialog`}>Dialog</Button>}><Input aria-label="Inner" /></Dialog>
    <Drawer title="Inner drawer" side="start" onOpenChange={said("drawer")} trigger={<Button id={`${id}-open-drawer`}>Drawer</Button>}><Input aria-label="Inner" /></Drawer>
    <ConfirmDialog title="Delete?" confirmLabel="Delete" onOpenChange={said("confirm")} trigger={<Button id={`${id}-open-confirm`}>Confirm</Button>} />
    <Pending id={`${id}-pending`} />
  </div>;
}
function Nested() {
  const outer = id => ({ title: `Outer ${id}`, onOpenChange: open => window.__log.push(`${id}:${open}`), trigger: <Button id={`outer-${id}`}>{id}</Button>, children: <Inner id={id} /> });
  return <>
    <Dialog {...outer("dialog")} />
    <Drawer {...outer("drawer")} />
    <Drawer {...outer("side")} modal={false} />
    <Pending id="pending" />
  </>;
}

createRoot(document.getElementById("root")).render(<Toaster>{new URLSearchParams(location.search).has("nested") ? <Nested /> : <App />}</Toaster>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
