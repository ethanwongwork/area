// The families that draw more from their value than the value itself (typed text, a time's parts, a hue), and the
// fields whose own value moved onto useControllableValue (C7C-01 to C7C-10, C7C-12). One form a family. window.__log holds
// [family, value, event type]. ?mode= own | held | refused, as controllable.jsx; ?strict. window.__set(family, value)
// sets a held value from outside, or an own one's default; window.__more(family, props) gives it more props.
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { AlignmentPicker, ColorField, ColorPicker, ColorSwatchPicker, Combobox, Composer, DatePicker, NumberField, OTPField, PasswordField, Slider, TimeField } from "@area/react";
import "@area/styles/area.css";

const query = new URLSearchParams(location.search), mode = query.get("mode") ?? "own";
window.__log = []; window.__sets = {}; window.__extra = {}; window.__errors = [];
for (const level of ["error", "warn"]) { const own = console[level].bind(console); console[level] = (...args) => { window.__errors.push(args.map(String).join(" ").split("\n")[0]); own(...args); }; }
const items = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }, { value: "c", label: "Gamma" }];
const FAMILIES = {
  combobox: ["a", p => <Combobox aria-label="Letter" items={items} {...p} />],
  custom: ["a", p => <Combobox aria-label="Any" items={items} allowsCustomValue {...p} />],
  time: ["09:30", p => <TimeField aria-label="Time" hourCycle={24} step={30} {...p} />],
  picker: ["#112233", p => <ColorPicker label="Fill" alpha={false} {...p} />],
  rgb: ["#112233", p => <ColorPicker label="Ink" alpha={false} model="rgb" views={["sliders"]} {...p} />],
  gamut: [{ l: 0.6, c: 0.1, h: 200 }, ({ value, defaultValue, onValueChange, name, ...p }) => <ColorPicker label="Exact" gamut={{ lightness: [0.3, 0.9], chroma: 0.2 }} name={name} onOklchChange={onValueChange}
    {...(value ? { oklch: value } : {})} {...(defaultValue ? { defaultOklch: defaultValue } : {})} {...p} />],
  color: ["#112233", p => <ColorField aria-label="Hex" {...p} />],
  date: ["2026-10-05", p => <DatePicker aria-label="Day" today="2026-10-01" {...p} />],
  number: [5, p => <NumberField aria-label="Count" scrub="N" onValueCommit={value => window.__log.push(["commit", value, null])} {...p} />],
  slider: [4, p => <Slider aria-label="Level" max={10} {...p} />],
  slow: [40, p => <Slider aria-label="Fine" max={100} {...p} />],
  password: [false, ({ value, defaultValue, onValueChange, ...p }) => <PasswordField aria-label="Password" defaultValue="secret" onVisibleChange={onValueChange}
    {...(mode === "own" ? { defaultVisible: defaultValue } : { visible: value })} {...p} />],
  alignment: ["center", p => <AlignmentPicker label="Align" {...p} />],
  swatches: ["#e5484d", p => <ColorSwatchPicker label="Swatch" items={[{ value: "#e5484d", label: "Red" }, { value: "#3e63dd", label: "Blue" }]} {...p} />],
  composer: ["", p => <Composer aria-label="Message" {...p} />],
  otp: ["12", p => <OTPField aria-label="Code" {...p} />],
};
function One({ family }) {
  const [first, draw] = FAMILIES[family];
  const [now, setNow] = useState(first), [extra, setExtra] = useState({});
  window.__sets[family] = setNow; window.__extra[family] = setExtra;
  const told = (next, event) => { window.__log.push([family, next, event?.type ?? null]); if (mode === "held") setNow(next); };
  return <form id={family} onSubmit={event => event.preventDefault()} style={{ inlineSize: 320 }}>
    {draw({ name: "v", onValueChange: told, ...(mode === "own" ? { defaultValue: now } : { value: now }), ...extra })}</form>;
}
window.__set = (family, value) => window.__sets[family](value);
window.__more = (family, props) => window.__extra[family](props);
const page = <div style={{ display: "flex", flexWrap: "wrap", gap: 24, padding: 16 }}><style>{"* { animation: none !important }"}</style>{Object.keys(FAMILIES).map(family => <One key={family} family={family} />)}</div>;
createRoot(document.getElementById("root")).render(query.has("strict") ? <StrictMode>{page}</StrictMode> : page);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
