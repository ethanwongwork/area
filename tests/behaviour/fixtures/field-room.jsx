// The room fields, sliders and toasts give their parts (system review, C7A-03, 04, 06, 07, 09, 10, 13). Read ?type and
// ?density, and ?dir.
import { createRoot } from "react-dom/client";
import { Checkbox, Field, Slider, SliderRange, Stack, Textarea, Toast, Toggletip } from "@area/react";
import "@area/styles/area.css";

const q = new URLSearchParams(location.search), root = document.documentElement;
for (const axis of ["type", "density", "radius"]) if (q.get(axis)) root.setAttribute(`data-area-${axis}`, q.get(axis));
root.dir = q.get("dir") ?? "ltr";
const SIZES = ["sm", "md", "lg"], VARIANTS = ["rail", "track", "bar"];
const RANGES = { hundred: {}, thousands: { max: 5000, step: 50, defaultValue: [1250, 5000] }, decimals: { max: 1, step: 0.05, defaultValue: [0.25, 0.75] }, negatives: { min: -100 }, wide: { min: -1000, max: 1000, step: 0.5, defaultValue: [-999.5, 999.5] } };
const LONG = "A long description that runs over several lines so its last line is where the count stands";
const Lines = ({ orientation, width, action, size }) => <div data-lines={[orientation, action ? "action" : "plain", size, width].join(" ")} style={{ inlineSize: width }}>
  <Field label="Label" orientation={orientation === "inline" ? undefined : orientation} inline={orientation === "inline"} description={LONG} characterCount labelAction={action ? <Toggletip content="Why" label="Why" /> : undefined}>
    <Textarea size={size} rows={3} maxLength={40} defaultValue="Value" />
  </Field>
</div>;
createRoot(document.getElementById("root")).render(<div style={{ display: "grid", justifyItems: "start", gap: 24, padding: 24 }}>
  {VARIANTS.flatMap(variant => SIZES.flatMap(size => Object.entries(RANGES).map(([name, range]) =>
    <div key={variant + size + name} data-range={`${variant} ${size} ${name}`} style={{ inlineSize: 320 }}><SliderRange aria-label="Range" variant={variant} size={size} {...range} /></div>)))}
  {VARIANTS.flatMap(variant => SIZES.flatMap(size => ["inline", "top", "inside"].flatMap(labelPosition => [undefined, "Label"].map(label =>
    <div key={variant + size + labelPosition + label} data-ends={`${variant} ${size} ${labelPosition} ${label ? "labeled" : "bare"}`} style={{ inlineSize: 240 }}>
      <Slider aria-label="Slider" variant={variant} size={size} labelPosition={labelPosition} label={label} startLabel="Low" endLabel="High" defaultValue={40} /></div>))))}
  {["horizontal", "inline", "auto"].flatMap(orientation => ["sm", "md"].flatMap(size => [false, true].map(action => <Lines key={orientation + size + action} orientation={orientation} size={size} action={action} width={480} />)))}
  <Lines orientation="auto" size="md" width={160} /><Lines orientation="vertical" size="md" width={280} />
  <div id="options" style={{ inlineSize: 480 }}><Field label="Label" orientation="auto"><Stack><Checkbox label="Option one" /><Checkbox label="Option two" /></Stack></Field></div>
  {["horizontal", "both"].map(resize => <div key={resize} style={{ inlineSize: 480 }}><Textarea id={resize} aria-label={resize} resize={resize} rows={3} defaultValue="Value" /></div>)}
  <div style={{ inlineSize: 40 }}><Textarea id="narrow" aria-label="Narrow" resize="both" /></div>
  <div id="title"><Toast title="Saved" tone="success" onDismiss={() => {}} /></div>
  <div id="message"><Toast tone="success" onDismiss={() => {}}>Saved</Toast></div>
  <div id="pair"><Toast title="Saved" tone="success" onDismiss={() => {}}>Your changes are kept</Toast></div>
</div>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
