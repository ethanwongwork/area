// Press fixture (docs/DESIGN_SYSTEM.md, "Shared state paint"; system review 2026-12-22, SF-22): one of each family whose
// press was hidden by its hover, painted twice, or missing on the chosen item. Ids start with the family.
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { Alert, AlignmentPicker, Board, BoardColumn, Button, ButtonGroup, Mention, Nav, NavItem, Segmented, SplitButton, Table, TableCell, TableHeaderCell, TableLink, TableOfContents, Tabs, ToggleGroup, ToggleGroupItem } from "@area/react";
import "@area/styles/area.css";

const stay = event => event.preventDefault();
const named = (root, selector, ids) => document.querySelectorAll(`${root} ${selector}`).forEach((el, i) => { if (ids[i]) el.id = ids[i]; });

function App() {
  const [align, setAlign] = useState("top-left");
  useEffect(() => {
    named("#tabs-plate", "[role=tab]", ["tabs-plate-on", "tabs-plate-off"]);
    named("#segmented", ".area-segmented__item", ["segmented-on", "segmented-off"]);
    named("#toc", "a", ["toc-on", "toc-off"]);
    named("#align", ".area-alignment-picker__cell", ["align-on", "align-off"]);
    named("#board", ".area-board-column__add", ["board-add"]);
    named("#alert", "button", ["alert-close"]);
    named("#split", "button", ["split-main", "split-menu"]);
    requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
  }, []);
  return <div style={{ display: "grid", gap: 16, justifyItems: "start", inlineSize: 700 }} onClick={stay}>
    <Table interactive aria-label="Label">
      <thead><tr><TableHeaderCell>Label</TableHeaderCell><TableHeaderCell>Action</TableHeaderCell></tr></thead>
      <tbody><tr id="table-row"><TableCell id="table-cell"><TableLink href="#x">Item one</TableLink></TableCell><TableCell><Button id="table-button" size="sm" variant="ghost">Action</Button></TableCell></tr></tbody>
    </Table>
    <div id="tabs-line"><Tabs aria-label="Label" defaultValue="one" items={[{ value: "one", label: "Item one" }, { value: "two", label: "Item two" }]} /></div>
    <div id="tabs-plate"><Tabs aria-label="Label" selection="plate" defaultValue="one" items={[{ value: "one", label: "Item one" }, { value: "two", label: "Item two" }]} /></div>
    <p>Body text <Mention id="mention" kind="page" href="#x">Item one</Mention> body text <Mention id="mention-off" onClick={() => {}} disabled>Item two</Mention></p>
    <div id="split"><SplitButton menu={null} menuLabel="More">Action</SplitButton></div>
    <ButtonGroup aria-label="Label"><Button id="group-off" variant="solid" tone="neutral">Item one</Button><Button id="group-on" variant="solid" tone="neutral" selected>Item two</Button></ButtonGroup>
    <div id="alert"><Alert tone="info" title="Title" onDismiss={() => {}} /></div>
    <div id="segmented"><Segmented aria-label="Label" defaultValue="one" options={[{ value: "one", label: "Item one" }, { value: "two", label: "Item two" }]} /></div>
    <Nav aria-label="Label" selection="marker"><NavItem id="nav-on" href="#x" current>Item one</NavItem><NavItem id="nav-off" href="#x">Item two</NavItem></Nav>
    <div id="toc"><TableOfContents items={[{ id: "a", label: "Section one" }, { id: "b", label: "Section two" }]} value="a" /></div>
    <div id="align"><AlignmentPicker aria-label="Label" value={align} onValueChange={setAlign} /></div>
    <ToggleGroup aria-label="Label" defaultValue={["b"]}><ToggleGroupItem id="toggle-off" value="a">One</ToggleGroupItem><ToggleGroupItem id="toggle-on" value="b">Two</ToggleGroupItem></ToggleGroup>
    <div id="board"><Board aria-label="Label"><BoardColumn title="To do" onAdd={() => {}} /></Board></div>
  </div>;
}
createRoot(document.getElementById("root")).render(<App />);
