// Overlay fixture (quality 2026-12-11, Q10 and Q16): a Tooltip inside a scroller and on the page, and Drawers from each
// edge with a body long enough to scroll. window.__log records the drawers' open changes.
import { createRoot } from "react-dom/client";
import { Button, Drawer, Tooltip } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const log = what => open => window.__log.push(`${what}:${open ? "open" : "closed"}`);
const Lines = () => <div>{Array.from({ length: 60 }, (_, i) => <p key={i} style={{ margin: "0 0 8px" }}>Line {i + 1}</p>)}</div>;

function App() {
  return <>
    <div id="scroller" style={{ inlineSize: 320, blockSize: 160, overflow: "auto", border: "1px solid #ccc" }}>
      <div style={{ blockSize: 40 }} />
      <Tooltip trigger={<Button id="tip-trigger">Share</Button>}>Share the page</Tooltip>
      <div style={{ blockSize: 600 }} />
    </div>
    <div id="elsewhere" style={{ inlineSize: 320, blockSize: 80, overflow: "auto", border: "1px solid #ccc" }}><div style={{ blockSize: 400 }} /></div>
    <Drawer title="Details" trigger={<Button id="open-end">End drawer</Button>} onOpenChange={log("end")}><Lines /></Drawer>
    <div dir="rtl"><Drawer title="Details" trigger={<Button id="open-rtl">RTL drawer</Button>} onOpenChange={log("rtl")}><Lines /></Drawer></div>
    <Drawer side="bottom" title="Details" trigger={<Button id="open-bottom">Bottom drawer</Button>} onOpenChange={log("bottom")}><Lines /></Drawer>
  </>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
