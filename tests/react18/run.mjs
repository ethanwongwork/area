// npm run test:react18 (quality 2026-12-11, R2): @area/react on React 18.3, the older declared peer. Installs React
// 18.3 into tests/react18/node_modules when missing (its own lockfile, apart from the workspace's React 19), then
// runs the server render (react18.test.mjs) and the browser suite (tests/behaviour, suite "react18"). Needs
// packages/react built (npm run build -w @area/react).
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { installReact18 } from "./install.mjs";

const repo = fileURLToPath(new URL("../..", import.meta.url));
const step = (command, args) => {
  const r = spawnSync(command, args, { cwd: repo, stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
installReact18();
step(process.execPath, ["--test", "tests/react18/react18.test.mjs"]);
step(process.execPath, ["tests/behaviour/run.mjs", "react18"]);
