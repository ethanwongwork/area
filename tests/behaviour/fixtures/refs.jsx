// Refs fixture (quality 2026-12-11, A3): fixtures/ref-churn.jsx on the workspace's React 19.
import { createRoot } from "react-dom/client";
import { version } from "react";
import { RefChurn } from "./ref-churn.jsx";
import "@area/styles/area.css";

window.__react = version;
createRoot(document.getElementById("root")).render(<RefChurn />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
