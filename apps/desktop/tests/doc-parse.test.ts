// A design document's format (src/docs/doc-parse.ts): chunks, `area:` blocks, and writing a file back. Run:
//   node --test apps/desktop/tests/doc-parse.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { areaBlock, BLOCK_NAMES, chunks, headingOf, imageOf, isDivider, join, STARTERS, writeArea } from "../src/docs/doc-parse.ts";

const sample = readFileSync(new URL("../src/content/docs/button-handoff.area.md", import.meta.url), "utf8");

test("a file is its chunks joined: splitting and joining the sample changes nothing", () => {
  assert.equal(join(chunks(sample)), sample);
  assert.equal(join(chunks(join(chunks(sample)))), sample);
});

test("a heading is its own chunk, a fence runs to its close, text runs to a blank line", () => {
  const list = chunks("# Title\nLede\nmore\n\n```area:note\nA\n\nB\n```\n---\n| A |\n| --- |\n| 1 |");
  assert.deepEqual(list, ["# Title", "Lede\nmore", "```area:note\nA\n\nB\n```", "---", "| A |\n| --- |\n| 1 |"]);
  assert.deepEqual(headingOf(list[0]!), { level: 1, text: "Title" });
  assert.ok(isDivider(list[3]!));
});

test("an area block reads settings, rows, a table and words", () => {
  const block = areaBlock("```area:chart\ntitle: Use\nkind: bar\n| Day | Count |\n| --- | --- |\n| Mon | 4 |\n```")!;
  assert.equal(block.name, "chart");
  assert.deepEqual(block.props, { title: "Use", kind: "bar" });
  assert.deepEqual(block.table, { head: ["Day", "Count"], rows: [["Mon", "4"]] });
  const rows = areaBlock("```area:do\n- do: One action\n  demo: button/default\n- dont: Two\n```")!;
  assert.deepEqual(rows.items, [{ do: "One action", demo: "button/default" }, { dont: "Two" }]);
  const facts = areaBlock("```area:facts\nStatus: In review\nOwner: David Tee\n```")!;
  assert.equal(facts.text, "Status: In review\nOwner: David Tee");
  assert.deepEqual(facts.props, {});
});

test("arrows are read in a diagram only", () => {
  const diagram = areaBlock("```area:diagram\nRest -> Hover: Pointer over\nHover -> Rest\n- id: Rest\n  note: Nothing moves.\n```")!;
  assert.deepEqual(diagram.edges, [{ from: "Rest", to: "Hover", label: "Pointer over" }, { from: "Hover", to: "Rest", label: undefined }]);
  assert.deepEqual(diagram.items, [{ id: "Rest", note: "Nothing moves." }]);
  assert.equal(areaBlock("```area:note\nA -> B\n```")!.text, "A -> B");
});

test("plain Markdown and other fences are not area blocks; a picture is read", () => {
  assert.equal(areaBlock("```tsx\n<Button />\n```"), null);
  assert.equal(areaBlock("Text"), null);
  assert.deepEqual(imageOf('![David Tee](images/david-tee.jpg "A portrait")'), { alt: "David Tee", src: "images/david-tee.jpg", caption: "A portrait" });
  assert.equal(imageOf("Text with ![a](b) inside"), null);
});

test("a block still streaming in is read so far, at every length", () => {
  for (const chunk of chunks(sample)) for (let end = 0; end <= chunk.length; end++) areaBlock(chunk.slice(0, end));
  for (let end = 0; end <= sample.length; end += 7) chunks(sample.slice(0, end));
  const open = areaBlock("```area:stats\n- label: Variants\n  value: 28")!;
  assert.ok(open.open);
  assert.deepEqual(open.items, [{ label: "Variants", value: "28" }]);
});

test("every block has a starter that reads back as that block, and writing a block reads back the same", () => {
  for (const name of BLOCK_NAMES) assert.equal(areaBlock(STARTERS[name])?.name, name);
  const written = writeArea("variations", { props: { columns: "3" }, items: [{ label: "Small", demo: "button/size-small" }] });
  const read = areaBlock(written)!;
  assert.deepEqual(read.props, { columns: "3" });
  assert.deepEqual(read.items, [{ label: "Small", demo: "button/size-small" }]);
});
