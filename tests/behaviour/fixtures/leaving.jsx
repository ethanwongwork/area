// Leaving what is open, and choosing again (system review phase 5, C5A-22, C5A-27, C5A-28).
import { createRoot } from "react-dom/client";
import { Button, Combobox, ContextMenu, CustomSelect, DatePicker, DateRangePicker, Menu, MenuItem, Popover, SplitButton, TagPicker, TimeField, ZoomControl } from "@area/react";
import "@area/styles/area.css";

window.__calls = [];
const items = ["Alpha", "Beta", "Delta"].map(label => ({ value: label.toLowerCase(), label }));
const names = <><MenuItem>Beta</MenuItem><MenuItem>Bold</MenuItem><MenuItem>Delta</MenuItem></>;
function App() {
  return <div style={{ display: "grid", justifyItems: "start", gap: 12, padding: 24, blockSize: 900, alignContent: "start" }}>
    <div id="zoom"><ZoomControl /></div>
    <div id="time"><TimeField aria-label="Time" step={30} defaultValue="09:00" /></div>
    <div id="split"><SplitButton menuLabel="More" menu={names}>Save</SplitButton></div>
    <div id="filter"><CustomSelect aria-label="Filtered" items={items} filterable defaultValue="alpha" /></div>
    <div id="date"><DatePicker aria-label="Date" /></div>
    <div id="range"><DateRangePicker aria-label="Range" /></div>
    <div id="menu"><Menu trigger={<Button>Menu</Button>}>{names}</Menu></div>
    <div id="popover"><Popover trigger={<Button>Popover</Button>}><input aria-label="Input" /></Popover></div>
    <div id="select"><CustomSelect aria-label="Select" items={items} defaultValue="alpha" onValueChange={value => window.__calls.push(value)} /></div>
    <div id="combo"><Combobox aria-label="Combobox" items={items} defaultValue="alpha" onValueChange={value => window.__calls.push(value)} /></div>
    <div id="tags"><TagPicker aria-label="Tags" items={items} /></div>
    <ContextMenu menu={names}><button id="context" type="button">Area</button></ContextMenu>
    <button id="other" type="button">Other</button>
  </div>;
}
createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
