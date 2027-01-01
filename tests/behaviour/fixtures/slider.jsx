// Slider fixture: every variant, size, label place and orientation of the single-value Slider, a step glide, a right-to-
// left one, a disabled one and a Slider range, each in <div data-slider="<name>"> with room around it, so a real press
// and drag can read whether the value moves. window.__log records onValueChange and onValueCommit by name.
import { createRoot } from "react-dom/client";
import { Slider, SliderRange } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const log = name => ({
  onValueChange: value => window.__log.push([name, "change", value]),
  onValueCommit: value => window.__log.push([name, "commit", value]),
});
const SLIDERS = {
  ...Object.fromEntries(["rail", "track", "bar"].flatMap(variant => ["sm", "md", "lg"].map(size =>
    [`${variant}-${size}`, { variant, size }]))),
  inside: { variant: "bar", labelPosition: "inside", label: "Opacity" },
  top: { labelPosition: "top", label: "Opacity", readout: true },
  inline: { label: "Opacity", readout: true },
  ends: { startLabel: "Low", endLabel: "High" },
  steps: { step: 10, stepMarks: true },
  origin: { origin: 50 },
  vertical: { orientation: "vertical", style: { "--area-slider-block-size": "200px" } },
  "vertical-bar": { orientation: "vertical", variant: "bar", style: { "--area-slider-block-size": "200px" } },
  rtl: { dir: "rtl" },
  disabled: { disabled: true },
};

function App() {
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 240px)", gap: 40 }}>
    {Object.entries(SLIDERS).map(([name, { dir, ...props }]) => <div key={name} data-slider={name} dir={dir}>
      <Slider aria-label={name} defaultValue={40} {...log(name)} {...props} />
    </div>)}
    <div data-slider="range"><SliderRange aria-label="range" inputs={false} defaultValue={[20, 60]} {...log("range")} /></div>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
