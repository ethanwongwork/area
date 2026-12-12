import { createRoot } from "react-dom/client";
import { Studio } from "./studio.tsx";
import { keepTokensFrozen } from "./token-freeze.ts";

// The platform decides the Titlebar's start inset (macOS traffic lights); a browser has none.
if (window.areaDesktop) document.documentElement.setAttribute("data-platform", window.areaDesktop.platform);
// Colour tokens as colours, not formulas, before anything is drawn with them (src/token-freeze.ts).
keepTokensFrozen();
createRoot(document.getElementById("studio")!).render(<Studio />);
