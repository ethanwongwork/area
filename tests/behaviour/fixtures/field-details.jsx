// Field and picker details from the system review (2026-12-22), one of each in <div data-case="...">. window.__log records
// changes, commits and submits by name.
import { createRoot } from "react-dom/client";
import { CheckboxGroup, Checkbox, ColorPicker, ColorSwatchPicker, EditableText, Field, Input, NumberField, OTPField, Panel, PanelSection, Segmented, Button, Radio, RadioGroup, Select, SettingRow, SettingsGroup, Slider, SliderRange, Switch, TimeField, Toggletip } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const log = name => value => window.__log.push([name, value]);
const Case = ({ name, width = 300, children }) => <div data-case={name} style={{ inlineSize: width }}>{children}</div>;
const colors = Array.from({ length: 9 }, (_, i) => ({ value: `hsl(${i * 40} 80% 60%)`, label: `Color ${i + 1}` }));

function App() {
  return <div style={{ display: "grid", gap: 24, padding: 40 }}>
    <Case name="scrub"><NumberField aria-label="Width" scrub defaultValue={100} onValueChange={log("scrub")} onValueCommit={log("scrub-commit")} /></Case>
    <Case name="code"><form id="code" onSubmit={event => { event.preventDefault(); window.__log.push(["submit", new FormData(event.currentTarget).get("code")]); }}>
      <OTPField name="code" required aria-label="Code" /><button>Submit</button></form></Case>
    <Case name="time"><Field label="Time"><TimeField hourCycle={12} locale="ko-KR" defaultValue="09:30" onValueChange={log("time")} /></Field><Field label="Name"><Input /></Field></Case>
    <Case name="swatches" width={140}><ColorSwatchPicker label="Color" items={colors} defaultValue={colors[0].value} onValueChange={log("swatch")} /></Case>
    <Case name="row" width={520}><SettingsGroup>
      <SettingRow label="Label"><Slider aria-label="Slider" /></SettingRow>
      <SettingRow label="Label"><SliderRange aria-label="Range" /></SettingRow>
      <SettingRow label="Label"><Select aria-label="Select"><option>Option one</option></Select></SettingRow>
    </SettingsGroup></Case>
    <Case name="invalid">
      <Slider aria-label="Slider" aria-invalid defaultValue={40} /><Slider aria-label="Slider" aria-invalid disabled defaultValue={40} />
      <SliderRange aria-label="Range" aria-invalid /><Switch label="Off" aria-invalid /><Switch label="On" aria-invalid defaultChecked />
      <CheckboxGroup label="Label" error="Error message"><Checkbox label="Option one" /></CheckboxGroup>
      <RadioGroup label="Label" name="r" error="Error message"><Radio name="r" value="a" label="Option one" /></RadioGroup>
      <Input aria-label="Input" invalid />
    </Case>
    <Case name="named"><EditableText aria-label="Layer name" defaultValue="Title" /></Case>
    <Case name="tracks"><ColorPicker defaultValue="#3e63dd" /></Case>
    {/* A label that carries a mark, and what stands over the fields' column in a Panel's heading (system pass 2026-12-23). */}
    <Case name="panel"><Panel aria-label="Inspector" width={300}>
      <PanelSection heading="Page" actions={<Segmented size="sm" aria-label="View" defaultValue="a" options={[{ value: "a", label: "Grid" }, { value: "b", label: "List" }]} />}>
        <Field orientation="horizontal" label={<span style={{ display: "flex", alignItems: "center", gap: 6 }}><svg width="16" height="16" aria-hidden="true"><rect width="16" height="16" /></svg>Shade</span>} labelAction={<Toggletip content="Why" label="Why" />}><Input id="column" size="sm" fullWidth /></Field>
        <Field orientation="horizontal" label="Typography" labelAction={<Toggletip content="Why" label="Why" />}><Input size="sm" fullWidth /></Field>
      </PanelSection>
      <PanelSection heading="Ghost" actions={<Button size="sm" variant="ghost" iconOnly icon={<svg width="16" height="16" aria-hidden="true" />} aria-label="Add" />}>Body</PanelSection>
      <PanelSection heading="Edge" actions={<Button size="sm" variant="outline">Add</Button>}>Body</PanelSection>
    </Panel></Case>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
