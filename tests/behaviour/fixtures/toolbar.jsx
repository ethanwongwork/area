// Toolbar fixture: a horizontal Toolbar of Bold, Italic, a text field (Find) and an overflow, between two buttons, and a
// vertical one (?dir=rtl sets the page right to left). window.__log records presses.
import { createRoot } from "react-dom/client";
import { Button, Input, Toolbar, ToolbarItem, ToolbarSeparator } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const q = new URLSearchParams(location.search);
const press = what => () => window.__log.push(what);

function App() {
  return <div dir={q.get("dir") || "ltr"} style={{ padding: 32, display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
    <Button id="before">Before</Button>
    <Toolbar id="toolbar" aria-label="Format">
      <ToolbarItem><Button id="bold" variant="ghost" onClick={press("bold")}>Bold</Button></ToolbarItem>
      <ToolbarItem><Button id="italic" variant="ghost" onClick={press("italic")}>Italic</Button></ToolbarItem>
      <ToolbarSeparator />
      <ToolbarItem><Input id="find" aria-label="Find" defaultValue="Draft" /></ToolbarItem>
      <ToolbarItem><Button id="share" variant="ghost" onClick={press("share")}>Share</Button></ToolbarItem>
    </Toolbar>
    <Toolbar id="vertical" aria-label="Tools" orientation="vertical">
      <ToolbarItem><Button id="move" variant="ghost">Move</Button></ToolbarItem>
      <ToolbarItem><Button id="frame" variant="ghost">Frame</Button></ToolbarItem>
    </Toolbar>
    <Button id="after">After</Button>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
