// Charts, tables, cards and players at their edges (system review 2026-12-22, phase 5, C5C; docs/specs/chart.md, table.md,
// design-card.md, video-player.md, card.md). `?charts` adds the charts (each measures its
// own labels, a slow page), `?rtl` sets dir="rtl", `?frames` draws the interactive frames alone, `?big` the largest type and density.
import { createRoot } from "react-dom/client";
import { AssetCard, Attachment, Button, Card, CardCarousel, CardContent, CardDescription, CardFooter, CardMedia, CardTitle, Chart, Checkbox, CodeBlock, DesignCard, Table, TableHeaderCell, TableLink, VideoPlayer } from "@area/react";
import "@area/styles/area.css";

const query = new URLSearchParams(location.search);
if (query.has("rtl")) document.documentElement.dir = "rtl";
if (query.has("big")) { document.documentElement.dataset.areaType = "16"; document.documentElement.dataset.areaDensity = "36"; }
const one = [{ key: "a", label: "Item one" }];
const long = "Customer acquisition and retention programme";
const labels = { dates: Array.from({ length: 12 }, (_, i) => `September ${i + 1}, 2026`), words: [long, "Operations", "Research and development", "Monthly recurring revenue", "Supercalifragilisticexpialidocious"], short: ["A", "B", "C"], single: [long] };
const paint = color => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="${color}"/></svg>`)}`;
const text = "A description long enough to run over several lines of a narrow card. ";
window.__calls = [];
const say = name => () => { window.__calls.push(name); };

function Rows({ rows = 12, columns = 6, ...props }) {
  return <Table aria-label="Table" interactive {...props}>
    <thead><tr>{Array.from({ length: columns }, (_, i) => <TableHeaderCell key={i}>{i ? `Column ${i}` : "Name"}</TableHeaderCell>)}</tr></thead>
    <tbody>{Array.from({ length: rows }, (_, row) => <tr key={row} aria-selected={row === 1 || undefined}>
      <TableHeaderCell scope="row"><TableLink href={`#${row}`}>Item name {row}</TableLink></TableHeaderCell>
      {Array.from({ length: columns - 1 }, (_, i) => <td key={i} style={{ whiteSpace: "nowrap" }}>{i === 1 ? <Checkbox aria-label={`Choose ${row}`} /> : "Cell text"}</td>)}
    </tr>)}</tbody>
  </Table>;
}

/** Every kind of interactive frame, a bare card (C5C-19), the card look and a chosen frame (C7B-13, C7B-14). */
const Frames = () => [["card", { look: "card" }], ["chosen", { selected: true }], ["well", {}], ["surface", { ground: "surface" }], ["below", { caption: "below" }], ["head", { ground: "surface", caption: "head" }], ["stack", { ground: "surface", caption: "stack" }], ["plain", { ground: "plain" }], ["color", { kind: "color", color: "rgb(226, 34, 68)" }], ["bare", { bare: true, look: "card" }], ["bare-fill", { bare: true, fill: true, look: "card" }], ["still", { interactive: false }]].map(([name, props]) =>
  <div key={name} data-frame={name} style={{ inlineSize: 240 }}><DesignCard look="frame" interactive tabIndex={0} name="Name" detail="Value" controlsEnd={props.look ? undefined : <Button size="sm" iconOnly icon={<svg />} aria-label="More" />} {...props}><span>Text</span></DesignCard></div>);

