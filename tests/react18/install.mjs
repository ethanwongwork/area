// Installs React 18.3 into tests/react18/node_modules when it is missing, from tests/react18/package-lock.json, apart
// from the workspace's React 19. Used by npm run test:react18 and by the behaviour harness's react18 fixture.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

export function installReact18() {
  if (existsSync(new URL("./node_modules/react/package.json", import.meta.url))) return;
  console.log("react18: installing React 18.3 into tests/react18/node_modules");
  const r = spawnSync("npm", ["ci", "--no-audit", "--no-fund", "--ignore-scripts"], { cwd: fileURLToPath(new URL(".", import.meta.url)), stdio: ["ignore", "inherit", "inherit"] });
  if (r.status !== 0) throw new Error(`npm ci in tests/react18 failed (exit ${r.status})`);
}
