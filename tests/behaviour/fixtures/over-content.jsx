// Over-content fixture (SF-14, PR-02): an outline Button in every place a component lays a control over content, and on
// the grounds where it takes its host's instead, in both themes. Plain divs carry each host's class where the component
// needs state to show the slot.
import { createRoot } from "react-dom/client";
import { Button, ButtonGroup, Card, CardMedia, ScrollToLatest, Toast, Toolbar } from "@area/react";
import "@area/styles/area.css";

const noop = { current: null };
const act = id => <Button data-probe={id} variant="outline">Text</Button>;
const PROSE = "Message text ".repeat(40);

createRoot(document.getElementById("root")).render(["light", "dark"].map(theme =>
  <div key={theme} data-area-theme={theme} data-theme-case={theme} style={{ background: "var(--area-bg-page)", color: "var(--area-fg-default)", padding: 24, display: "grid", gap: 24, inlineSize: 480 }}>
    <div data-over="scroll-to-latest" style={{ position: "relative", paddingBlockStart: 64 }}>{PROSE}<ScrollToLatest scrollRef={noop} data-visible="" /></div>
    <div data-over="card-overlay" className="area-card" style={{ position: "relative", blockSize: 80 }}>{PROSE}<div className="area-card__overlay">{act("a")}</div></div>
    <div data-over="card-overlay-group" className="area-card" style={{ position: "relative", blockSize: 80 }}>{PROSE}<div className="area-card__overlay"><ButtonGroup variant="outline" aria-label="Actions"><Button>Text</Button></ButtonGroup></div></div>
    <div data-over="design-card-controls" style={{ position: "relative", blockSize: 80 }}>{PROSE}<div className="area-design-card__controls"><div>{act("b")}</div></div></div>
    <div data-over="design-card-overlay" style={{ position: "relative", blockSize: 80 }}>{PROSE}<div className="area-design-card__overlay">{act("c")}</div></div>
    <div data-over="toolbar-floating" style={{ blockSize: 80 }}>{PROSE}<Toolbar floating aria-label="Actions">{act("d")}</Toolbar></div>
    <div data-ground="toast"><Toast actions={act("e")}>Message text</Toast></div>
  </div>));
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
