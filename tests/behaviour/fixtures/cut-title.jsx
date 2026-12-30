// Rows whose names are cut by a 160 box, with short ones that fit (system review T-11). [data-name] marks where to point.
import { createRoot } from "react-dom/client";
import { AssetRow, EditSummary, EditSummaryFile, FileUploadItem, Nav, NavGroup, NavItem, Table, TableGroup, TreeView } from "@area/react";
import "@area/styles/area.css";

const long = "A name far longer than the row that holds it";
const rows = name => <>
  <div data-row="nav"><Nav aria-label={`Nav ${name}`}><NavItem href="#a">{name}</NavItem></Nav></div>
  <div data-row="group"><Nav aria-label={`Group ${name}`}><NavGroup label={name}><NavItem href="#a">x</NavItem></NavGroup></Nav></div>
  <div data-row="fold"><Nav aria-label={`Fold ${name}`}><NavGroup label={name} defaultOpen><NavItem href="#a">x</NavItem></NavGroup></Nav></div>
  <div data-row="tree"><TreeView aria-label={`Tree ${name}`} items={[{ id: "a", label: name }]} /></div>
  <div data-row="asset"><AssetRow name={name} /></div>
  <div data-row="upload"><ul style={{ padding: 0, margin: 0 }}><FileUploadItem name={name} status="complete" /></ul></div>
  <div data-row="edit"><EditSummary><EditSummaryFile name={name} added={1} diff={<p>Diff</p>} /></EditSummary></div>
  <div data-row="table"><Table><TableGroup heading={name} colSpan={1}><tr><td>x</td></tr></TableGroup></Table></div>
</>;
createRoot(document.getElementById("root")).render(<div style={{ display: "flex", gap: 24 }}>
  <div id="long" style={{ inlineSize: 160 }}>{rows(long)}</div><div id="short" style={{ inlineSize: 240 }}>{rows("Name")}</div>
  <div id="own" style={{ inlineSize: 160 }}><div data-row="asset"><AssetRow name={long} title="The page's own" /></div></div>
</div>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
