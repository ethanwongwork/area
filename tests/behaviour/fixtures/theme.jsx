// Theme fixture (audit R3, R4, 2026-12-15). #light, #dark and #system are Theme scopes at each theme value, each holding
// a probe painted with a light/dark pair (the page and the default ink), so the suite reads which side each one takes
// under an emulated `prefers-color-scheme`. #rerender re-renders the App with the same settings written inline;
// window.__renders counts the renders of a useTheme reader under a root Theme and under a nested one, which must not
// move when the settings don't change.
import { memo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Theme, useTheme } from "@area/react";
import "@area/styles/area.css";

window.__renders = { root: 0, nested: 0 };

const Reader = memo(function Reader({ name }) {
  const selection = useTheme();
  window.__renders[name]++;
  return <span id={`reader-${name}`} data-theme={selection.theme} data-density={selection.density}>{name}</span>;
});

const probe = { display: "block", inlineSize: 40, blockSize: 20, backgroundColor: "var(--area-bg-page)", color: "var(--area-fg-default)" };

function App() {
  const [count, setCount] = useState(0);
  const [density, setDensity] = useState("28");
  return <div style={{ display: "flex", gap: 16, padding: 24 }}>
    {["light", "dark", "system"].map(theme => <Theme key={theme} id={theme} value={{ theme }}><span className="probe" style={probe} /></Theme>)}
    <Theme id="outer" value={{ type: "13", density }}>
      <Reader name="root" />
      <Theme value={{ accent: "teal" }}><Reader name="nested" /></Theme>
    </Theme>
    <button id="rerender" type="button" onClick={() => setCount(count + 1)}>Re-render {count}</button>
    <button id="change" type="button" onClick={() => setDensity(density === "28" ? "32" : "28")}>Density</button>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
