/**
 * The package as an install meets it (audit X1, 2026-12-15): Node refuses to strip types from a file under
 * node_modules, so the packed `area` command and the package's entry must run from compiled JavaScript. Builds the
 * package, packs it, unpacks it into a temp folder's node_modules and runs it from there.
 */
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, before, describe, it } from "node:test";

const PACKAGE = resolve(import.meta.dirname, "..");
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
let temp: string, installed: string, files: string[];

before(() => {
  temp = mkdtempSync(join(tmpdir(), "area-output-install-"));
  execFileSync(npm, ["run", "build"], { cwd: PACKAGE, stdio: "ignore" });
  const [packed] = JSON.parse(execFileSync(npm, ["pack", "--ignore-scripts", "--json", "--pack-destination", temp, "--cache", join(temp, ".npm-cache")], { cwd: PACKAGE, encoding: "utf8" })) as Array<{ filename: string; files: Array<{ path: string }> }>;
  files = packed!.files.map(file => file.path);
  installed = join(temp, "node_modules", "@area", "output");
  mkdirSync(installed, { recursive: true });
  execFileSync("tar", ["-xzf", join(temp, packed!.filename), "--strip-components=1", "-C", installed]);
});
after(() => { if (temp) rmSync(temp, { recursive: true, force: true }); });

describe("the installed package", () => {
  it("ships compiled modules and the command, and no TypeScript to strip", () => {
    assert.ok(files.includes("bin/area.mjs"), "bin/area.mjs is not packed");
    assert.ok(files.includes("dist/modules/cli.js") && files.includes("dist/modules/index.js"), "the compiled modules are not packed");
    assert.deepEqual(files.filter(file => /\.tsx?$/.test(file) && !file.endsWith(".d.ts")), [], "a TypeScript source is packed");
    const pkg = JSON.parse(readFileSync(join(installed, "package.json"), "utf8")) as { engines?: { node?: string }; exports: Record<string, unknown>; bin: Record<string, string> };
    assert.ok(pkg.engines?.node, "the package states no Node engines");
    for (const file of [pkg.bin.area!, "dist/modules/index.js", "dist/modules/index.d.ts"]) assert.ok(existsSync(join(installed, file)), `${file} is missing from the install`);
  });

  it("area --help runs from a temp folder", () => {
    const run = spawnSync(process.execPath, [join(installed, "bin", "area.mjs"), "--help"], { cwd: temp, encoding: "utf8" });
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, /^Usage: area init/);
    assert.match(run.stdout, /area build/);
    assert.match(run.stdout, /area check/);
    assert.match(run.stdout, /area mcp/);
  });

  it("area init writes a system from the installed command, and the entry imports", () => {
    const run = spawnSync(process.execPath, [join(installed, "bin", "area.mjs"), "init", "--name", "Starter"], { cwd: temp, encoding: "utf8" });
    assert.equal(run.status, 0, run.stderr);
    assert.ok(existsSync(join(temp, ".area", "system.json")), "area init wrote no .area/system.json");
    const entry = spawnSync(process.execPath, ["--input-type=module", "-e", 'const o = await import("@area/output"); console.log(typeof o.generate, typeof o.validate)'], { cwd: temp, encoding: "utf8" });
    assert.equal(entry.status, 0, entry.stderr);
    assert.equal(entry.stdout.trim(), "function function");
  });
});
