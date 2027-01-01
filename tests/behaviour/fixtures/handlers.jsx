// Handlers and native props given to a family reach its element, beside the family's own (system review 2026-12-22, SF-54).
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Button, ConfirmDialog, HoverCard, Popover, Toggletip, Tooltip } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const say = what => () => window.__log.push(what);
function App() {
  const [note, setNote] = useState(true);
  return <div style={{ display: "grid", justifyItems: "start", gap: 60, padding: 80 }}>
    <Tooltip trigger={<Button id="tip">Share</Button>} data-surface="tip" onPointerEnter={say("tip-enter")} onPointerLeave={say("tip-leave")}>Share the page with your team</Tooltip>
    <HoverCard trigger={<a id="card" href="#card">Card</a>} data-surface="card" onPointerEnter={say("card-enter")} onPointerLeave={say("card-leave")}><button id="card-in">In</button></HoverCard>
    <HoverCard trigger={<a id="held" href="#held" onPointerEnter={event => event.preventDefault()}>Held</a>} data-surface="held">Never</HoverCard>
    <Popover trigger={<Button id="pop">Popover</Button>} data-surface="pop" onKeyDown={say("pop-key")} onBlur={say("pop-blur")}><button id="pop-in">In</button></Popover>
    <Toggletip id="note" content="A note" open={note} onOpenChange={setNote} />
    <ConfirmDialog id="confirm" data-kind="delete" style={{ outlineOffset: 3 }} aria-label="Delete" onKeyDown={say("confirm-key")} title="Delete chat?" confirmLabel="Delete" trigger={<Button id="ask">Delete</Button>} />
  </div>;
}
createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
