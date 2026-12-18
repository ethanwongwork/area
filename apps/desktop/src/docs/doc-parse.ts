/**
 * A design document's file format (docs/research/doc-blocks-2026-12-15): Markdown, so the file reads in any editor, any
 * repository and any chat, plus fenced blocks named `area:<block>` for what Markdown has no words for (a frame holding a
 * live design, do and don't, variations, a bento, a chart, numbers, a diagram). A tool that does not know the blocks
 * shows them as code; Area draws them.
 *
 * A document is a list of chunks, each the source of one block: a heading, a run of text, a table, a fence. A chunk is
 * what the editor moves, removes and rewrites, and the file is the chunks joined by blank lines, so editing one block
 * never rewrites another. Pure, so it is tested on its own (apps/desktop/tests/doc-parse.test.ts) and parses text that is
 * still streaming in (a chat's reply): every pass consumes at least one line, and an unclosed fence is a block so far.
 */

/** A row of a block that lists things (a variation, a cell, a step, a number): its keys as written. */
export type DocItem = Readonly<Record<string, string>>;
export interface DocEdge { from: string; to: string; label?: string }

/** An `area:<name>` block: its settings, its rows, its table, its arrows, and what is left as words. */
export interface AreaBlock {
  name: string;
  props: Readonly<Record<string, string>>;
  items: readonly DocItem[];
  table?: { head: string[]; rows: string[][] };
  edges: readonly DocEdge[];
  /** Lines that are none of the above, joined: a note's words, a fact list's lines. */
  text: string;
  /** The fence has not closed yet (a reply still streaming). */
  open: boolean;
}

export const AREA_FENCE = "area:";
/** The blocks the kit draws, in the order the Add menu lists them. */
export const BLOCK_NAMES = ["frame", "do", "variations", "bento", "chart", "stats", "facts", "note", "diagram", "steps", "colors"] as const;
export type BlockName = (typeof BLOCK_NAMES)[number];

const FENCE = /^\s*(`{3,})(\S*)\s*$/;
const HEADING = /^#{1,6}\s/;
const KEY = /^([a-z][a-z-]*):\s*(.*)$/;
const ITEM = /^-\s+(.*)$/;
const EDGE = /^(.+?)\s*->\s*([^:]+?)(?::\s*(.*))?$/;
const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map(cell => cell.trim());

/** The document's chunks: the source of each block, in order, without the blank lines between them. */
export function chunks(markdown: string): string[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) { i++; continue; }
    const fence = line.match(FENCE);
    if (fence) {
      const from = i++;
      // A fence closes on a line of at least as many ticks and nothing else.
      while (i < lines.length && !(lines[i]!.trim().startsWith(fence[1]!) && /^\s*`+\s*$/.test(lines[i]!))) i++;
      i++;
      out.push(lines.slice(from, i).join("\n"));
      continue;
    }
    if (HEADING.test(line) || /^\s*(-{3,}|\*{3,})\s*$/.test(line)) { out.push(line); i++; continue; }
    const from = i++;
    while (i < lines.length && lines[i]!.trim() && !FENCE.test(lines[i]!) && !HEADING.test(lines[i]!)) i++;
    out.push(lines.slice(from, i).join("\n"));
  }
  return out;
}

/** The chunks as one file again. */
export const join = (list: readonly string[]) => list.map(chunk => chunk.trim()).filter(Boolean).join("\n\n") + "\n";

