// Toast fixture: buttons that raise toasts inside a Toaster (each toast waits to be dismissed: duration Infinity), and an
// Input to return focus to. ?dir=rtl sets the page right to left. window.__log records presses.
import { createRoot } from "react-dom/client";
import { Button, Input, Toaster, useToaster } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const q = new URLSearchParams(location.search);

function App() {
  const toaster = useToaster();
  const raise = (message, extra) => () => toaster.show({ message, duration: Infinity, ...extra });
  window.__raise = message => toaster.show({ message, duration: Infinity });
  return <div style={{ padding: 32, display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
    <Input id="field" aria-label="Name" defaultValue="Draft" />
    <Button id="raise" onClick={raise("Saved")}>Raise toast</Button>
    <Button id="raise-action" onClick={raise("Moved to trash", { actions: <Button id="undo" size="sm" onClick={() => window.__log.push("undo")}>Undo</Button> })}>Raise with Undo</Button>
  </div>;
}

document.documentElement.dir = q.get("dir") || "ltr";
createRoot(document.getElementById("root")).render(<Toaster><App /></Toaster>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
