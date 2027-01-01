// Data display fixture: Table's marks and sort headings at five types, Code block's floating copy (both directions), a
// linked Card with a Button in it, a Chart's legend and a Video player whose source is missing (docs/specs/table.md,
// code-block.md, card.md, chart.md, video-player.md, 2026-12-23). `?rtl` sets dir="rtl" on the document.
import { createRoot } from "react-dom/client";
import { Avatar, Badge, Button, Card, CardContent, CardFooter, CardLink, CardTitle, Chart, Checkbox, Citation, CodeBlock, Count, Kbd, Spinner, Switch, Table, TableCell, TableGroup, TableHeaderCell, Tag, TokenRow, VideoPlayer } from "@area/react";
import "@area/styles/area.css";

if (new URLSearchParams(location.search).has("rtl")) document.documentElement.dir = "rtl";
const LONG = "const value = someFunction(argument, another) + more.identifiers.that.run.past.the.edge.of.the.block;\nreturn value;";
const MARKS = [
  ["words", "Text"], ["badge sm", <Badge size="sm">Text</Badge>], ["badge md", <Badge>Text</Badge>], ["badge lg", <Badge size="lg">Text</Badge>],
  ["tag md", <Tag>Text</Tag>], ["tag lg", <Tag size="lg">Text</Tag>], ["count", <Count value={12} />], ["kbd", <Kbd keys={["K"]} />],
  ["citation", <Citation label="Text" href="#a" />], ["avatar xs", <Avatar size="xs" fallback="DT" />], ["avatar sm", <Avatar size="sm" fallback="DT" />],
  ["spinner", <Spinner size="sm" label="Loading" />], ["switch", <Switch aria-label="Label" />],
];
const TYPES = [[12, 28], [13, 32], [14, 32], [15, 32], [16, 36]]; // the suite reads the first test once per type
const RowName = props => <TableHeaderCell scope="row" {...props} />;
const data = [{ x: "One", a: 1, b: 2 }, { x: "Two", a: 3, b: 4 }];

function App() {
  return <div style={{ display: "grid", gap: 16, padding: 16, inlineSize: 480 }}>
    {TYPES.map(([type, density]) => <div key={type} data-area-type={type} data-area-density={density}>
      {["sm", "md", "lg"].map(size => <div key={size} data-case={`${type}/${density} ${size}`}>
        <Table size={size} aria-label={`${type} ${size}`}>
          <thead><tr><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell numeric>Plain</TableHeaderCell><TableHeaderCell numeric sort="ascending">Value</TableHeaderCell></tr></thead>
          <tbody><tr><td>Text</td><TableCell numeric>128</TableCell><TableCell numeric>128</TableCell></tr></tbody>
        </Table>
        <Table size={size} aria-label={`Marks ${type} ${size}`}><tbody><tr><td>Text</td><td>Text</td></tr>
          {MARKS.map(([name, mark]) => <tr key={name} data-row={name}><td>Text</td><td>{mark}</td></tr>)}<tr><td>Text</td><td>Text</td></tr></tbody></Table>
      </div>)}
      <Citation data-more={type} label="Text" more={2} href="#a" />
      <TokenRow data-token={type} name="Text" value="#FFFFFF" />
      <div data-code={`${type}/${density}`}><CodeBlock code={LONG} /></div>
    </div>)}
    {[["td", TableCell], ["th", RowName]].map(([at, Name]) => <div key={at} data-heading={at}>
      <Table flush interactive aria-label={`Flush ${at}`}><tbody>
        <tr data-row="rest"><Name>Name</Name><td>Text</td></tr><tr data-row="selected" aria-selected="true"><Name>Name</Name><td>Text</td></tr>
      </tbody></Table>
      <Table aria-label={`Groups ${at}`}>
        <TableGroup heading="One" colSpan={2}><tr><Name>Name</Name><td>Text</td></tr><tr data-row="last"><Name>Name</Name><td>Text</td></tr></TableGroup>
        <TableGroup heading="Two" colSpan={2}><tr><Name>Name</Name><td>Text</td></tr></TableGroup>
      </Table>
      <Table aria-label={`Choices ${at}`}><tbody><tr data-row="choice"><Name>Name</Name><td><Checkbox aria-label="Label" /></td></tr></tbody></Table>
      <Table baseline aria-label={`Baseline ${at}`}><tbody><tr data-row="baseline"><Name>Name</Name><td style={{ fontSize: 24 }}>Text</td></tr></tbody></Table>
      <Table aria-label={`Control ${at}`}><tbody><tr data-row="control"><Name><Button size="sm">Name</Button></Name><td>Text</td></tr></tbody></Table>
    </div>)}
    <Card id="card"><CardContent><CardTitle><CardLink href="#card">Title</CardLink></CardTitle></CardContent><CardFooter><Button id="action">Action</Button></CardFooter></Card>
    <div id="chart"><Chart label="Chart" data={data} x="x" series={[{ key: "a", label: "Item one" }, { key: "b", label: "Item two" }]} /></div>
    <div id="video"><VideoPlayer label="Video" src="missing.mp4" labels={{ failed: "Failed" }} /></div>
    <div id="sources"><VideoPlayer label="Video"><source src="missing-one.mp4" /><source src="missing-two.webm" /></VideoPlayer></div>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
