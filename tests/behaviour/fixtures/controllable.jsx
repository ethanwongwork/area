// Every family on useControllableValue (K-03), each with the props that hold its value. window.__log holds
// [family, value, event type]. ?mode= own (default: the family holds it), held (the page does, taking each change),
// refused (the page holds it and never takes one). ?strict. window.__set(family, value) sets a held one from outside.
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Accordion, AccordionItem, AlignmentPicker, BoxField, Button, Chart, Checkbox, CheckboxGroup, Chip, CodeBlock, ColorSwatchPicker, CommandPalette, Composer, ComposerMic,
  DescriptionList, DescriptionListItem, EditSummary, EditSummaryFile, EditableText, NavGroup, NavItem, OTPField, Pagination, PanelSection, Plan, Queue, Radio, RadioGroup,
  SearchField, Segmented, SliderRange, Step, Switch, Table, TableGroup, Tabs, TagPicker, ToggleGroup, ToggleGroupItem, TreeView,
} from "@area/react";
import "@area/styles/area.css";

const query = new URLSearchParams(location.search), mode = query.get("mode") ?? "own";
const ab = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }];
const data = [{ day: "Mon", one: 1, two: 2 }, { day: "Tue", one: 3, two: 1 }], series = [{ key: "one", label: "One" }, { key: "two", label: "Two" }];
const tree = [{ id: "a", label: "Folder", children: [{ id: "b", label: "File" }] }];
window.__log = []; window.__sets = {}; window.__errors = [];
window.__set = (family, value) => window.__sets[family](value);
for (const level of ["error", "warn"]) { const own = console[level].bind(console); console[level] = (...args) => { window.__errors.push(args.map(String).join(" ").split("\n")[0]); own(...args); }; }

