#!/usr/bin/env node
// The `area` command (audit X1, 2026-12-15). Installed, it runs the compiled modules (dist/modules), since Node
// refuses to strip types from a file under node_modules. In an Area checkout it runs the TypeScript sources directly
// (Node 22.18+ strips types), as @area/tokens' build does, so it never runs a stale build of them.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const source = new URL("../src/cli.ts", import.meta.url);
const installed = /[\\/]node_modules[\\/]/.test(fileURLToPath(import.meta.url)) || !existsSync(source);
await import(installed ? "../dist/modules/cli.js" : "../src/cli.ts");
