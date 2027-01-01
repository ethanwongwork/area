import { test } from "node:test";
import assert from "node:assert/strict";
import { createTypeahead, menuMove, stepEnabled } from "../dist/modules/components/list-keys.js";

const rows = ["New file", "New folder", "Open", "Rename", "Nest"];
const at = (from, extra) => ({ count: rows.length, from, text: i => rows[i], ...extra });

test("typeahead: a repeated letter cycles, a longer run may stay, and the window ends a run (SF-44)", () => {
  let clock = 0;
  const t = createTypeahead(() => clock);
  let row = -1;
  const seen = [];
  for (let i = 0; i < 4; i++) seen.push(row = t.find("n", at(row)));
  assert.deepEqual(seen, [0, 1, 4, 0]);
  clock += 1001;
  assert.equal(t.typing(), false);
  assert.equal(t.find("n", at(0)), 1);
  assert.equal(t.find("e", at(1)), 1, "a run that still names the row stays on it");
  assert.equal(t.find("w", at(1)), 1);
  assert.equal(t.find(" ", at(1)), 1);
  assert.equal(t.find("x", at(1)), -1, "nothing starts with the run");
  assert.equal(t.typing(), true);
  clock += 1001;
  assert.equal(t.find("o", at(1)), 2);
  assert.equal(t.find("r", at(2, { restart: true })), 3, "Tree view starts again from the last letter");
  clock += 1001;
  assert.equal(t.find("n", at(-1, { enabled: i => i > 1 })), 4);
});

test("menuMove wraps, and Up from the menu itself lands on the last row, not the one before it (SF-44)", () => {
  assert.equal(menuMove("ArrowUp", -1, 4), 3);
  assert.equal(menuMove("ArrowDown", -1, 4), 0);
  assert.equal(menuMove("ArrowUp", 0, 4), 3);
  assert.equal(menuMove("ArrowDown", 3, 4), 0);
  assert.equal(menuMove("End", 0, 4), 3);
  assert.equal(menuMove("a", 0, 4), undefined);
});

test("stepEnabled skips what is off, wraps, and says -1 when nothing is on", () => {
  const on = i => i !== 1 && i !== 3;
  assert.equal(stepEnabled(0, 1, 4, on), 2);
  assert.equal(stepEnabled(2, 1, 4, on), 0);
  assert.equal(stepEnabled(-1, -1, 4, on), 2);
  assert.equal(stepEnabled(-1, 1, 4, () => false), -1);
  assert.equal(stepEnabled(0, 1, 0, on), -1);
});
