// Editable text fixture (interaction audit 2026-12-11: no suite before; Q2). Text renamed in place: Enter or F2 starts,
// Enter or leaving commits, Escape cancels and an input method's Enter and Escape belong to it. window.__log records
// commits and editing changes.
import { createRoot } from "react-dom/client";
import { Button, EditableText } from "@area/react";
import "@area/styles/area.css";

window.__log = [];

function App() {
  return <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24, padding: 24 }}>
    <Button id="before">Before</Button>
    <EditableText id="name" label="Layer name" defaultValue="Item one" hint={false}
      onValueChange={value => window.__log.push("value:" + value)} onEditingChange={editing => window.__log.push("editing:" + editing)} />
    <EditableText id="click" label="Page title" defaultValue="Item two" activation="click" hint={false}
      onValueChange={value => window.__log.push("title:" + value)} />
    <EditableText id="off" label="Locked name" defaultValue="Item three" disabled />
    <Button id="after">After</Button>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
