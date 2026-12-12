// Focus reset fixture (audit S1, 2026-12-11): the page's own elements beside Area's. Area's reset takes the browser's
// focus ring off only the elements Area rings itself, so the plain button and links here keep theirs, a link placed in
// an Area Card's body (the page's own content) keeps it too, and every focusable part of the families in #area shows
// Area's ring alone.
import { createRoot } from "react-dom/client";
import {
  Theme, Button, InputAction, Input, NumberField, Chip, Nav, NavItem, Segmented, ToggleGroup, ToggleGroupItem, Breadcrumb,
  BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage, ColorSwatchPicker, Tag, Badge, Checkbox,
  Switch, Radio, RadioGroup, Tabs, Pagination, Slider, TreeView, Calendar, Alert, Link, Card, CardContent, Menu, MenuItem,
} from "@area/react";
import "@area/styles/area.css";

const icon = <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" stroke="currentColor" /></svg>;
const SWATCHES = [{ value: "#e5484d", label: "Red" }, { value: "#3e63dd", label: "Blue" }];

function App() {
  return <Theme value={{ ui: "compact" }} style={{ padding: 24, display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
    <section id="page" style={{ display: "flex", gap: 16 }}>
      <button id="plain-button" type="button">Plain</button>
      <a id="plain-link" href="#plain">Plain link</a>
      <Card><CardContent><a id="card-link" href="#card">Read more</a></CardContent></Card>
    </section>
    <Button id="area-button">Save</Button>
    <section id="area" style={{ display: "flex", flexWrap: "wrap", gap: 24, inlineSize: 1100 }}>
      <Button variant="ghost" iconOnly icon={icon} aria-label="Add" />
      <Input aria-label="Find" trailingAction={<InputAction icon={icon} tooltip="Clear" />} />
      <NumberField aria-label="Width" defaultValue={4} steppers />
      <Chip onDismiss={() => {}} dismissLabel="Remove Design">Design</Chip>
      <Nav aria-label="Pages"><NavItem href="#a">Overview</NavItem><NavItem href="#b">Activity</NavItem></Nav>
      <Segmented label="View" items={[{ value: "a", label: "Day" }, { value: "b", label: "Week" }]} defaultValue="a" />
      <ToggleGroup aria-label="Style"><ToggleGroupItem value="b">Bold</ToggleGroupItem><ToggleGroupItem value="i">Italic</ToggleGroupItem></ToggleGroup>
      <Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="#h">Home</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>Page</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>
      <ColorSwatchPicker label="Color" items={SWATCHES} defaultValue="#3e63dd" />
      <Tag onDismiss={() => {}} dismissLabel="Remove Docs">Docs</Tag>
      <Badge onDismiss={() => {}} dismissLabel="Remove New">New</Badge>
      <Checkbox label="Notify me" />
      <Switch label="Sync" />
      <RadioGroup label="Plan" name="plan"><Radio value="a" label="One" /><Radio value="b" label="Two" /></RadioGroup>
      <Tabs items={[{ value: "a", label: "Overview" }, { value: "b", label: "Activity" }]} defaultValue="a" />
      <Pagination pageCount={5} defaultPage={2} />
      <div style={{ inlineSize: 200 }}><Slider aria-label="Volume" defaultValue={40} /></div>
      <TreeView aria-label="Files" items={[{ id: "a", label: "Folder", children: [{ id: "b", label: "File" }] }]} />
      <Alert id="alert" link={<a href="#more">Learn more</a>}>The page was saved.</Alert>
      <Link href="#docs">Documentation</Link>
      <Calendar aria-label="Calendar" today="2026-11-11" />
      <Menu trigger={<Button>Options</Button>}><MenuItem>Rename</MenuItem></Menu>
    </section>
  </Theme>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
