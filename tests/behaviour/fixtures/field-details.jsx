// Field and picker details from the system review (2026-12-22), one of each in <div data-case="...">. window.__log records
// changes, commits and submits by name.
import { createRoot } from "react-dom/client";
import { CheckboxGroup, Checkbox, ColorSwatchPicker, EditableText, Field, Input, NumberField, OTPField, Radio, RadioGroup, Select, SettingRow, SettingsGroup, Slider, SliderRange, Switch, TimeField } from "@area/react";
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
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