/** A chunk's `area:` block, or null when it is plain Markdown. */
export function areaBlock(chunk: string): AreaBlock | null {
  const lines = chunk.split("\n");
  const fence = lines[0]?.match(FENCE);
  if (!fence || !fence[2]!.startsWith(AREA_FENCE)) return null;
  const last = lines.at(-1) ?? "";
  const open = lines.length < 2 || !(last.trim().startsWith(fence[1]!) && /^\s*`+\s*$/.test(last));
  const body = lines.slice(1, open ? undefined : -1);
  const name = fence[2]!.slice(AREA_FENCE.length);
  const props: Record<string, string> = {};
  const items: Array<Record<string, string>> = [];
  const edges: DocEdge[] = [];
  const text: string[] = [];
  let table: AreaBlock["table"];
  let item: Record<string, string> | null = null;
  for (let i = 0; i < body.length; i++) {
    const raw = body[i]!, line = raw.trim();
    if (!line) { item = null; continue; }
    if (line.startsWith("|")) {
      if (!table) { table = { head: cells(line), rows: [] }; if (/^\|?\s*:?-{3,}/.test(body[i + 1]?.trim() ?? "")) i++; }
      else table.rows.push(cells(line));
      item = null;
      continue;
    }
    const start = line.match(ITEM);
    if (start) {
      item = {};
      items.push(item);
      const pair = start[1]!.match(KEY);
      if (pair) item[pair[1]!] = pair[2]!; else item.label = start[1]!;
      continue;
    }
    const pair = line.match(KEY);
    // A key under a row (indented) belongs to the row; at the margin it is the block's.
    if (pair && item && /^\s/.test(raw)) { item[pair[1]!] = pair[2]!; continue; }
    if (pair) { props[pair[1]!] = pair[2]!; item = null; continue; }
    const edge = name === "diagram" ? line.match(EDGE) : null;
    if (edge) { edges.push({ from: edge[1]!.trim(), to: edge[2]!.trim(), label: edge[3]?.trim() || undefined }); item = null; continue; }
    text.push(line);
  }
  return { name, props, items, table, edges, text: text.join("\n"), open };
}

/** A chunk that is one picture: `![alt](src "caption")`. */
export function imageOf(chunk: string): { alt: string; src: string; caption?: string } | null {
  const match = chunk.trim().match(/^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)$/);
  return match ? { alt: match[1]!, src: match[2]!, caption: match[3] } : null;
}

export const isDivider = (chunk: string) => /^\s*(-{3,}|\*{3,})\s*$/.test(chunk);

/** A chunk's heading, or null. */
export function headingOf(chunk: string): { level: number; text: string } | null {
  const match = chunk.match(/^(#{1,6})\s+(.*)$/);
  return match && !chunk.includes("\n") ? { level: match[1]!.length, text: match[2]!.trim() } : null;
}

/** Writes an `area:` block: its settings, its rows, its table and its arrows, in that order. */
export function writeArea(name: string, parts: { props?: Record<string, string | undefined>; items?: readonly DocItem[]; table?: { head: string[]; rows: string[][] }; edges?: readonly DocEdge[]; text?: string }): string {
  const out = ["```" + AREA_FENCE + name];
  for (const [key, value] of Object.entries(parts.props ?? {})) if (value !== undefined && value !== "") out.push(`${key}: ${value}`);
  if (parts.text) out.push(parts.text);
  for (const item of parts.items ?? []) Object.entries(item).forEach(([key, value], index) => out.push(`${index ? "  " : "- "}${key}: ${value}`));
  if (parts.table) {
    out.push(`| ${parts.table.head.join(" | ")} |`, `| ${parts.table.head.map(() => "---").join(" | ")} |`);
    for (const row of parts.table.rows) out.push(`| ${row.join(" | ")} |`);
  }
  for (const edge of parts.edges ?? []) out.push(`${edge.from} -> ${edge.to}${edge.label ? `: ${edge.label}` : ""}`);
  out.push("```");
  return out.join("\n");
}

/** What the Add menu puts in for each block: a small, whole example the writer changes. */
export const STARTERS: Record<BlockName | "heading" | "text" | "table" | "image" | "code" | "divider", string> = {
  heading: "## Heading",
  text: "Text",
  table: "| Name | Value |\n| --- | --- |\n| Label | 0 |",
  image: "![Description](images/david-tee.jpg \"Caption\")",
  code: "```tsx\n<Button>Action</Button>\n```",
  divider: "---",
  frame: writeArea("frame", { props: { title: "Title", meta: "Metadata", demo: "button/default" } }),
  do: writeArea("do", { items: [{ do: "What to do", demo: "button/default" }, { dont: "What to avoid", demo: "button/disabled" }] }),
  variations: writeArea("variations", { items: [{ label: "Small", demo: "button/size-small" }, { label: "Medium", demo: "button/size-medium" }, { label: "Large", demo: "button/size-large" }] }),
  bento: writeArea("bento", { items: [{ span: "2", title: "Title", demo: "button/default" }, { title: "Label", value: "0" }, { title: "Label", color: "action-solid" }] }),
  chart: writeArea("chart", { props: { title: "Title", kind: "bar" }, table: { head: ["Label", "Value"], rows: [["One", "4"], ["Two", "8"], ["Three", "6"]] } }),
  stats: writeArea("stats", { items: [{ label: "Label", value: "0" }, { label: "Label", value: "0" }, { label: "Label", value: "0" }] }),
  facts: writeArea("facts", { text: "Status: In review\nOwner: David Tee" }),
  note: writeArea("note", { props: { tone: "info" }, text: "Text" }),
  diagram: writeArea("diagram", { props: { title: "Title" }, edges: [{ from: "One", to: "Two" }, { from: "Two", to: "Three" }] }),
  steps: writeArea("steps", { items: [{ label: "First", text: "Description" }, { label: "Second", text: "Description" }] }),
  colors: writeArea("colors", { items: [{ label: "Action", token: "action-solid" }, { label: "Success", token: "success-solid" }, { label: "Danger", token: "danger-solid" }] }),
};
