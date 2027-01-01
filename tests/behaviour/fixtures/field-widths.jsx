// The owner's picks of 2026-12-28 on fields: Selects on their own and in a Field, Number fields in a Panel row, an Input
// group's action, Input's loading spinner, a Color field's opacity, a File grid and preview cards. ?type= and ?density= set the page's settings.
import { createRoot } from "react-dom/client";
import { Button, Checkbox, ColorField, CustomSelect, Field, FileGrid, FileGridItem, Input, InputGroup, NumberField, Panel, PanelRow, PanelSection, Select, SettingRow } from "@area/react";
import { SearchIcon } from "@area/icons";
import "@area/styles/area.css";

const q = new URLSearchParams(location.search);
for (const axis of ["type", "density", "theme"]) if (q.get(axis)) document.documentElement.setAttribute(`data-area-${axis}`, q.get(axis));
document.documentElement.dir = q.get("dir") || "ltr";
const labels = ["One", "A much longer option"];
const options = labels.map(label => <option key={label}>{label}</option>);
const items = labels.map(label => ({ value: label, label }));
const number = { variant: "soft", fullWidth: true, unit: "px" };

createRoot(document.getElementById("root")).render(
  <div style={{ background: "var(--area-bg-page)", display: "grid", gap: 8, inlineSize: 400 }}>
    <div style={{ display: "flex", flexDirection: "column" }}>
      <Select id="native" aria-label="Label" defaultValue={labels[0]}>{options}</Select>
      <Select id="native-long" aria-label="Label" defaultValue={labels[1]}>{options}</Select>
      <Select id="native-short" aria-label="Label"><option>One</option></Select>
      <CustomSelect id="custom" aria-label="Label" items={items} defaultValue={labels[0]} />
      <CustomSelect id="custom-long" aria-label="Label" items={items} defaultValue={labels[1]} />
      <CustomSelect id="custom-short" aria-label="Label" items={items.slice(0, 1)} defaultValue={labels[0]} />
    </div>
    <Field label="Label"><Select id="native-field">{options}</Select></Field>
    <Field label="Label"><CustomSelect id="custom-field" items={items} defaultValue={labels[0]} /></Field>
    <div id="rows" style={{ inlineSize: 700 }}>
      <SettingRow label="Label"><Input aria-label="Label" /></SettingRow>
      <SettingRow label="Label"><Select aria-label="Label"><option>One</option></Select></SettingRow>
      <SettingRow label="Label"><CustomSelect aria-label="Label" items={items.slice(0, 1)} defaultValue={labels[0]} /></SettingRow>
    </div>
    <Panel id="panel-rows" aria-label="Panel" style={{ inlineSize: 240 }}><PanelSection heading="Heading">
      <PanelRow label="Label"><Select aria-label="Label"><option>One</option></Select></PanelRow>
      <PanelRow label={["Label", "Label"]}><Select aria-label="Label"><option>One</option></Select><CustomSelect aria-label="Label" items={items.slice(0, 1)} defaultValue={labels[0]} /></PanelRow>
    </PanelSection></Panel>
    <Panel aria-label="Panel" style={{ inlineSize: 240 }}><PanelSection heading="Heading">
      <PanelRow label="Dimensions"><NumberField {...number} id="w" aria-label="Width" scrub="W" defaultValue={320} /><NumberField {...number} id="h" aria-label="Height" scrub="H" defaultValue={240} /></PanelRow>
    </PanelSection></Panel>
    {["sm", "md", "lg"].map(size => <div key={size} data-size={size}>
      <InputGroup size={size} aria-label="Group" style={{ inlineSize: 256 }}><Input aria-label="Value" defaultValue="Value" /><Button variant="ghost">Action</Button></InputGroup>
      <InputGroup size={size} aria-label="Group" style={{ inlineSize: 256 }}><Input aria-label="Value" defaultValue="Value" /><Button variant="ghost" iconOnly icon={<SearchIcon />} aria-label="Search" /></InputGroup>
      <Input size={size} loading aria-label="Loading" />
    </div>)}
    <ColorField id="color" alpha aria-label="Color" defaultValue="#8d4df314" />
    <FileGrid aria-label="Files" defaultValue="one"><FileGridItem value="one" name="One" /><FileGridItem value="two" name="Two" /></FileGrid>
    <div>{["surface", "soft"].map(variant => <Checkbox key={variant} id={variant} variant={variant} layout="preview" label="Label" visual={<span />} />)}</div>
  </div>,
);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
