// Anchored surfaces (system review 2026-12-22, SF-43, SF-44): triggers in the window's corners, triggers inside a scroller
// on a page that scrolls, and popovers with a close, a field, or more content than the window.
import { createRoot } from "react-dom/client";
import { Button, ColorField, ColorPicker, Combobox, CustomSelect, DatePicker, HoverCard, Input, Menu, MenuItem, Popover, PopoverBody, PopoverClose, PopoverDescription, PopoverHeader, PopoverTitle, SplitButton, TagPicker, Toggletip, Tooltip } from "@area/react";
import "@area/styles/area.css";

const options = ["One", "Two", "Three"].map(label => ({ value: label.toLowerCase(), label: `Option ${label.toLowerCase()}` }));
const Corner = ({ at, children }) => <div style={{ position: "fixed", ...at }}>{children}</div>;
const Note = props => <Popover arrow {...props}><PopoverHeader><PopoverTitle>Title</PopoverTitle><PopoverDescription>A description long enough to be wide.</PopoverDescription></PopoverHeader></Popover>;

function App() {
  const view = new URLSearchParams(location.search).get("view");
  if (view === "corners") return <>
    <Corner at={{ left: 8, top: 8 }}><Note trigger={<Button id="c1">A</Button>} /></Corner>
    <Corner at={{ right: 8, top: 8 }}><Note trigger={<Button id="c2">B</Button>} /></Corner>
    <Corner at={{ left: 8, bottom: 8 }}><Note side="top" trigger={<Button id="c3">C</Button>} /></Corner>
    <Corner at={{ left: 8, top: 60 }}><Note side="right" trigger={<Button id="c4">D</Button>} /></Corner>
    <Corner at={{ left: 500, top: 300 }}><Note trigger={<Button id="c5">Centre</Button>} /></Corner>
    <Corner at={{ left: 8, top: 400 }}><Tooltip arrow trigger={<Button id="t1">E</Button>}>A tooltip far wider than its trigger</Tooltip></Corner>
    <Corner at={{ right: 8, top: 400 }}><div dir="rtl"><Tooltip arrow trigger={<Button id="t2">F</Button>}>A tooltip far wider than its trigger</Tooltip></div></Corner>
    <Corner at={{ left: 500, top: 500 }}><Popover id="tall" arrow trigger={<Button id="c6">Tall</Button>}>{Array.from({ length: 60 }, (_, i) => <p key={i}>Line {i + 1}</p>)}<Button id="tall-end">Last</Button></Popover></Corner>
  </>;
  if (view === "focus") return <>
    <Popover trigger={<Button id="f1">Rename</Button>}><PopoverHeader><PopoverTitle>Rename</PopoverTitle><PopoverClose /></PopoverHeader><PopoverBody><Input id="name-field" aria-label="Name" /></PopoverBody></Popover>
    <Popover trigger={<Button id="f2">Note</Button>}><PopoverHeader><PopoverTitle>Note</PopoverTitle><PopoverClose /></PopoverHeader><PopoverBody>Only words.</PopoverBody></Popover>
    <Popover trigger={<Button id="f3">Loose</Button>}><PopoverHeader><PopoverTitle>Loose</PopoverTitle><PopoverClose /></PopoverHeader><Input id="loose-field" aria-label="Name" /></Popover>
    <Menu id="hosted" aria-label="Hosted" tabIndex={-1}>{["New file", "New folder", "Open", "Rename"].map(name => <MenuItem key={name}>{name}</MenuItem>)}</Menu>
  </>;
  if (view === "draft") return <Popover trigger={<Button id="d1">Color</Button>}><PopoverBody>
    <ColorPicker label="Fill" variant="plain" defaultValue="#3366FF" />
    <ColorField id="field" aria-label="Border" defaultValue="#3366FF" />
  </PopoverBody></Popover>;
  return <div id="scroller" style={{ inlineSize: 500, blockSize: 500, overflow: "auto", border: "1px solid #ccc" }}>
    <div id="stack" style={{ display: "grid", gap: 8, justifyItems: "start", padding: 8 }}>
      <Menu trigger={<Button id="menu">Menu</Button>}><MenuItem>One</MenuItem><MenuItem>Two</MenuItem></Menu>
      <Popover trigger={<Button id="popover">Popover</Button>}><PopoverBody><Input aria-label="Name" /></PopoverBody></Popover>
      <CustomSelect id="select" aria-label="Select" items={options} defaultValue="one" />
      <Combobox id="combobox" aria-label="Combobox" options={options} />
      <TagPicker id="tags" aria-label="Tags" options={options} />
      <DatePicker id="date" aria-label="Date" defaultValue="2026-10-05" />
      <SplitButton id="split" menuLabel="More" menu={<MenuItem>One</MenuItem>}>Save</SplitButton>
      <Toggletip id="toggletip" content="A note" />
      <HoverCard trigger={<a id="hovercard" href="#x">Link</a>}>A card</HoverCard>
    </div>
    <div style={{ blockSize: 1600 }} />
  </div>;
}

createRoot(document.getElementById("root")).render(<><App /><div style={{ blockSize: 1600 }} /></>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
