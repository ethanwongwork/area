// The same scenarios on React 18.3, whose StrictMode runs each effect twice as it mounts (K-10).
import { behaviour } from "../suite.mjs";
import { openChange } from "../open-change.mjs";

behaviour("react18-open-change", ({ it }) => openChange(it, ["", "?held&strict"]));
