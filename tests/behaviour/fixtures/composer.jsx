// Composer fixture (interaction audit 2026-12-11: no suite before; Q2, Q20). Composers with the keys a chat field takes:
// Enter sends, Shift+Enter breaks the line, an input method's Enter and Escape belong to it, Escape folds an expanded
// field, dropped and pasted files are said. window.__log records sends and files.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Button, Composer } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const LONG = Array.from({ length: 12 }, (_, i) => `Line ${i + 1}`).join("\n");

function App() {
  const [expanded, setExpanded] = useState(true);
  return <div style={{ display: "flex", flexDirection: "column", gap: 24, inlineSize: 480, padding: 24 }}>
    <Button id="before">Before</Button>
    <Composer id="chat" label="Message" onSubmit={text => window.__log.push("send:" + text)}
      onFiles={files => window.__log.push("files:" + files.length)} inputProps={{ id: "chat-input" }} />
    <Composer id="manual" label="Note" submitOnEnter={false} onSubmit={text => window.__log.push("note:" + text)} inputProps={{ id: "manual-input" }} />
    <div style={{ blockSize: 320, display: "flex", flexDirection: "column" }}>
      <Composer id="long" label="Draft" defaultValue={LONG} expandable expanded={expanded}
        onExpandedChange={next => { setExpanded(next); window.__log.push("expanded:" + next); }} inputProps={{ id: "long-input" }} />
    </div>
    <Button id="after">After</Button>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