const open = ["open", "defaultOpen", "onOpenChange", false], value = first => ["value", "defaultValue", "onValueChange", first];
const FAMILIES = {
  accordion: [value([]), p => <Accordion {...p}><AccordionItem value="a" heading="One">Text</AccordionItem></Accordion>],
  alignment: [value("center"), p => <AlignmentPicker label="Alignment" {...p} />],
  box: [value([1, 1, 1, 1]), p => <BoxField label="Padding" {...p} />],
  boxLink: [["independent", "defaultIndependent", "onIndependentChange", false], p => <BoxField label="Margin" {...p} />],
  button: [["selected", "defaultSelected", "onSelectedChange", false], p => <Button {...p}>Pin</Button>],
  chartKeys: [["hiddenKeys", "defaultHiddenKeys", "onHiddenKeysChange", []], p => <Chart label="Chart" data={data} series={series} x="day" {...p} />],
  chartView: [["view", "defaultView", "onViewChange", "chart"], p => <Chart label="Views" data={data} series={series} x="day" tableToggle {...p} />],
  checkboxes: [value(["a"]), p => <CheckboxGroup label="Checks" {...p}><Checkbox value="a" label="One" /><Checkbox value="b" label="Two" /></CheckboxGroup>],
  chip: [["selected", "defaultSelected", "onSelectedChange", false], p => <Chip {...p}>Filter</Chip>],
  code: [["value", null, "onValueChange", "js"], p => <CodeBlock languageTabs languages={["js", "css"]} code="a" {...p} />],
  swatches: [value("#e5484d"), p => <ColorSwatchPicker label="Color" items={[{ value: "#e5484d", label: "Red" }, { value: "#3e63dd", label: "Blue" }]} {...p} />],
  palette: [["query", "defaultQuery", "onQueryChange", ""], p => <CommandPalette inline items={[{ id: "x", label: "Xylophone" }, { id: "y", label: "Yard" }]} {...p} />],
  composer: [value(""), p => <Composer aria-label="Message" {...p} />],
  composerGrow: [["expanded", "defaultExpanded", "onExpandedChange", true], p => <Composer aria-label="Long message" expandable {...p} />],
  mic: [["selected", "defaultSelected", "onSelectedChange", false], p => <ComposerMic {...p} />],
  list: [["expanded", "defaultExpanded", "onExpandedChange", false], p => <DescriptionList visibleCount={1} {...p}><DescriptionListItem term="One">1</DescriptionListItem><DescriptionListItem term="Two">2</DescriptionListItem></DescriptionList>],
  file: [open, p => <EditSummary><EditSummaryFile name="a.ts" added={1} diff={<p>Diff</p>} {...p} /></EditSummary>],
  fileCode: [["codeOpen", "defaultCodeOpen", "onCodeOpenChange", false], p => <EditSummary code={<p>Code</p>} {...p}><EditSummaryFile name="b.ts" added={1} /></EditSummary>],
  editable: [value("Name"), p => <EditableText label="Name" activation="click" {...p} />],
  nav: [["open", "defaultOpen", "onOpenChange", true], p => <NavGroup label="Pages" {...p}><NavItem href="#a">One</NavItem></NavGroup>],
  otp: [value(""), p => <OTPField aria-label="Code" {...p} />],
  pagination: [["page", "defaultPage", "onPageChange", 1], p => <Pagination pageCount={5} {...p} />],
  section: [open, p => <PanelSection heading="Layout" collapsible {...p}>Rows</PanelSection>],
  plan: [open, p => <Plan title="Plan" items={[{ id: "a", label: "One", status: "pending" }]} {...p} />],
  queue: [open, p => <Queue items={[{ id: "a", text: "Later" }]} {...p} />],
  radios: [value("a"), p => <RadioGroup label="Radios" {...p}><Radio value="a" label="One" /><Radio value="b" label="Two" /></RadioGroup>],
  search: [value(""), p => <SearchField aria-label="Search" {...p} />],
  segmented: [value("a"), p => <Segmented label="View" name="view" items={ab} {...p} />],
  segmentedPlain: [value("a"), p => <Segmented label="View" items={ab} {...p} />], // no name: it still resets with its form
  range: [value([20, 80]), p => <SliderRange label="Range" {...p} />],
  step: [open, p => <Step verb="Searched" {...p}>Detail</Step>],
  switch: [["checked", "defaultChecked", "onCheckedChange", false], p => <Switch label="Sync" {...p} />],
  table: [["expanded", "defaultExpanded", "onExpandedChange", true], p => <Table><TableGroup heading="Group" colSpan={1} {...p}><tr><td>Cell</td></tr></TableGroup></Table>],
  tabs: [value("a"), p => <Tabs label="Tabs" items={[{ value: "a", label: "One", content: "First" }, { value: "b", label: "Two", content: "Second" }]} {...p} />],
  tags: [value(["a"]), p => <TagPicker aria-label="Tags" items={ab} {...p} />],
  toggles: [value(["a"]), p => <ToggleGroup aria-label="Style" {...p}><ToggleGroupItem value="a">Bold</ToggleGroupItem><ToggleGroupItem value="b">Italic</ToggleGroupItem></ToggleGroup>],
  treeOpen: [["expandedIds", "defaultExpandedIds", "onExpandedChange", []], p => <TreeView aria-label="Files" items={tree} {...p} />],
  treePick: [["selectedIds", "defaultSelectedIds", "onSelectedChange", []], p => <TreeView aria-label="Checks" selectionMode="checkbox" items={tree} {...p} />],
};
window.__families = Object.keys(FAMILIES);
// In a form each (a reset puts back the first value of those that take part in one).
function One({ family }) {
  const [[prop, start, change, first], draw] = FAMILIES[family];
  const [now, setNow] = useState(first);
  window.__sets[family] = setNow;
  const told = (next, event) => { window.__log.push([family, next, event?.type ?? null]); if (mode === "held") setNow(next); };
  return <form id={family} onSubmit={event => event.preventDefault()} style={{ inlineSize: 320 }}>{draw({ [change]: told, ...(mode === "own" ? (start ? { [start]: first } : {}) : { [prop]: now }) })}</form>;
}
// No animation: a cut name fades by its scroll, an animation that never ends, and the harness waits for the ones that run.
const page = <div style={{ display: "flex", flexWrap: "wrap", gap: 24, padding: 16 }}><style>{"* { animation: none !important }"}</style>{Object.keys(FAMILIES).map(family => <One key={family} family={family} />)}</div>;
createRoot(document.getElementById("root")).render(query.has("strict") ? <StrictMode>{page}</StrictMode> : page);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
