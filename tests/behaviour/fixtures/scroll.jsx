// Regions that scroll and regions that don't, side by side (system review 2026-12-22, SF-49).
import { createRoot } from "react-dom/client";
import { Button, Chart, CodeBlock, Diff, ScrollArea, Table } from "@area/react";
import "@area/styles/area.css";

const LONG = "const answer = " + "somethingVeryLong + ".repeat(20) + "1;";
const cells = count => Array.from({ length: count }, (_, i) => <td key={i}>Cell number {i + 1}</td>);
const Grid = ({ columns, ...props }) => <Table {...props}><caption>Deliveries {columns}</caption><tbody><tr>{cells(columns)}</tr></tbody></Table>;
const area = { inlineSize: 200, blockSize: 60 };

createRoot(document.getElementById("root")).render(<div style={{ display: "grid", gap: 12, inlineSize: 320 }}>
  <Button id="start">Start</Button>
  <ScrollArea style={area} viewportProps={{ "aria-label": "Short area" }}>One line</ScrollArea>
  <ScrollArea style={area} viewportProps={{ "aria-label": "Long area" }}><div style={{ blockSize: 400 }}>Many lines</div></ScrollArea>
  <CodeBlock title="short.ts" code="const a = 1;" />
  <CodeBlock title="long.ts" code={LONG} />
  <Grid columns={2} />
  <Grid columns={12} style={{ whiteSpace: "nowrap" }} />
  <Diff aria-label="Short diff" hunks={[{ lines: [{ kind: "added", text: "a" }] }]} />
  <Diff aria-label="Long diff" hunks={[{ lines: [{ kind: "added", text: LONG }] }]} />
  <Chart label="Visits" data={[{ day: "Mon", visits: 3 }, { day: "Tue", visits: 5 }]} x="day" series={[{ key: "visits", label: "Visits" }]} />
  <Button id="end">End</Button>
</div>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
