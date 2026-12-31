// A Color field with opacity where the code may not fit beside it (SS-13): in a 240 Panel, in a Property list with one and
// two buttons, and in a Panel row; and at its own width. ?type ?density ?radius ?dir ?theme
import { createRoot } from "react-dom/client";
import { Button, ColorField, Panel, PanelRow, PanelSection, PropertyList, PropertyListItem } from "@area/react";
import { EyeIcon, SubtractIcon } from "@area/icons";
import "@area/styles/area.css";

const q = new URLSearchParams(location.search), root = document.documentElement;
for (const axis of ["type", "density", "radius", "theme"]) if (q.get(axis)) root.setAttribute(`data-area-${axis}`, q.get(axis));
root.dir = q.get("dir") ?? "ltr";
const CODES = ["#8D4DF3FF", "#DDDDDD80", "#11111114"];
const act = (label, icon) => <Button size="sm" variant="ghost" iconOnly aria-label={label} icon={icon} />;
const hide = act("Hide", <EyeIcon />), remove = act("Remove", <SubtractIcon />);
createRoot(document.getElementById("root")).render(<div style={{ display: "grid", gap: 16, justifyItems: "start", padding: 16, background: "var(--area-bg-page)" }}>
  {["soft", "outline"].map(variant => <Panel key={variant} aria-label={variant} style={{ inlineSize: 240 }}>
    <PanelSection heading="Fills"><PropertyList label="Fills" onReorder={() => {}}>
      {CODES.flatMap(code => [1, 2].map(count => <PropertyListItem key={code + count} label={code} actions={<>{count === 2 ? hide : null}{remove}</>}>
        <ColorField alpha fullWidth size="sm" variant={variant} aria-label={code} defaultValue={code} data-case={`${variant} list ${code} ${count}`} /></PropertyListItem>))}
    </PropertyList></PanelSection>
    <PanelSection heading="Rows">{CODES.map(code => <PanelRow key={code} label="Color" action={remove}>
      <ColorField alpha fullWidth variant={variant} aria-label={code} defaultValue={code} data-case={`${variant} row ${code}`} /></PanelRow>)}</PanelSection>
  </Panel>)}
  {["sm", "md", "lg"].map(size => <ColorField key={size} alpha size={size} aria-label={size} defaultValue="#8D4DF3FF" data-case={`alone ${size}`} />)}
</div>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
