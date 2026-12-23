// Floating surfaces and status (2026-12-23): Menus with an inactive and an active trigger, Turn notices whose words
// wrap, and a Code chip with a swatch in a line of text.
import { createRoot } from "react-dom/client";
import { Button, Code, Menu, MenuItem, TurnNotice } from "@area/react";
import "@area/styles/area.css";

const words = "The reply was stopped before it was finished, so some of what it was going to say is missing from this turn";
const text = { inlineSize: 400, margin: 0, fontSize: "var(--area-ui-size)", lineHeight: "var(--area-ui-leading)" };
createRoot(document.getElementById("root")).render(<div style={{ display: "grid", gap: 24, padding: 32, justifyItems: "start" }}>
  <Menu id="inactive-menu" trigger={<Button id="inactive" aria-disabled="true">Label</Button>}><MenuItem>One</MenuItem></Menu>
  <Menu id="active-menu" trigger={<Button id="active">Label</Button>}><MenuItem>One</MenuItem></Menu>
  {["stopped", "compacted", "error"].map(status => <div key={status} style={{ inlineSize: 300 }}><TurnNotice id={status} status={status} action={<Button size="sm">Retry</Button>}>{words}</TurnNotice></div>)}
  <p id="plain-line" style={text}>Words and <Code>text</Code></p>
  <p id="swatch-line" style={text}>Words and <Code swatch="#2f7bf6">blue-500</Code></p>
</div>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
