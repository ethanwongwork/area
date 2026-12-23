// The date pickers' names and typed dates in other languages (system review 2026-12-22, SF-50).
import { createRoot } from "react-dom/client";
import { DatePicker, DateRangePicker, Field } from "@area/react";
import "@area/styles/area.css";

const NUMERIC = { day: "2-digit", month: "2-digit", year: "numeric" };
createRoot(document.getElementById("root")).render(<div style={{ display: "grid", gap: 12, inlineSize: 320 }}>
  <DatePicker id="labelled" aria-label="Start date" defaultValue="2026-10-04" locale="en-US" />
  <Field label="Due date"><DatePicker id="field" defaultValue="2026-10-04" locale="en-US" /></Field>
  <DateRangePicker id="range" aria-label="Trip" defaultValue={{ start: "2026-10-04", end: "2026-10-10" }} locale="en-US" />
  <DatePicker id="empty" aria-label="End date" locale="en-US" />
  <DatePicker id="de" aria-label="Datum" defaultValue="2026-10-04" locale="de" onValueChange={value => window.__changes.push(value)} />
  <DatePicker id="gb" aria-label="Date" defaultValue="2026-10-04" locale="en-GB" formatOptions={NUMERIC} name="gb" onValueChange={value => window.__changes.push(value)} />
</div>);
window.__changes = [];
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
