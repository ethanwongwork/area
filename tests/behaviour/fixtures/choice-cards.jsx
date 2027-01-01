// Choice cards: every variant and layout of Checkbox and Radio at md and lg, chosen and not, and media rows whose words are
// taller than their picture (system review, C7A-01, C7A-02, C7A-08), and preview cards on each ground (C7A-05). Read ?theme and ?dir.
import { createRoot } from "react-dom/client";
import { Checkbox, Radio } from "@area/react";
import "@area/styles/area.css";

const q = new URLSearchParams(location.search);
document.documentElement.dataset.areaTheme = q.get("theme") ?? "light";
document.documentElement.dir = q.get("dir") ?? "ltr";
const LOOKS = [["surface", "row"], ["surface", "tile"], ["surface", "preview"], ["surface", "media"], ["surface", "media-row"], ["surface", "thumbnail"], ["soft", "list"], ["soft", "media"], ["soft", "media-row"], ["soft", "thumbnail"]];
const picture = <svg viewBox="0 0 16 12" width="100%" height="100%" aria-hidden="true"><rect width="16" height="12" fill="currentColor" /></svg>;
const LONG = "A long description that runs over several lines, past the height of the picture beside it";
const card = (family, props) => family === "radio" ? <Radio name={JSON.stringify(props)} value="a" {...props} /> : <Checkbox {...props} />;
const App = () => <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 240px)", gap: 24, padding: 24 }}>
  {["checkbox", "radio"].flatMap(family => LOOKS.flatMap(([variant, layout]) => ["md", "lg"].flatMap(size => [false, true].map(chosen =>
    <div key={[family, variant, layout, size, chosen].join()} data-card={[family, variant, layout, size, chosen ? "chosen" : "not chosen"].join(" ")}>
      {card(family, { variant, layout, size, label: "Label", leadingVisual: layout === "list" || layout === "row" ? undefined : picture, defaultChecked: chosen })}
    </div>))))}
  {["page", "raised", "recessed", "tile", "well"].map(ground => <div key={ground} data-area-ground={ground} style={{ backgroundColor: `var(--area-bg-${ground === "raised" ? "surface" : ground === "recessed" ? "subtle" : ground})` }}>
    {["checkbox", "radio"].flatMap(family => [["surface", false], ["surface", true], ["soft", false]].map(([variant, chosen]) =>
      <div key={family + variant + chosen} data-on={[family, variant, chosen ? "chosen" : "not chosen"].join(" ")}>{card(family, { name: [ground, family, variant, chosen].join(), variant, layout: "preview", label: "Label", leadingVisual: picture, defaultChecked: chosen })}</div>))}
  </div>)}
  {["checkbox", "radio"].flatMap(family => ["surface", "soft"].flatMap(variant => ["md", "lg"].map(size =>
    <div key={[family, variant, size].join()} data-tall={[family, variant, size].join(" ")}>{card(family, { variant, layout: "media-row", size, label: "Label", caption: LONG, leadingVisual: picture })}</div>)))}
</div>;
createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
