// Pickers fixture (interaction audit 2026-12-11, interaction pass 2026-12-15): the loading state of Combobox, Tag picker
// and Custom select (Q5), what their listboxes own (Q14), the IME guards of Custom select's filter and the palette (Q1,
// Q2), right-to-left keys and glyphs (Q11, Q13), Radio group's exposed state (Q9), Number field's Page keys (Q18) and
// OTP field during a composition (Q19). ?loading=0 renders the pickers loaded. window.__log records choices.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Button, Combobox, CommandPalette, CustomSelect, NumberField, OTPField, Radio, RadioGroup, TagPicker } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const opts = list => list.map(label => ({ value: label.toLowerCase().replace(/\s+/g, "-"), label }));
const COLORS = opts(["Amber", "Blue", "Green"]);
const SHADES = [...COLORS, { value: "nihongo", label: "にほんご" }];
const loadingAtFirst = new URLSearchParams(location.search).get("loading") !== "0";

function App() {
  const [loading, setLoading] = useState(loadingAtFirst);
  return <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16, padding: 24 }}>
    <Button id="done" onClick={() => setLoading(false)}>Done</Button>
    <div style={{ display: "flex", gap: 16 }}>
      <Combobox id="cb-load" aria-label="Person" items={[]} loading={loading} emptyText="No people" />
      <TagPicker id="tp-load" aria-label="Labels" items={[]} loading={loading} emptyText="No labels" />
      <CustomSelect id="cs-load" aria-label="Team" items={loading ? [] : COLORS} loading={loading} placeholder="Choose" />
    </div>
    <div style={{ display: "flex", gap: 16 }}>
      <Combobox id="cb" aria-label="Paint" items={COLORS} emptyText="No paints" />
      <TagPicker id="tp" aria-label="Tags" items={COLORS} hint="Select a tag" emptyText="No tags" />
      <CustomSelect id="cs-none" aria-label="Project" items={[]} emptyText="No projects" placeholder="Choose" />
      <CustomSelect id="cs-filter" aria-label="Shade" items={SHADES} filterable onValueChange={v => window.__log.push("cs:" + v)} />
    </div>
    <div dir="rtl" style={{ display: "flex", gap: 16 }}>
      <TagPicker id="tp-rtl" aria-label="Right to left tags" items={COLORS} defaultValue={["amber", "blue", "green"]} />
      <div style={{ inlineSize: 360 }}>
        <CommandPalette inline label="Commands" items={[
          { id: "move", label: "Move", items: [{ id: "up", label: "Up", onSelect: () => window.__log.push("cmd:up") }, { id: "nihongo", label: "にほんご" }] },
          { id: "copy", label: "Copy", onSelect: () => window.__log.push("cmd:copy") },
        ]} />
      </div>
    </div>
    <RadioGroup id="rg" label="Plan" name="plan" required error="Choose a plan">
      <Radio value="one" label="Item one" /><Radio value="two" label="Item two" />
    </RadioGroup>
    <NumberField id="nf" aria-label="Width" defaultValue={20} />
    <OTPField id="otp" aria-label="Code" characters="alphanumeric" length={6} onValueChange={v => window.__log.push("otp:" + v)} />
    <div style={{ blockSize: 400 }} />
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
