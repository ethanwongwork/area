// The owner's picks of 2026-12-28 on floating surfaces, marks and rows: Command palettes (modal, one whose page holds the
// search, inline), non-modal and modal Drawers with a long body, Toasts of every tone, Badges with an avatar, a Table with
// code, a justified Description list and a Nav in a small Panel. ?type= and ?density= set the page's settings.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Avatar, Badge, Button, Code, CommandPalette, Count, DescriptionList, DescriptionListItem, Drawer, Kbd, Nav, NavItem, Panel, Switch, Table, Tag, Toast } from "@area/react";
import "@area/styles/area.css";

const q = new URLSearchParams(location.search);
for (const axis of ["type", "density"]) if (q.get(axis)) document.documentElement.setAttribute(`data-area-${axis}`, q.get(axis));
document.documentElement.dir = q.get("dir") || "ltr";
window.__log = [];
const items = ["Settings", "Search", "Projects"].map(label => ({ id: label, label }));
const step = { id: "theme", label: "Theme", items: [{ id: "light", label: "Light" }] };
const long = Array.from({ length: 90 }, (_, i) => <p key={i}>Body text</p>);

function Palettes() {
  const [open, setOpen] = useState(false);
  const [held, setHeld] = useState(false);
  const [query, setQuery] = useState("");
  window.__palette = setOpen; window.__held = setHeld;
  return <>
    <CommandPalette id="own" items={items} open={open} onOpenChange={setOpen} hotkey="ctrl+y" onQueryChange={text => window.__log.push(`own:${text}`)} />
    <CommandPalette id="held" items={items} open={held} onOpenChange={setHeld} query={query} onQueryChange={setQuery} />
    <div id="outside" onKeyDown={event => { if (event.key === "Escape" && !event.defaultPrevented) window.__log.push("page escape"); }} style={{ inlineSize: 320 }}>
      <CommandPalette id="inline" inline items={[...items, step]} />
    </div>
  </>;
}

createRoot(document.getElementById("root")).render(<>
  <Palettes />
  <Drawer id="side" modal={false} title="Title" trigger={<Button id="side-trigger">Side</Button>} onOpenChange={open => window.__log.push(`side:${open}`)}>{long}</Drawer>
  <Drawer id="modal" title="Title" trigger={<Button id="modal-trigger">Modal</Button>}>{long}</Drawer>
  {["neutral", "info", "success", "warning", "caution", "danger", "discovery"].map(tone => <Toast key={tone} data-tone={tone} tone={tone}>Body text</Toast>)}
  <Toast id="no-icon" tone="danger" icon={null}>Body text</Toast>
  <Toast id="own-icon" tone="danger" icon={<i />}>Body text</Toast>
  {["sm", "md", "lg"].map(size => <Badge key={size} id={`badge-${size}`} as="a" href="#" size={size} avatar={<Avatar fallback="D" />}>David Tee</Badge>)}
  <div style={{ display: "flex", gap: 8 }}>
    {["sm", "md", "lg"].map(size => <Badge key={size} data-mark size={size}>Label</Badge>)}
    {["md", "lg"].map(size => <Tag key={size} data-mark size={size}>Label</Tag>)}
    {["sm", "md"].map(size => <Count key={size} data-mark size={size} variant="soft" count={125} />)}
    {["sm", "md"].map(size => <Kbd key={size} data-mark size={size} keys={["K"]} />)}
  </div>
  {["sm", "md", "lg"].map(size => <Table key={size} data-code size={size}><thead><tr><th scope="col">Name</th><th scope="col">Value</th></tr></thead><tbody>
    <tr><td>Name</td><td>Words</td></tr>
    <tr><td><Code>name</Code></td><td>Words <Code>value</Code></td></tr>
    <tr><td>Name</td><td><span>Words <Code>value</Code></span></td></tr>
    <tr><td>Name</td><td>Words</td></tr>
  </tbody></Table>)}
  <div style={{ inlineSize: 240 }}><DescriptionList id="facts" layout="justified">
    <DescriptionListItem term="A term long enough to wrap over two or three lines">Value</DescriptionListItem>
    <DescriptionListItem term="A term long enough to wrap over two or three lines"><Badge>Active</Badge></DescriptionListItem>
    <DescriptionListItem term="Term">A value long enough to wrap over two or three lines</DescriptionListItem>
    <DescriptionListItem term="Term"><Switch aria-label="Label" /></DescriptionListItem>
  </DescriptionList></div>
  <div style={{ inlineSize: 240 }}><Panel id="panel" size="sm" title="Title"><Nav aria-label="Pages"><NavItem href="#" current>Item one</NavItem></Nav></Panel></div>
</>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
