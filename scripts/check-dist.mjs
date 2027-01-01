/** `prepack` for every package: stops `npm pack` and `npm publish` when the package is not built, so none goes out empty. */
import { existsSync, readFileSync } from "node:fs";

const { name, exports } = JSON.parse(readFileSync("package.json", "utf8"));
const files = value => typeof value === "string" ? [value] : Object.values(value).flatMap(files);
const missing = files(exports).filter(path => !path.includes("*") && !existsSync(path));
if (missing.length) {
  console.error(`${name} is not built (missing ${missing.join(", ")}). At the root, run \`npm run build\`, then \`npm run build -w ${name}\`.`);
  process.exit(1);
}
