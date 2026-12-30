// Quiet words on Glass (C7B-03): every surface that takes Glass, with each quiet ink it can hold, over a ground the suite
// paints. A field, an outline or soft Button and a Badge paint their own fill, so their words are not on the glass.
import { createRoot } from "react-dom/client";
import { Badge, Button, Calendar, Card, CardDescription, CardFooter, CardHeader, CardTitle, ColorPicker, CommandPalette, Dialog, Drawer, Field, Input, Link, Menu, MenuItem, MenuLabel, Popover, PopoverBody, PopoverDescription, PopoverFooter, PopoverHeader, PopoverTitle, Titlebar, Toast } from "@area/react";
import "@area/styles/area.css";

const TONES = ["info", "success", "warning", "caution", "danger", "discovery"];
const row = { display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-start", inlineSize: 1152 };
const actions = <><Button size="sm" variant="ghost">Cancel</Button>{TONES.map(t => <Button key={t} size="sm" variant="ghost" tone={t}>{t}</Button>)}</>;

createRoot(document.getElementById("root")).render(<>
  <style>{"body { background: var(--_ground, transparent); } #root { gap: 12px; } *, *::before, *::after { transition: none !important; animation: none !important; }"}</style>
  <div style={row}>
    <div data-words="" data-text="menu"><Menu aria-label="Menu" style={{ inlineSize: 200 }}>
      <MenuLabel>Label</MenuLabel><MenuItem shortcut="⌘D">Item</MenuItem><MenuItem description="A line about it">Item</MenuItem>
      <MenuItem data-hover="" shortcut="⌘H" description="A line about it">Hovered</MenuItem><MenuItem data-selected="" shortcut="⌘S" description="A line about it">Selected</MenuItem><MenuItem tone="danger" shortcut="⌘X">Delete</MenuItem>
    </Menu></div>
    <div data-words="" data-text="popover"><Popover aria-label="Popover" style={{ inlineSize: 260 }}>
      <PopoverHeader><PopoverTitle>Title</PopoverTitle><PopoverDescription>A description</PopoverDescription></PopoverHeader>
      <PopoverBody><Field label="Name" description="A hint" error="An error"><Input placeholder="Placeholder" fullWidth /></Field></PopoverBody>
      <PopoverFooter><Button size="sm" variant="ghost">Cancel</Button><Button size="sm" variant="outline">Save</Button></PopoverFooter>
    </Popover></div>
    <div data-words="" data-text="dialog" style={{ inlineSize: 300 }}><Dialog size="sm" title="Title" description="A description" style={{ inlineSize: "100%" }} footer={<Button variant="ghost">Cancel</Button>}><Link href="#a">A link</Link></Dialog></div>
    <div data-words="" data-text="palette" style={{ inlineSize: 300 }}><CommandPalette inline aria-label="Palette" placeholder="Search" items={[{ id: "a", label: "Item", group: "Group", description: "A line", shortcut: ["⌘", "K"] }, { id: "b", label: "Item two", group: "Group", description: "A line" }]} /></div>
  </div>
  <div style={row}>
    <div data-words="" data-text="card"><Card style={{ inlineSize: 520 }}><CardHeader><CardTitle>Title</CardTitle><CardDescription>A description, and <Link href="#b">a link</Link></CardDescription></CardHeader><CardFooter>{actions}<Badge tone="danger" data-own="">Badge</Badge></CardFooter></Card></div>
    <div data-words="" data-text="toast" style={{ inlineSize: 300 }}><Toast live={false} title="Title">A description</Toast></div>
  </div>
  <div style={row}>
    <div data-words="" data-text="calendar"><Calendar aria-label="Calendar" defaultValue="2026-12-10" /></div>
    <div data-words="" data-text="color picker"><ColorPicker aria-label="Color" defaultValue="#3366cc" /></div>
    <div data-words="" data-text="drawer" style={{ position: "relative", inlineSize: 260, blockSize: 160 }}><Drawer inline title="Title" description="A description">Body</Drawer></div>
    <div data-words="" data-text="titlebar" style={{ inlineSize: 220 }}><Titlebar><span>Title</span></Titlebar></div>
  </div>
</>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
