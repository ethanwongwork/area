// Actions fixture (system review 2026-12-22: A6, A7, A9, A12, A13, X-03; D-38, D-39, D-40): the parts of Chip, Split button,
// Zoom control, Copy button and Segmented that only a real pointer, key or layout can show. `?pills` names Button a pill.
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Chip, CopyButton, Segmented, SplitButton, ZoomControl } from "@area/react";
import "@area/styles/area.css";

const icon = <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" stroke="currentColor" /></svg>;
window.__log = [];
const log = what => () => { window.__log.push(what); };
Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => window.__allow ? Promise.resolve() : Promise.reject(new Error("refused")) } });
if (location.search.includes("pills")) document.documentElement.dataset.areaPills = "button";

function Zoom({ id, ...props }) {
  const [zoom, setZoom] = useState(1);
  return <div id={id} data-zoom={zoom}><ZoomControl stepper value={zoom} onValueChange={setZoom} {...props} /></div>;
}

createRoot(document.getElementById("root")).render(
  <div style={{ display: "grid", gap: 40, justifyItems: "start", padding: 40, inlineSize: 700 }}>
    {["sm", "md", "lg"].map(size => <div key={size} id={`chip-${size}`}><Chip kind="input" size={size} onClick={log(`${size} action`)} onDismiss={log(`${size} remove`)}>Label</Chip></div>)}
    <div id="chip-rtl" dir="rtl"><Chip kind="input" onClick={log("rtl action")} onDismiss={log("rtl remove")}>Label</Chip></div>
    <div id="zoom"><Zoom id="zoom-on" /><Zoom id="zoom-disabled" disabled /><Zoom id="zoom-inactive" inactive inactiveText="Reason" /><Zoom id="zoom-loading" loading /></div>
    <div id="copy"><CopyButton value="Text" /></div>
    {["solid", "soft", "outline"].map(variant => <div key={variant} id={`split-${variant}`}><SplitButton variant={variant} loading menu={null}>Action</SplitButton></div>)}
    <div id="split-danger"><SplitButton tone="danger" loading menu={null}>Action</SplitButton></div>
    <div id="split-ghost"><SplitButton variant="ghost" iconOnly icon={icon} menu={null}><b>Tool</b></SplitButton></div>
    <div id="segmented" style={{ inlineSize: 240 }}><Segmented fullWidth iconOnly aria-label="Label" defaultValue="a" options={["a", "b", "c"].map(value => ({ value, label: value, icon }))} /></div>
    <div id="segmented-square"><Segmented iconOnly aria-label="Label" defaultValue="a" options={["a", "b"].map(value => ({ value, label: value, icon }))} /></div>
  </div>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
