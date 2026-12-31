// A Dialog, a Drawer or a Confirm dialog holding one of every popup a press outside
// closes (C7B-09). window.__log records each open change as [what, open]. ?family= dialog | drawer | confirm. ?shown adds a list
// the page opens, with focus elsewhere.
import { createRoot } from "react-dom/client";
import {
  Button, Combobox, ConfirmDialog, ContextMenu, CustomSelect, DatePicker, DateRangePicker, Dialog, Drawer, HoverCard, Input, Menu, MenuItem, Popover, PopoverBody, Select, TagPicker, TimeField, Toggletip, Tooltip,
} from "@area/react";
import "@area/styles/area.css";

const query = new URLSearchParams(location.search);
window.__log = [];
const told = what => open => window.__log.push([what, open]);
const items = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }], today = "2026-10-01";
const Body = () => <div style={{ display: "grid", gap: 8, gridTemplateColumns: "1fr 1fr" }}>
  <Input id="first" aria-label="First" />
  <Popover onOpenChange={told("popover")} trigger={<Button id="popover">Popover</Button>}><PopoverBody><Input aria-label="Inside" /></PopoverBody></Popover>
  <Menu onOpenChange={told("menu")} trigger={<Button id="menu">Menu</Button>}><MenuItem>One</MenuItem></Menu>
  <ContextMenu onOpenChange={told("context")} menu={<MenuItem>Copy</MenuItem>} menuLabel="Actions"><div id="context" tabIndex={0}>Area</div></ContextMenu>
  <CustomSelect id="custom" aria-label="Custom" items={items} onOpenChange={told("custom")} />
  <CustomSelect id="filter" aria-label="Filter" items={items} filterable onOpenChange={told("filter")} />
  <Combobox id="combobox" aria-label="Combobox" items={items} onOpenChange={told("combobox")} />
  <TagPicker id="tags" aria-label="Tags" items={items} onOpenChange={told("tags")} />
  <DatePicker id="date" aria-label="Date" today={today} onOpenChange={told("date")} />
  <DateRangePicker id="dates" aria-label="Dates" today={today} onOpenChange={told("dates")} />
  <div id="time"><TimeField aria-label="Time" defaultValue="09:30" hourCycle={24} step={60} onOpenChange={told("time")} /></div>
  <Toggletip id="note" content="Why" label="Why" onOpenChange={told("note")} />
  <Select id="native" aria-label="Native"><option>One</option><option>Two</option></Select>
  <Tooltip delay={0} trigger={<Button id="tip">Tip</Button>}>Words</Tooltip>
  <HoverCard trigger={<a id="card" href="#card">Card</a>}>Preview</HoverCard>
  {query.has("shown") ? <Combobox id="shown" aria-label="Shown" items={items} defaultOpen onOpenChange={told("shown")} /> : null}
</div>;
const family = query.get("family") ?? "dialog";
const props = { title: "Details", trigger: <Button id="open">Open</Button>, onOpenChange: told("modal"), children: <Body /> };
createRoot(document.getElementById("root")).render(family === "drawer" ? <Drawer {...props} side="end" /> : family === "confirm" ? <ConfirmDialog {...props} confirmLabel="Delete" /> : <Dialog {...props} size="lg" />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
