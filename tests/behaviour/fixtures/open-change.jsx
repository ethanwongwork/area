// Every overlay and picker that opens, for `onOpenChange(open, event)` (K-10). window.__log holds [family, open, event type].
//   ?held      each is controlled by the page (window.__set(family, open) opens or closes it from outside)
//   ?refused   each is controlled and the page refuses every change it is asked for
//   ?later     each is controlled and the page takes a change after 100ms
//   ?strict    in StrictMode   ?rtl   right to left   ?off=disabled|readOnly   the pickers can't open
// window.__unmount(family) takes one away; window.__off(family, { disabled: true }) puts one out of use as it is. The pickers sit in a form (#form); window.__cancel cancels its next reset.
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Button, Combobox, CommandPalette, ConfirmDialog, ContextMenu, CustomSelect, DatePicker, DateRangePicker, Dialog, Drawer, HoverCard, Menu, MenuItem, ModelPicker,
  Popover, SplitButton, TagPicker, TimeField, Toggletip, Tooltip, ZoomControl,
} from "@area/react";
import "@area/styles/area.css";

const query = new URLSearchParams(location.search);
const off = query.get("off") ? { [query.get("off")]: true } : {};
const items = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }];
const trigger = (id, text = id) => <Button id={id}>{text}</Button>;
window.__log = []; window.__sets = {}; window.__drops = {}; window.__offs = {}; window.__errors = [];
window.__set = (family, open) => window.__sets[family](open);
window.__off = (family, props) => window.__offs[family](props);
window.__unmount = family => window.__drops[family]();
for (const level of ["error", "warn"]) { const own = console[level].bind(console); console[level] = (...args) => { window.__errors.push(args.map(String).join(" ").split("\n")[0]); own(...args); }; }

const FAMILIES = {
  popover: p => <Popover {...p} trigger={trigger("popover")} aria-label="Body"><Button>Inside</Button></Popover>,
  menu: p => <Menu {...p} trigger={trigger("menu")}><MenuItem>Rename</MenuItem></Menu>,
  tooltip: p => <Tooltip {...p} trigger={trigger("tooltip")}>Tip</Tooltip>,
  hover: p => <HoverCard {...p} trigger={<a id="hover" href="#hover">Card</a>}>Card</HoverCard>,
  toggletip: p => <Toggletip {...p} id="toggletip" content="A note" />,
  split: p => <SplitButton {...p} id="split" menu={<MenuItem>Draft</MenuItem>}>Save</SplitButton>,
  zoom: p => <ZoomControl {...p} id="zoom" />,
  model: p => <ModelPicker {...p} triggerProps={{ id: "model" }} items={items} />,
  dialog: p => <Dialog {...p} title="Dialog" trigger={trigger("dialog")}><Button>Inside</Button></Dialog>,
  drawer: p => <Drawer {...p} title="Drawer" trigger={trigger("drawer")}><Button>Inside</Button></Drawer>,
  side: p => <Drawer {...p} modal={false} title="Side" trigger={trigger("side")}><Button>Inside</Button></Drawer>,
  confirm: p => <ConfirmDialog {...p} title="Delete?" confirmLabel="Delete" trigger={trigger("confirm")} onConfirm={() => window.__pending ? new Promise(done => { window.__settle = done; }) : undefined} />,
  palette: p => <CommandPalette {...p} hotkey="ctrl+k" items={[{ id: "one", label: "One" }]} />,
  context: p => <ContextMenu {...p} menu={<MenuItem>Copy</MenuItem>}><div id="context" tabIndex={0} style={{ inlineSize: 160, blockSize: 40 }}>Area</div></ContextMenu>,
};
const PICKERS = {
  combobox: p => <Combobox {...p} {...off} id="combobox" aria-label="Combobox" items={items} />,
  select: p => <CustomSelect {...p} {...off} id="select" aria-label="Select" items={items} />,
  tags: p => <TagPicker {...p} {...off} id="tags" aria-label="Tags" items={items} />,
  date: p => <DatePicker {...p} {...off} id="date" aria-label="Date" today="2026-11-11" />,
  range: p => <DateRangePicker {...p} {...off} id="range" aria-label="Range" today="2026-11-11" />,
  time: p => <TimeField {...p} {...off} id="time" aria-label="Time" step={60} />,
};

function One({ family, draw }) {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState(true);
  const [out, setOut] = useState({});
  window.__sets[family] = setOpen; window.__offs[family] = setOut;
  window.__drops[family] = () => setHere(false);
  const onOpenChange = (next, event) => { window.__log.push([family, next, event?.type ?? null]); if (query.has("later")) setTimeout(() => setOpen(next), 100); else if (!query.has("refused")) setOpen(next); };
  return here ? draw({ onOpenChange, ...out, ...(query.has("held") || query.has("refused") || query.has("later") ? { open } : {}) }) : null;
}
const all = set => Object.entries(set).map(([family, draw]) => <div key={family} style={{ minInlineSize: 160 }}><One family={family} draw={draw} /></div>);
const row = { display: "flex", flexWrap: "wrap", gap: 24, padding: 16 };
const page = <div dir={query.has("rtl") ? "rtl" : undefined}>
  <div style={row}>{all(FAMILIES)}</div>
  <form id="form" style={row} onReset={event => { if (window.__cancel) event.preventDefault(); }}>{all(PICKERS)}</form>
  <button id="after" type="button">After</button>
</div>;

createRoot(document.getElementById("root")).render(query.has("strict") ? <StrictMode>{page}</StrictMode> : page);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
