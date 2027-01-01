// Materials fixture (C7B-01, -02, -04 to -07, RV3-01, RV3-02, GLOW-STROKE): every filled Button in every state, the other parts with a solid fill, and
// the overlays, on the page ground. The suite sets the material and the theme on <html>.
import { createRoot } from "react-dom/client";
import { Badge, Button, Checkbox, Chip, CommandPalette, CustomSelect, DatePicker, Dialog, Drawer, Menu, MenuItem, Popover, PopoverBody, Progress, Radio, Segmented, Slider, Switch, Tag, Toolbar, ToolbarItem } from "@area/react";
import "@area/styles/area.css";

const TONES = ["neutral", "danger", "warning", "caution", "success", "info", "discovery"];
const VARIANTS = ["solid", "outline", "soft", "ghost"];
const STATES = { loading: { loading: true }, inactive: { inactive: true }, disabled: { disabled: true }, open: { "aria-expanded": "true", "aria-haspopup": "menu" }, selected: { selected: true } };
const row = { display: "flex", flexWrap: "wrap", gap: 12, inlineSize: 1100 };
const list = [{ value: "a", label: "Item one" }, { value: "b", label: "Item two" }];

createRoot(document.getElementById("root")).render(<>
  <style>{"body { background-color: var(--area-bg-page); } #root { gap: 12px; } *, *::before, *::after { transition: none !important; animation: none !important; }"}</style>
  <div style={row}>
    {VARIANTS.flatMap(v => TONES.map(t => <Button key={v + t} size="sm" data-text={`${v} ${t}`} data-force="" variant={v} tone={t}>Button</Button>))}
    {VARIANTS.flatMap(v => Object.entries(STATES).flatMap(([state, props]) => ["neutral", "danger", "caution"].map(t =>
      <Button key={v + state + t} size="sm" data-text={`${v} ${t} ${state}`} data-off={state === "inactive" || state === "disabled" ? "" : undefined} data-force="" variant={v} tone={t} {...props}>Button</Button>)))}
    {TONES.map(t => <span key={t} data-text={`badge ${t}`}><Badge variant="solid" tone={t}>Badge</Badge></span>)}
    <span data-text="tag"><Tag>Tag</Tag></span>
    {[["white", "accent"], ["black", "caution"], ["white", "accent", "soft"], ["white", "accent", "outline"], ["white", "danger", "ghost"], ["white", "accent", "solid", true]].map(([ink, tone, variant, disabled]) => <span key={ink + variant + disabled} data-over="" style={{ background: `var(--area-${tone}-solid)`, color: ink, padding: 4 }}><Button size="sm" overColor variant={variant} disabled={disabled} data-text={`over ${ink}${variant ? ` ${variant}` : ""}${disabled ? " disabled" : ""}`} data-off={disabled ? "" : undefined} data-force="">Button</Button></span>)}
    <Chip data-text="chip selected" data-force="" selected>Chip</Chip>
    <span data-text="segmented"><Segmented aria-label="Segmented" defaultValue="a" items={list} /></span>
  </div>
  <div style={row}>
    <Checkbox aria-label="Checkbox" defaultChecked /><Radio aria-label="Radio" name="r" defaultChecked /><Switch aria-label="Switch" defaultChecked />
    <div style={{ inlineSize: 160 }}><Progress label="Progress" value={60} /></div>
    <div style={{ inlineSize: 160 }}><Slider aria-label="Slider" defaultValue={60} /></div>
    <div data-edge="toolbar"><Toolbar variant="surface" aria-label="Toolbar"><ToolbarItem><Button variant="ghost">Bold</Button></ToolbarItem><ToolbarItem><Button variant="ghost">Italic</Button></ToolbarItem></Toolbar></div>
  </div>
  <div style={{ ...row, alignItems: "flex-start" }}>
    <div data-edge="menu"><Menu aria-label="Menu" style={{ inlineSize: 180 }}>{["one", "two", "three", "four"].map(n => <MenuItem key={n} data-item={n}>Item {n}</MenuItem>)}</Menu></div>
    <div data-edge="popover"><Popover aria-label="Popover"><PopoverBody>Body</PopoverBody></Popover></div>
    <div data-edge="dialog" style={{ inlineSize: 200 }}><Dialog size="sm" title="Title" style={{ inlineSize: "100%" }}>Body</Dialog></div>
    <div data-edge="palette" style={{ inlineSize: 200 }}><CommandPalette inline aria-label="Palette" items={[{ id: "a", label: "Item one" }]} /></div>
    <div data-edge="drawer" style={{ position: "relative", inlineSize: 200, blockSize: 140 }}><Drawer inline title="Title">Body</Drawer></div>
    <CustomSelect id="select" aria-label="Select" defaultValue="a" items={list} />
    <DatePicker id="date" aria-label="Date" defaultValue="2026-12-10" />
  </div>
</>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
