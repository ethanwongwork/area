// How often a group renders its items (K-14); count-renders.js counts them by component name in window.__renders. The
// items are the same elements on every render of the page, as they are for a wrapper that passes `children` on, so an
// item renders only when something it reads changed. window.__page() renders the page again; window.__told lists changes.
import "./count-renders.js";
import { useReducer } from "react";
import { createRoot } from "react-dom/client";
import { Accordion, AccordionItem, AssetGrid, AssetGridItem, Checkbox, CheckboxGroup, FileGrid, FileGridItem, PropertyList, PropertyListItem, Radio, RadioGroup, ToggleGroup, ToggleGroupItem } from "@area/react";
import "@area/styles/area.css";

window.__told = [];
const FOUR = ["a", "b", "c", "d"];
const each = draw => FOUR.map(value => draw(value));
const ITEMS = {
  accordion: each(v => <AccordionItem key={v} value={v} heading={v}>Text</AccordionItem>),
  checkboxes: each(v => <Checkbox key={v} value={v} label={v} />),
  radios: each(v => <Radio key={v} value={v} label={v} />),
  toggles: each(v => <ToggleGroupItem key={v} value={v}>{v}</ToggleGroupItem>),
  assets: each(v => <AssetGridItem key={v} value={v} name={v} />),
  files: each(v => <FileGridItem key={v} value={v} name={v} />),
  rows: each(v => <PropertyListItem key={v} label={v}>{v}</PropertyListItem>),
};
const openAsset = value => window.__told.push(["assets", value]), openFile = value => window.__told.push(["files", value]);

function App() {
  const [turn, page] = useReducer(n => n + 1, 0);
  window.__page = page;
  // A new callback each time, as a page's inline one: the group must call this render's.
  const told = group => value => window.__told.push([group, value, turn]);
  return <div data-turn={turn} style={{ inlineSize: 480 }}>
    <Accordion id="accordion" onValueChange={told("accordion")}>{ITEMS.accordion}</Accordion>
    <CheckboxGroup id="checkboxes" label="Checks" defaultValue={[]} onValueChange={told("checkboxes")}>{ITEMS.checkboxes}</CheckboxGroup>
    <RadioGroup id="radios" label="Radios" defaultValue="a" onValueChange={told("radios")}>{ITEMS.radios}</RadioGroup>
    <ToggleGroup id="toggles" aria-label="Style" onValueChange={told("toggles")}>{ITEMS.toggles}</ToggleGroup>
    <AssetGrid id="assets" aria-label="Assets" onOpen={openAsset}>{ITEMS.assets}</AssetGrid>
    <FileGrid id="files" aria-label="Files" onOpen={openFile}>{ITEMS.files}</FileGrid>
    <PropertyList id="rows" label="Rows" onReorder={(from, to) => window.__told.push(["rows", from, to, turn])}>{ITEMS.rows}</PropertyList>
    <button id="after" type="button">After</button>
  </div>;
}
createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