function App() {
  if (query.has("frames")) return <div style={{ display: "grid", gap: 24, padding: 24 }}><Frames /></div>;
  return <div style={{ display: "grid", gap: 24, padding: 24, inlineSize: 400 }}>
    {query.has("charts") && <>
    {["bar", "line", "area"].flatMap(kind => Object.entries(labels).map(([name, x]) => <div key={kind + name} data-chart={`${kind} ${name}`} style={{ inlineSize: 340 }}>
      <Chart kind={kind} label="Chart" x="x" series={one} data={x.map((x, i) => ({ x, a: 10 + i }))} />
    </div>))}
    <div data-chart="bar small" style={{ inlineSize: 340 }}><Chart kind="bar" label="Chart" x="x" series={one} data={[{ x: "A", a: 0.0012 }, { x: "B", a: 0.0031 }]} /></div>
    <div data-chart="many" style={{ inlineSize: 340 }}><Chart kind="bar" label="Chart" x="x" series={[...one, { key: "b", label: "Item two" }]} data={Array.from({ length: 300 }, (_, i) => ({ x: `${i}`, a: 1 + i % 5, b: 2 }))} /></div>
    </>}
    <div id="sticky" style={{ inlineSize: 300 }}><Rows stickyHeader stickyFirstColumn wrapperProps={{ style: { maxBlockSize: 180 } }} /></div>
    <div id="flush" style={{ inlineSize: 300 }}><Rows flush rows={3} /></div>
    <div id="host" style={{ inlineSize: 300, overflow: "auto" }}><Table flush interactive aria-label="Narrow"><tbody><tr aria-selected="true"><td>One</td><td>Two</td></tr></tbody></Table></div>
    <div id="host-wide" style={{ inlineSize: 300, overflow: "auto" }}><Rows flush rows={3} /></div>
    {query.has("charts") && <>
    {["sm", "md", "lg"].flatMap(size => [2034, 123456791, 123456789015, 12345678901237, 923456789012348].map(total => <div key={size + total} data-donut={`${size} ${total}`} style={{ inlineSize: 220 }}><Chart kind="donut" size={size} label="Chart" x="x" series={one} data={[{ x: "A", a: total - 3 }, { x: "B", a: 3 }]} /></div>))}
    {["sm", "md", "lg"].map(size => <div key={size} data-zero={size} style={{ inlineSize: 220 }}><Chart kind="donut" size={size} label="Chart" x="x" series={one} data={[{ x: "A", a: 0 }, { x: "B", a: 0 }]} /></div>)}
    <div data-donut="sm unbroken" style={{ inlineSize: 220 }}><Chart kind="donut" size="sm" label="Chart" x="x" series={one} formatValue={() => "123456789012345678901234"} data={[{ x: "A", a: 1 }]} /></div>
    </>}
    <div id="design" style={{ inlineSize: 240 }}><DesignCard interactive tabIndex={0} name="Name"><span>Text</span></DesignCard></div>
    {["inside", "scrim", "reveal"].map(name => <div key={name} id={`frame-${name}`} style={{ inlineSize: 300 }}>
      <DesignCard look="frame" name="Name" fill={name !== "inside"} scrim={name !== "inside"} reveal={name === "reveal"} overlay={name === "inside" ? <span>Title</span> : undefined}><div style={{ blockSize: "100%" }} /></DesignCard>
    </div>)}
    {[["under", 1280, 720, "screen"], ["clear", 120, 40, "part"]].map(([name, inlineSize, blockSize, kind]) => <div key={name} id={`frame-${name}`} style={{ inlineSize: 300 }}>
      <DesignCard look="frame" kind={kind} name="Name" scrim reveal overlay={<span>Title</span>}><div style={{ inlineSize, blockSize }} /></DesignCard>
    </div>)}
    {[["phone", { kind: "phone", caption: "inside" }], ["fill", { fill: true, reveal: true, caption: "inside" }], ["small", { fill: true, reveal: true, caption: "inside", size: "sm" }], ["overlay", { fill: true, reveal: true, overlay: <span>Title</span> }]].map(([name, props]) => <div key={name} data-white={name} style={{ inlineSize: 200 }}>
      <DesignCard look="frame" scrim name="Name" {...props}><div style={name === "phone" ? { inlineSize: 390, blockSize: 844, background: "white" } : { inlineSize: "100%", blockSize: "100%", background: "white" }} /></DesignCard>
    </div>)}
    <div id="frame-caption" style={{ inlineSize: 300 }}><DesignCard look="frame" caption="inside" name="Name" overlay={<span>Title</span>}><span>Text</span></DesignCard></div>
    <div id="frame-open" style={{ inlineSize: 300 }}><DesignCard look="frame" name="Name"><span>Text</span></DesignCard></div>
    <Frames />
    <div id="immersive-footer" style={{ inlineSize: 320 }}><Card layout="immersive" style={{ blockSize: 340 }}><CardMedia aria-hidden="true" /><CardContent><CardTitle>Title</CardTitle></CardContent><CardFooter><Button size="sm">Open</Button></CardFooter></Card></div>
    <div id="color" style={{ inlineSize: 160 }}><DesignCard kind="color" color="rgb(226, 34, 68)" name="Name" /></div>
    {["black", "steelblue"].flatMap(color => ["sm", "md", "lg"].map(size => <div key={color + size} data-immersive={`${color} ${size}`} style={{ inlineSize: 280 }}>
      <Card size={size} layout="immersive"><CardMedia><img alt="" src={paint(color)} /></CardMedia><CardContent><CardTitle>Title</CardTitle><CardDescription>{text.repeat(3)}</CardDescription></CardContent></Card>
    </div>))}
    <div id="straight" style={{ inlineSize: 600 }}><Card layout="horizontal"><CardMedia><img alt="" src={paint("steelblue")} /></CardMedia><CardTitle>Title</CardTitle><CardDescription>Description</CardDescription></Card></div>
    <div id="carousels"><Card><CardCarousel aria-label="Few"><li>One</li></CardCarousel><CardCarousel aria-label="Many">{["One", "Two", "Three", "Four", "Five", "Six"].map(x => <li key={x}>{x}</li>)}</CardCarousel></Card></div>
    <div id="player"><VideoPlayer label="Video" src="missing.mp4" onClick={event => { say("click")(); event.preventDefault(); }} rootProps={{ tabIndex: -1, onKeyDown: say("key"), onPointerMove: say("move"), onPointerDown: say("down"), onFocus: say("focus") }} /></div>
    <div id="code" style={{ inlineSize: 268 }}><CodeBlock title="example.tsx" languages={["JavaScript", "TypeScript", "Python", "Ruby"]} languageTabs code={"const value = someFunction(argument, another).that.runs.past.the.edge;"} /></div>
    <div id="code-short" style={{ inlineSize: 268 }}><CodeBlock languages={["npm", "bun"]} languageTabs code="x" /></div>
    <div id="broken"><AssetCard name="Name" media="missing.png" /><Attachment name="Name" src="missing.png" /></div>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
