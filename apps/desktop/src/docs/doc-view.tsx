/**
 * A design document, drawn and edited (docs/research/doc-blocks-2026-12-15): one column of blocks, each a chunk of the
 * file (doc-parse.ts). Reading, it is the blocks alone. Editing, each block gains a handle in the gutter before it,
 * on hover or focus, so nothing covers the block; it opens the block's menu (Edit, Add below, Duplicate, Move up, Move
 * down, Remove):
 *
 *   words     a title, a heading or a paragraph is typed in place, as its Markdown; Enter starts the next paragraph,
 *             Escape leaves it as it was, and emptied it is removed
 *   the rest  Edit opens the block's source over it, and the block redraws as it is typed
 *
 * The file is the chunks joined by blank lines, so a change to one block rewrites only that block's lines.
 */
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Button, Menu, MenuItem, MenuLabel, MenuSeparator, MenuSub, Textarea } from "@area/react";
import { AddIcon, ArrowDownIcon, ArrowUpIcon, BarChartIcon, CheckIcon, CodeIcon, ColumnsIcon, DuplicateIcon, FrameIcon, GridIcon, GripVerticalIcon, HeadingIcon, ImageIcon, InfoIcon, LayoutDashboardIcon, ListIcon, MinusIcon, PaletteIcon, PencilIcon, TableIcon, TextIcon, TrashIcon, WorkflowIcon } from "@area/icons";
import { areaBlock, chunks, headingOf, imageOf, isDivider, join, STARTERS } from "./doc-parse.ts";
import { Chunk, chunkName } from "./doc-blocks.tsx";

type Starter = keyof typeof STARTERS;
/** The Add menu: words first, then pictures of designs, then data. */
const ADD: ReadonlyArray<{ heading: string; items: ReadonlyArray<{ id: Starter; label: string; icon: React.ReactNode }> }> = [
  { heading: "Words", items: [
    { id: "heading", label: "Heading", icon: <HeadingIcon /> }, { id: "text", label: "Text", icon: <TextIcon /> },
    { id: "note", label: "Note", icon: <InfoIcon /> }, { id: "code", label: "Code", icon: <CodeIcon /> }, { id: "divider", label: "Rule", icon: <MinusIcon /> },
  ] },
  { heading: "Designs", items: [
    { id: "frame", label: "Frame", icon: <FrameIcon /> }, { id: "do", label: "Do and don't", icon: <CheckIcon /> },
    { id: "variations", label: "Variations", icon: <GridIcon /> }, { id: "bento", label: "Bento", icon: <LayoutDashboardIcon /> },
    { id: "image", label: "Picture", icon: <ImageIcon /> }, { id: "colors", label: "Colors", icon: <PaletteIcon /> },
  ] },
  { heading: "Data", items: [
    { id: "table", label: "Table", icon: <TableIcon /> }, { id: "chart", label: "Chart", icon: <BarChartIcon /> },
    { id: "stats", label: "Numbers", icon: <ColumnsIcon /> }, { id: "facts", label: "Facts", icon: <ListIcon /> },
    { id: "diagram", label: "Diagram", icon: <WorkflowIcon /> }, { id: "steps", label: "Steps", icon: <ListIcon /> },
  ] },
];

