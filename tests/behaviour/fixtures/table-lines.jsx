// Table-lines fixture (SF-19, PR-03, PR-06): one table per type and density, a row per control a cell holds, beside a
// cell of words (each starts on a straight stem, so the suite can read its foot). The suite reads where each control's words (or its glyph) stand against the row's words.
import { createRoot } from "react-dom/client";
import { Button, ButtonGroup, Checkbox, Combobox, CustomSelect, DatePicker, Input, NumberField, Radio, SearchField, Select, SplitButton, Switch, Table, TimeField } from "@area/react";
import "@area/styles/area.css";

const ITEMS = [{ value: "one", label: "Text" }, { value: "two", label: "Text two" }];
const Dot = () => <svg viewBox="0 0 16 16"><path d="M0 0h16v16H0z" /></svg>;
const SIZES = ["sm", "md", "lg"];
const each = (name, make) => SIZES.map(size => [`${name} ${size}`, make(size)]);
const ROWS = [
  ["first", "Text"], // the frame's edge halves the first row's rule, so the second is the plain row
  ["words", "Text"],
  ...each("button with an icon", size => <Button size={size} icon={<Dot />}>Text</Button>),
  ...each("group with an icon", size => <ButtonGroup size={size} aria-label="Actions"><Button icon={<Dot />}>Text</Button></ButtonGroup>),
  ...each("input with an icon", size => <Input size={size} leadingIcon={<Dot />} aria-label="Label" defaultValue="Text" />),
  ...each("custom-select with an icon", size => <CustomSelect size={size} icon={<Dot />} aria-label="Label" items={ITEMS} defaultValue="one" />),
  ...each("date-picker with an icon", size => <DatePicker size={size} icon={<Dot />} aria-label="Label" defaultValue="2026-02-23" />),
  ...each("button", size => <Button size={size}>Text</Button>),
  ...each("icon-button", size => <Button size={size} iconOnly icon={<Dot />} aria-label="Add" />),
  ...each("button-group", size => <ButtonGroup size={size} aria-label="Actions"><Button>Text</Button><Button>Text</Button></ButtonGroup>),
  ...each("split-button", size => <SplitButton size={size} menuLabel="More" menu={null}>Text</SplitButton>),
  ...each("input", size => <Input size={size} aria-label="Label" defaultValue="Text" />),
  ...each("search-field", size => <SearchField size={size} aria-label="Label" defaultValue="Text" />),
  ...each("number-field", size => <NumberField size={size} aria-label="Label" defaultValue={12} />),
  ...each("time-field", size => <TimeField size={size} aria-label="Label" defaultValue="11:30" />),
  ...each("select", size => <Select size={size} aria-label="Label" defaultValue="one"><option value="one">Text</option></Select>),
  ...each("custom-select", size => <CustomSelect size={size} aria-label="Label" items={ITEMS} defaultValue="one" />),
  ...each("combobox", size => <Combobox size={size} aria-label="Label" items={ITEMS} defaultValue="one" />),
  ...each("date-picker", size => <DatePicker size={size} aria-label="Label" defaultValue="2026-02-23" />),
  ...["md", "lg"].map(size => [`checkbox ${size}`, <Checkbox size={size} label="Text" />]),
  ["checkbox described", <Checkbox label="Text" description="Description" />],
  ["checkbox bare", <Checkbox aria-label="Select" />],
  ...["md", "lg"].map(size => [`radio ${size}`, <Radio size={size} name={`r-${size}`} value="a" label="Text" />]),
  ["radio bare", <Radio name="bare" value="a" aria-label="Select" />],
  ["input full width", <Input fullWidth aria-label="Label" defaultValue="Text" />],
  ["custom-select full width", <CustomSelect fullWidth aria-label="Label" items={ITEMS} defaultValue="one" />],
  ...each("switch", size => <Switch size={size} label="Text" />),
  ["last", "Text"],
];

createRoot(document.getElementById("root")).render([[12, 28], [13, 32], [15, 32], [16, 36]].map(([type, density]) =>
  <div key={type} data-area-type={type} data-area-density={density} data-case={`${type}/${density}`} style={{ inlineSize: 480, paddingBlock: 16 }}>
    <Table aria-label={`Type ${type}`}><tbody>
      {ROWS.map(([name, control]) => <tr key={name} data-row={name}><td>Text</td><td>{control}</td></tr>)}
    </tbody></Table>
  </div>));
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
