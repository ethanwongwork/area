// Families that measure themselves, mounted where nothing is displayed and shown later (review of phase 5, RV-01, RV-05;
// docs/specs/chart.md). `__draw({ hide, other, blank, zero })` draws the same set in a plain box, `__tabs()` in the unselected tab.
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Card, CardCarousel, CardTitle, Chart, Chip, Citation, DesignCard, FileImage, FileTile, AssetRow, Stack, Table, TableHeaderCell, Tabs } from "@area/react";
import "@area/styles/area.css";

const rows = ["January long name", "February long name", "March long name", "April"].map((x, i) => ({ x, a: 12345678 * (i + 1) }));
const others = rows.map(row => ({ x: `Other ${row.x}`, a: row.a * 7 }));
const series = [{ key: "a", label: "Monthly recurring revenue" }];
const Charts = ({ data, ...props }) => ["bar", "line", "area", "donut"].map(kind => <Chart key={kind} kind={kind} size="sm" label="Chart" x="x" series={series} data={data} {...props} />);
const Set = ({ other }) => <div style={{ inlineSize: 300 }}>
  <Charts data={other ? others : rows} />
  <Table aria-label="Table" stickyHeader stickyFirstColumn><thead><tr>{["Name", "Column", "Column", "Column", "Column", "Column"].map((x, i) => <TableHeaderCell key={i}>{x}</TableHeaderCell>)}</tr></thead><tbody><tr>{["A", "B", "C", "D", "E", "F"].map(x => <td key={x}>{x} text</td>)}</tr></tbody></Table>
  <Table aria-label="Flush" flush interactive><tbody><tr><td>One</td><td>Two</td></tr></tbody></Table>
  <DesignCard name="Name"><div style={{ inlineSize: 500, blockSize: 300 }}>Text</div></DesignCard>
  <Card><CardTitle>Title</CardTitle><CardCarousel aria-label="Many">{["One", "Two", "Three", "Four", "Five", "Six"].map(x => <li key={x}><div style={{ inlineSize: 120 }}>{x}</div></li>)}</CardCarousel></Card>
  <Tabs defaultValue="t9" items={Array.from({ length: 12 }, (_, i) => ({ id: `t${i}`, label: `Item ${i}`, content: "Text" }))} />
</div>;

const root = createRoot(document.getElementById("root"), { onUncaughtError: error => { window.__error = String(error); } });
let n = 0;
const draw = node => flushSync(() => root.render(node));
window.__draw = ({ hide, other, blank, zero, fresh } = {}) => { if (fresh) n++; draw(<div id="set" key={n} style={{ display: hide ? "none" : "block" }}>{zero ? <Charts data={rows.map(row => ({ ...row, a: 0 }))} /> : blank ? <Charts data={rows} formatX={() => " "} /> : <Set other={other} />}</div>); };
window.__tabs = () => draw(<div key={++n}><Tabs id="host" defaultValue="one" items={[{ id: "one", label: "First", content: "Text" }, { id: "two", label: "Second", content: <div id="set"><Set /></div> }]} /></div>);
window.__sticky = (k, name) => draw(<div style={{ inlineSize: 300 }}><Table aria-label="Table" stickyHeader stickyFirstColumn wrapperProps={{ id: "stuck", style: { maxBlockSize: 100 } }}>
  <thead key={k}><tr>{[name, "Column", "Column", "Column", "Column"].map((x, i) => <TableHeaderCell key={i}>{x}</TableHeaderCell>)}</tr>{k > 1 ? <tr><TableHeaderCell>x</TableHeaderCell></tr> : null}</thead>
  <tbody>{[1, 2, 3, 4, 5].map(r => <tr key={r}><td>{r}</td><td>Cell</td></tr>)}</tbody></Table></div>);
window.__pictures = () => draw(<div id="pictures"><AssetRow name="Name" preview="missing.png" previewAlt="Words" /><FileTile name="Name" figure="missing.png" figureAlt="Words" /><FileImage src="missing.png" /><Chip image="missing.png">Label</Chip><Citation label="Source" icon="missing.png" href="#" /></div>);
window.__stack = () => draw(<h2 id="stack" style={{ font: "400 26px/32px sans-serif" }}><Stack><span>Text</span></Stack></h2>);
window.__draw();
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