/** A chunk typed in place: a heading, or text with no block marks of its own. */
const isWords = (source: string) => !areaBlock(source) && !imageOf(source) && !isDivider(source) && !source.includes("\n") && !/^\s*(```|\||>|[-*+]\s|\d+[.)]\s)/.test(source);

/** The Add menu's rows: every block, grouped. */
function AddRows({ onAdd }: { onAdd: (source: string, words: boolean) => void }) {
  return (
    <>
      {ADD.map((group, index) => (
        <span key={group.heading} style={{ display: "contents" }}>
          {index ? <MenuSeparator /> : null}
          <MenuLabel>{group.heading}</MenuLabel>
          {group.items.map(item => <MenuItem key={item.id} icon={item.icon} onClick={() => onAdd(STARTERS[item.id], item.id === "heading" || item.id === "text")}>{item.label}</MenuItem>)}
        </span>
      ))}
    </>
  );
}

/** Words typed in place, as their Markdown: the block's own type style while typing (a heading keeps its size). */
function Words({ source, onCommit, onCancel, onNext }: { source: string; onCommit: (text: string) => void; onCancel: () => void; onNext: (text: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const done = useRef(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.textContent = source;
    element.focus();
    const range = document.createRange();
    range.selectNodeContents(element);
    // A starter's placeholder word is replaced by typing; real words keep the caret at their end.
    if (source !== STARTERS.text && source !== STARTERS.heading) range.collapse(false);
    else if (source === STARTERS.heading && element.firstChild) range.setStart(element.firstChild, 3);
    const selection = getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    // Once, as typing starts: `source` is what it started from.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const text = () => (ref.current?.textContent ?? "").replace(/\n+/g, " ").trim();
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); done.current = true; onNext(text()); }
    else if (event.key === "Escape") { event.preventDefault(); done.current = true; onCancel(); }
  };
  const heading = headingOf(source);
  return (
    <div ref={ref} className={heading ? "studio-doc__heading studio-doc__typing" : "studio-doc__text studio-doc__typing"} data-level={heading ? Math.min(3, heading.level) : undefined}
      contentEditable="plaintext-only" suppressContentEditableWarning role="textbox" aria-multiline="false" aria-label={chunkName(source)} spellCheck
      onKeyDown={keys} onBlur={() => { if (!done.current) onCommit(text()); }} />
  );
}

export interface DocumentProps {
  /** The file's text. */
  text: string;
  /** Editing: the blocks' tools show, and each change answers with the whole file. Left out, the document is read only. */
  onChange?: (text: string) => void;
  /** A document in a chat's reply: the chat's frame inset and no title step. */
  label?: string;
}

/** A document: its blocks down one column, a block gap apart. */
export function Document({ text, onChange, label = "Document" }: DocumentProps) {
  // The block being typed in or whose source is open, by its place.
  const [open, setOpenAt] = useState<number | null>(null);
  // A source being rewritten: the blocks as they were when it opened, and its text now. The text may be several blocks
  // for a moment (a blank line typed in it), so the blocks are counted from the start, not from the file, until Done.
  // `written` is the file as the draft last wrote it: when the file is anything else (Reset, another writer), or editing
  // ended, the draft is over.
  const [draft, setDraft] = useState<{ index: number; base: string[]; value: string; written: string } | null>(null);
  const live = onChange && draft && draft.written === text ? draft : null;
  const list = live ? live.base.map((source, index) => index === live.index ? live.value : source) : chunks(text);
  const setOpen = (index: number | null) => { setOpenAt(index); setDraft(null); };
  const editing = Boolean(onChange);
  const write = (next: string[], then: number | null = null) => { setOpen(then); onChange?.(join(next)); };
  const replace = (index: number, source: string, then: number | null = null) => {
    const next = [...list];
    if (source.trim()) next[index] = source; else next.splice(index, 1);
    write(next, then);
  };
  const insert = (index: number, source: string, typing: boolean) => { const next = [...list]; next.splice(index, 0, source); write(next, typing ? index : null); };
  const move = (index: number, by: number) => {
    const to = index + by;
    if (to < 0 || to >= list.length) return;
    const next = [...list];
    [next[index], next[to]] = [next[to]!, next[index]!];
    write(next);
  };
  if (!editing) {
    return <article className="studio-doc" aria-label={label}>{list.map((source, index) => <div key={index} className="studio-doc__block" data-block={kindOf(source)}><Chunk source={source} /></div>)}</article>;
  }
  return (
    <article className="studio-doc studio-doc--editing" aria-label={label}>
      {list.map((source, index) => {
        const name = chunkName(source), words = isWords(source), active = open === index && (words || Boolean(live));
        return (
          <div key={`${index}:${list.length}`} className="studio-doc__block" data-block={kindOf(source)} data-open={active ? "" : undefined}>
            <div className="studio-doc__tools">
              <Menu aria-label={`${name} block`} tooltip="Block" align="start"
                trigger={<Button size="sm" variant="ghost" tone="neutral" iconOnly icon={<GripVerticalIcon />} aria-label={`${name} block`} />}>
                <MenuLabel>{name}</MenuLabel>
                {words ? <MenuItem icon={<PencilIcon />} onClick={() => setOpen(index)}>Edit</MenuItem>
                  : <MenuItem icon={<PencilIcon />} onClick={() => { if (active) setOpen(null); else { setOpenAt(index); setDraft({ index, base: list, value: source, written: text }); } }}>{active ? "Done" : "Edit source"}</MenuItem>}
                <MenuSub label="Add below" icon={<AddIcon />}><AddRows onAdd={(added, typing) => insert(index + 1, added, typing)} /></MenuSub>
                <MenuItem icon={<DuplicateIcon />} onClick={() => insert(index + 1, source, false)}>Duplicate</MenuItem>
                <MenuSeparator />
                <MenuItem icon={<ArrowUpIcon />} disabled={index === 0} onClick={() => move(index, -1)}>Move up</MenuItem>
                <MenuItem icon={<ArrowDownIcon />} disabled={index === list.length - 1} onClick={() => move(index, 1)}>Move down</MenuItem>
                <MenuSeparator />
                <MenuItem icon={<TrashIcon />} onClick={() => replace(index, "")}>Remove</MenuItem>
              </Menu>
            </div>
            {words && active ? (
              <Words source={source}
                onCommit={typed => replace(index, typed)} onCancel={() => setOpen(null)}
                onNext={typed => { const next = [...list]; if (typed) { next[index] = typed; next.splice(index + 1, 0, STARTERS.text); write(next, index + 1); } else { next.splice(index, 1); write(next); } }} />
            ) : words ? (
              // Words open for typing on a click or Enter; a link inside them still opens.
              <div className="studio-doc__words" tabIndex={0} role="button" aria-label={`Edit ${name}`}
                onClick={event => { if (!(event.target as Element).closest("a")) setOpen(index); }}
                onKeyDown={event => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); setOpen(index); } }}>
                <Chunk source={source} />
              </div>
            ) : (
              <>
                {active ? (
                  <Textarea className="studio-doc__source" size="sm" variant="soft" fullWidth resize="vertical" aria-label={`${name} source`} spellCheck={false}
                    rows={Math.min(16, source.split("\n").length + 1)} defaultValue={source} autoFocus
                    onChange={event => { const value = event.target.value, base = live?.base ?? list, written = join(base.map((entry, at) => at === index ? value : entry)); setDraft({ index, base, value, written }); onChange?.(written); }}
                    onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); setOpen(null); } }} />
                ) : null}
                <Chunk source={source} />
              </>
            )}
          </div>
        );
      })}
      <div className="studio-doc__end">
        <Menu aria-label="Add a block" align="start" trigger={<Button size="sm" variant="ghost" tone="neutral" icon={<AddIcon />}>Add a block</Button>}>
          <AddRows onAdd={(added, typing) => insert(list.length, added, typing)} />
        </Menu>
      </div>
    </article>
  );
}

/** What a block is, for its spacing: a heading takes more room over it, a frame and a card sit on the column's edge. */
function kindOf(source: string): string {
  const area = areaBlock(source);
  if (area) return area.name;
  const heading = headingOf(source);
  if (heading) return `h${Math.min(3, heading.level)}`;
  if (isDivider(source)) return "rule";
  if (imageOf(source)) return "image";
  return /^\s*```/.test(source) ? "code" : /^\s*\|/.test(source) ? "table" : "text";
}
