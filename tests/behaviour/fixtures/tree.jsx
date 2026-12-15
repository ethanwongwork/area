// Tree fixture: a navigation tree whose rows carry actions (Lock, Hide), and a checkbox tree (?mode=checkbox), between
// two buttons; ?dir=rtl sets the page right to left. Notes is unseen and modified (its description, not its name). window.__log records activations, actions and checked rows.
import { createRoot } from "react-dom/client";
import { Button, TreeView } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const q = new URLSearchParams(location.search);
const log = what => () => window.__log.push(what);
const actions = id => <><Button id={`${id}-lock`} variant="ghost" size="sm" onClick={log(`${id}:lock`)}>Lock</Button><Button id={`${id}-hide`} variant="ghost" size="sm" onClick={log(`${id}:hide`)}>Hide</Button></>;
const ITEMS = [
  { id: "pages", label: "Pages", actions: actions("pages"), children: [
    { id: "home", label: "Home", actions: actions("home") },
    { id: "about", label: "About us" },
  ] },
  { id: "assets", label: "Assets", children: [{ id: "logo", label: "Logo" }] },
  { id: "notes", label: "Notes", actions: actions("notes"), unseen: true, status: "modified" },
];

function App() {
  const checkbox = q.get("mode") === "checkbox";
  return <div dir={q.get("dir") || "ltr"} style={{ padding: 32, display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start", inlineSize: 320 }}>
    <Button id="before">Before</Button>
    <TreeView id="tree" aria-label="Layers" items={ITEMS} selectionMode={checkbox ? "checkbox" : "navigation"} defaultExpandedIds={["pages"]}
      style={{ inlineSize: "100%" }}
      onActivate={id => window.__log.push(`activate:${id}`)} onSelectedChange={ids => window.__log.push(`selected:${[...ids].sort().join(",")}`)} />
    <Button id="after">After</Button>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
