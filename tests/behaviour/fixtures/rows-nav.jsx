// Rows and navigation (system review 2026-12-22, the component pass of 2026-12-23): names, axes, focus rings and room.
import { createRoot } from "react-dom/client";
import { MoreHorizontalIcon, SearchIcon } from "@area/icons";
import { AccordionItem, Accordion, AssetRow, Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, Button, Checkbox, CopyButton, DatePicker, Link, Message, Nav, NavGroup, NavItem, NavSeparator, Panel, PanelSection, SelectionBar, SettingRow, SplitButton, MenuItem, Step, Switch, Tabs, TokenRow, TreeView } from "@area/react";
import "@area/styles/area.css";

const log = name => (value, event) => { (window.__log ??= []).push([name, value, event?.type ?? null]); };
const more = <Button size="sm" variant="ghost" tone="neutral" iconOnly aria-label="More" icon={<MoreHorizontalIcon />} />;
const LONG = "A name long enough to run past the end of any side column";
const items = [{ id: "a", label: LONG, icon: <SearchIcon />, actions: more }, { id: "b", label: "Short", icon: <SearchIcon />, actions: more }];
/** An app's own control that draws a Button. */
const Wrapped = props => <Button size="sm" {...props} onClick={() => log("wrapped")(true)}>Change <b>plan</b></Button>;
const Trees = () => <>
  <TreeView data-tree="md" aria-label="Medium" items={items} />
  <TreeView data-tree="sm" size="sm" aria-label="Small" items={items} />
</>;

function App() {
  return <>
    <div style={{ inlineSize: 520 }}>
      <SettingRow id="button-row" label="Storage" description="Description"><Button size="sm" onClick={() => log("manage")(true)}>Manage</Button></SettingRow>
      <SettingRow id="switch-row" label="Sync"><Switch /></SettingRow>
      <SettingRow id="copy-row" label="Key" description="Description"><CopyButton value="abc" onClick={() => log("copy")(true)} /></SettingRow>
      <SettingRow id="words-row" label="Token"><CopyButton value="abc" onClick={() => log("copy")(true)}>Copy token</CopyButton></SettingRow>
      <SettingRow id="wrapped-row" label="Plan"><Wrapped /></SettingRow>
      <SettingRow id="split-row" label="Export"><SplitButton onClick={() => log("split")(true)} menu={<MenuItem>Item</MenuItem>}>Save</SplitButton></SettingRow>
      <SettingRow id="link-row" label="Account"><Link href="#account"><b>Open</b> page</Link></SettingRow>
      <SettingRow id="date-row" label="Start"><DatePicker defaultValue="2026-12-23" locale="en-US" /></SettingRow>
    </div>
    <Nav orientation="horizontal" aria-label="Pages"><NavItem href="#a">A</NavItem><NavSeparator id="across" /><NavItem href="#b">B</NavItem></Nav>
    <Nav aria-label="Side" style={{ inlineSize: 200 }}>
      <NavGroup label="Group" defaultOpen onOpenChange={log("nav")}><NavItem href="#a" icon={<SearchIcon />} actions={more} revealActions>{LONG}</NavItem><NavSeparator id="down" /><NavItem href="#b" icon={<SearchIcon />}>Short</NavItem></NavGroup>
    </Nav>
    <Tabs id="tabs" items={[{ value: "one", label: "One", content: "Body" }, { value: "two", label: "Two", content: "Body" }]} />
    <Panel id="panel" aria-label="Inspector" resizable="end" defaultWidth={260} minWidth={200} onWidthChange={log("width")}
      title={<Tabs id="strip" selection="plate" size="sm" items={[{ value: "one", label: "One" }, { value: "two", label: "Two" }]} />} action={more}>
      <PanelSection id="section" heading="Section" collapsible onOpenChange={log("section")}>Body</PanelSection>
      <PanelSection id="assets" heading="Assets"><AssetRow name="Name" meta="Meta" preview={<SearchIcon />} /></PanelSection>
      <PanelSection heading="Layers"><Trees /></PanelSection>
    </Panel>
    <div id="side" style={{ inlineSize: 200 }}><Trees /><TreeView data-tree="check" aria-label="Filters" selectionMode="checkbox" items={items} /></div>
    <Checkbox id="box" label="Label" />
    <Message role="assistant" style={{ inlineSize: 320 }}><Step className="run" verb="Read" detail="Item" onOpenChange={log("step")}>Body</Step><Step className="run" verb="Ran" detail="Item" /><Step className="run" verb="Read" detail="Item" /></Message>
    <SelectionBar id="bar" floating count={3} onClear={() => {}}><Button size="sm" variant="ghost" tone="neutral">Move</Button></SelectionBar>
    <TokenRow name="color/bg" value="#FFFFFF" copyable />
    <Accordion><AccordionItem heading="Item" onOpenChange={log("accordion")}>Body</AccordionItem></Accordion>
    <Breadcrumb aria-label="Trail"><BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="#crumb">Parent</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbPage>Page</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>
  </>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
