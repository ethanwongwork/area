// Focus ring fixture: the controls the focus suite rings, in Tab order, inside one Theme scope read from the query
// (?ring=hug|gap|halo|inset|bold&theme=light|dark&selection=neutral|accent&contrast=more). The scope paints the page
// ground, so a ring off its control shows the ground it sits on.
import { createRoot } from "react-dom/client";
import { Theme, Button, Input, Checkbox, Tabs, Menu, MenuItem, Alert, ColorSwatchPicker, ZoomControl, Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage, CodeBlock } from "@area/react";
import "@area/styles/area.css";

const q = new URLSearchParams(location.search);
const value = { "focus-ring": q.get("ring") || "hug", theme: q.get("theme") || "light", selection: q.get("selection") || "neutral" };

// The parts whose ring was computed but never seen (system review 2026-12-22, SF-03): ?part=alert|palette|zoom.
// The palette's colours run from white to black, so its ring is read on both.
const PALETTE = ["#ffffff", "#f5d90a", "#e5484d", "#3e63dd", "#30a46c", "#ab4aba", "#8b8d98", "#282828", "#000000"].map(value => ({ value, label: value }));
const PARTS = {
  alert: () => ["single-line", "multiline", "banner"].map(layout => ["neutral", "danger"].map(tone => <div key={layout + tone} style={{ inlineSize: 480 }}>
    <Alert layout={layout} tone={tone} link={<a href="#more" id={`${layout}-${tone}`}>Learn more</a>}>Your plan ends soon.</Alert></div>)),
  palette: () => <div style={{ inlineSize: 240 }}><ColorSwatchPicker id="palette" layout="palette" columns={9} label="Color" items={PALETTE} defaultValue={q.get("value") ?? "#3e63dd"} /></div>,
  // One line, with room and without it, and as markup with bare words (system pass 2026-12-23, S4-01); a flush block of
  // code in a host that clips.
  crumbs: () => <>{[480, 150].map(width => <Breadcrumb key={width} nowrap style={{ inlineSize: width }}><BreadcrumbList>
    <BreadcrumbItem><BreadcrumbLink id={`crumb-${width}`} href="#a">Components</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbLink id={`crumb-second-${width}`} href="#b">Navigation</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>)}
    <nav className="area-breadcrumb area-breadcrumb--nowrap" aria-label="Markup" style={{ inlineSize: 150 }}><ol className="area-breadcrumb__list">
      <li className="area-breadcrumb__item"><a className="area-breadcrumb__link" id="crumb-markup" href="#c">Components</a></li><BreadcrumbSeparator />
      <li className="area-breadcrumb__item"><span className="area-breadcrumb__page" aria-current="page">Breadcrumb</span></li></ol></nav>
    <Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbLink id="crumb-wrapping" href="#d">Components</BreadcrumbLink></BreadcrumbItem></BreadcrumbList></Breadcrumb></>,
  code: () => <div style={{ inlineSize: 320, overflow: "hidden", border: "1px solid var(--area-border-decorative)" }}><CodeBlock flush code={"export default value; ".repeat(6)} /></div>,
  zoom: () => <ZoomControl id="zoom" defaultValue={Number(q.get("zoom") ?? 1)} onValueChange={zoom => { window.__zoom = zoom; }} onZoomToFit={() => {}} />,
};

function App() {
  const Part = PARTS[q.get("part")];
  if (Part) return <Theme value={value} data-area-contrast={q.get("contrast") || undefined}
    style={{ background: "var(--area-bg-page)", padding: 32, display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}><Part /></Theme>;
  return <Theme value={value} data-area-contrast={q.get("contrast") || undefined}
    style={{ background: "var(--area-bg-page)", padding: 32, display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
    <div style={{ display: "flex", gap: 16 }}>
      <Button id="solid" variant="solid">Save</Button>
      <Button id="soft" variant="soft">Save</Button>
      <Button id="outline" variant="outline">Save</Button>
      <Button id="ghost" variant="ghost">Save</Button>
      <Button id="danger" variant="solid" tone="danger">Delete</Button>
    </div>
    <Input id="input" aria-label="Name" placeholder="Name" />
    <div style={{ display: "flex", gap: 16 }}>
      <Checkbox id="checkbox" label="Notify me" />
      <Checkbox id="checked" label="Notify me" defaultChecked />
    </div>
    <Tabs id="tabs" items={[{ value: "a", label: "Overview" }, { value: "b", label: "Activity" }]} defaultValue="a" />
    <Menu trigger={<Button id="trigger">Options</Button>}>
      <MenuItem>Rename</MenuItem>
      <MenuItem>Duplicate</MenuItem>
    </Menu>
  </Theme>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
