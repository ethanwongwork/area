// Every control that takes part in a form, with a default the page changes after it is shown (C7C-11: a reset returns to
// the latest default, as the browser's own fields do). One form a family. ?held gives each its value instead.
// window.__set(family, value) changes the default (the value, held); window.__again(family) mounts it afresh.
// window.__cancel stops a reset, in the
// page's own onReset. window.__log holds the families that told a change. ?strict
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AlignmentPicker, BoxField, Calendar, Checkbox, CheckboxGroup, ColorField, ColorPicker, ColorSwatchPicker, Combobox, Composer, CustomSelect, DatePicker, DateRangePicker, Input, NumberField,
  OTPField, PasswordField, Radio, RadioGroup, SearchField, Segmented, Select, Slider, SliderRange, Switch, TagPicker, Textarea, TimeField, ToggleGroup, ToggleGroupItem,
} from "@area/react";
import "@area/styles/area.css";

const query = new URLSearchParams(location.search), held = query.has("held");
window.__log = []; window.__sets = {}; window.__keys = {}; window.__errors = [];
for (const level of ["error", "warn"]) { const own = console[level].bind(console); console[level] = (...args) => { window.__errors.push(args.map(String).join(" ").split("\n")[0]); own(...args); }; }
const abc = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }, { value: "c", label: "Gamma" }], today = "2026-10-01";
const value = (first, draw) => [["value", "defaultValue", "onValueChange"], first, draw], checked = draw => [["checked", "defaultChecked", "onCheckedChange"], false, draw];
const FAMILIES = {
  alignment: value("center", p => <AlignmentPicker label="Align" {...p} />),
  box: value([1, 1, 1, 1], p => <BoxField label="Padding" {...p} />),
  boxLink: [["independent", "defaultIndependent", "onIndependentChange"], false, p => <BoxField label="Margin" {...p} />],
  calendar: value("2026-10-05", p => <Calendar today={today} defaultMonth="2026-10" {...p} />),
  days: value(["2026-10-05"], p => <Calendar selectionMode="multiple" today={today} defaultMonth="2026-10" {...p} />),
  checkbox: [["checked", "defaultChecked", "onChange"], false, p => <Checkbox label="One" {...p} />],
  checkboxes: value(["a"], p => <CheckboxGroup label="Checks" {...p}><Checkbox value="a" label="One" /><Checkbox value="b" label="Two" /></CheckboxGroup>),
  color: value("#112233", p => <ColorField aria-label="Hex" {...p} />),
  colorAlpha: value("#112233FF", p => <ColorField aria-label="Fill" alpha {...p} />),
  picker: value("#112233", p => <ColorPicker label="Fill" alpha={false} {...p} />),
  swatches: value("#e5484d", p => <ColorSwatchPicker label="Swatch" items={[{ value: "#e5484d", label: "Red" }, { value: "#3e63dd", label: "Blue" }]} {...p} />),
  combobox: value("a", p => <Combobox aria-label="Letter" items={abc} {...p} />),
  composer: value("", p => <Composer aria-label="Message" {...p} />),
  custom: value("a", p => <CustomSelect aria-label="Letter" items={abc} {...p} />),
  customs: [["values", "defaultValues", "onValuesChange"], ["a"], p => <CustomSelect multiple aria-label="Letters" items={abc} {...p} />],
  date: value("2026-10-05", p => <DatePicker aria-label="Day" today={today} {...p} />),
  dates: value({ start: "2026-10-05", end: "2026-10-07" }, p => <DateRangePicker aria-label="Days" today={today} {...p} />),
  input: value("one", p => <Input aria-label="Name" {...p} />),
  number: value(5, p => <NumberField aria-label="Count" {...p} />),
  otp: value("12", p => <OTPField aria-label="Code" {...p} />),
  password: value("one", p => <PasswordField aria-label="Password" {...p} />),
  radios: value("a", p => <RadioGroup label="Radios" {...p}><Radio value="a" label="One" /><Radio value="b" label="Two" /></RadioGroup>),
  search: value("one", p => <SearchField aria-label="Search" {...p} />),
  segmented: value("a", p => <Segmented label="View" items={abc} {...p} />),
  select: value("a", p => <Select aria-label="Native" {...p}>{abc.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</Select>),
  slider: value(4, p => <Slider aria-label="Level" max={10} {...p} />),
  range: value([20, 80], p => <SliderRange label="Range" {...p} />),
  switch: checked(p => <Switch label="Sync" {...p} />),
  tags: value(["a"], p => <TagPicker aria-label="Tags" items={abc} {...p} />),
  text: value("one", p => <Textarea aria-label="Notes" {...p} />),
  time: value("09:30", p => <TimeField aria-label="Time" hourCycle={24} {...p} />),
  toggles: value(["a"], p => <ToggleGroup aria-label="Style" {...p}><ToggleGroupItem value="a">Bold</ToggleGroupItem><ToggleGroupItem value="b">Italic</ToggleGroupItem></ToggleGroup>),
};
window.__families = Object.keys(FAMILIES);
function One({ family }) {
  const [[prop, start, change], first, draw] = FAMILIES[family];
  const [now, setNow] = useState(first), [key, setKey] = useState(0);
  window.__sets[family] = setNow; window.__keys[family] = () => setKey(count => count + 1);
  return <form id={family} onSubmit={event => event.preventDefault()} onReset={event => { if (window.__cancel) event.preventDefault(); }} style={{ inlineSize: 320 }}><button type="reset">Reset</button><div key={key}>{draw({ name: "v", [change]: () => window.__log.push(family), [held ? prop : start]: now })}</div></form>;
}
window.__set = (family, next) => window.__sets[family](next);
window.__again = family => window.__keys[family]();
const page = <div style={{ display: "flex", flexWrap: "wrap", gap: 24, padding: 16 }}><style>{"* { animation: none !important }"}</style>{Object.keys(FAMILIES).map(family => <One key={family} family={family} />)}</div>;
createRoot(document.getElementById("root")).render(query.has("strict") ? <StrictMode>{page}</StrictMode> : page);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
