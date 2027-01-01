// One reset listener per control (PR-15). Two forms, and controls whose value lives in React. window.__calls counts the
// `reset` listeners each form was given and lost. window.__app sets the page's state: `turn` re-renders everything,
// `form` names the date's form, `first` is the search field's default, `shown` takes the controls away. ?strict
import { StrictMode, useReducer } from "react";
import { createRoot } from "react-dom/client";
import { AlignmentPicker, Combobox, CustomSelect, DatePicker, OTPField, Radio, RadioGroup, SearchField, Segmented, SliderRange, Switch, TagPicker, TimeField, ToggleGroup, ToggleGroupItem } from "@area/react";
import "@area/styles/area.css";

window.__calls = { a: { added: 0, removed: 0 }, b: { added: 0, removed: 0 } };
for (const [method, count] of [["addEventListener", "added"], ["removeEventListener", "removed"]]) {
  const own = EventTarget.prototype[method];
  EventTarget.prototype[method] = function (type, ...rest) { if (type === "reset" && this instanceof HTMLFormElement) window.__calls[this.id][count]++; return own.call(this, type, ...rest); };
}
const items = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }];

function App() {
  const [state, set] = useReducer((now, next) => ({ ...now, ...next }), { turn: 0, form: "a", first: "", shown: true });
  window.__app = set;
  return <>
    <form id="a" data-turn={state.turn} onReset={event => { if (window.__cancel) event.preventDefault(); }}>
      {state.shown ? <>
        <SearchField aria-label="Search" name="search" defaultValue={state.first} />
        <Switch label="Sync" name="sync" defaultChecked />
        <SliderRange label="Range" name="range" defaultValue={[20, 80]} />
        <Segmented label="View" name="view" items={items} defaultValue="a" />
        <RadioGroup label="Plan" name="plan" defaultValue="a"><Radio value="a" label="One" /><Radio value="b" label="Two" /></RadioGroup>
        <ToggleGroup aria-label="Style" name="style" defaultValue={["b"]}><ToggleGroupItem value="b">Bold</ToggleGroupItem><ToggleGroupItem value="i">Italic</ToggleGroupItem></ToggleGroup>
        <Combobox aria-label="Combobox" name="combobox" items={items} defaultValue="a" />
        <CustomSelect aria-label="Select" name="select" items={items} defaultValue="a" />
        <TagPicker aria-label="Tags" name="tags" items={items} defaultValue={["a"]} />
        <TimeField aria-label="Time" name="time" defaultValue="09:30" />
        <OTPField aria-label="Code" name="code" defaultValue="12" />
        <AlignmentPicker label="Alignment" name="alignment" />
      </> : null}
    </form>
    <form id="b" />
    {state.shown ? <DatePicker id="date" aria-label="Date" name="date" form={state.form} defaultValue="2026-11-11" today="2026-11-11" /> : null}
  </>;
}

createRoot(document.getElementById("root")).render(new URLSearchParams(location.search).has("strict") ? <StrictMode><App /></StrictMode> : <App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
