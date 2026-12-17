/**
 * Labs › Docs (owner, 2026-12-15: "documentation artifacts that can exist as standalone files in projects … editable
 * notion style document feeds … a toolkit of blocks … used to handoff and support designs", and "to make the chat
 * experience more visual and less text based"): the document kit beside the Feed and Chat kits. Record and rules:
 * docs/research/doc-blocks-2026-12-15.
 *
 * Four views, the Canvas bar's first menu:
 *   Document   a whole handoff document (src/content/docs/button-handoff.area.md, a real file), read or edited
 *   Blocks     every block, one section each, with what was written to draw it
 *   Chat       the same blocks in a reply, in a chat's column
 *   Source     the file as text
 * Width, as the Chat kit's: Column 768 (the reading column), Split 456, Panel 268. The blocks answer to the document's
 * own width, so one file reads in the Canvas, beside a chat and in a panel.
 *
 * Location: #labs/docs.
 */
import { useState, type CSSProperties } from "react";
import { Button, CodeBlock, Message, PanelSection, useToaster } from "@area/react";
import { CheckIcon, CopyIcon, PencilIcon } from "@area/icons";
import { Workspace } from "../studio.tsx";
import { CanvasSection, CARD_SCOPE, FEED_CODE } from "../tile.tsx";
import { useViewOption, ViewControls, ViewFilter, ViewLead } from "../view-controls.tsx";
import { Facts } from "../facts.tsx";
import { appScale } from "../app-scale.ts";
import { readStored, writeStored } from "../storage.ts";
import { Markdown } from "../chat/markdown.tsx";
import { Document } from "../docs/doc-view.tsx";
import { BLOCK_NAMES, chunks, STARTERS } from "../docs/doc-parse.ts";
import { chunkName } from "../docs/doc-blocks.tsx";
import SAMPLE from "../content/docs/button-handoff.area.md";

type View = "document" | "blocks" | "chat" | "source";
const VIEWS: ReadonlyArray<{ value: View; label: string }> = [
  { value: "document", label: "Document" }, { value: "blocks", label: "Blocks" }, { value: "chat", label: "Chat" }, { value: "source", label: "Source" },
];
type Width = "panel" | "split" | "column";
const WIDTHS: ReadonlyArray<{ value: Width; label: string; px: number }> = [
  { value: "column", label: "Column", px: 768 }, /* spec: the app's reading column */
  { value: "split", label: "Split", px: 456 }, /* spec: the Chat kit's Split */
  { value: "panel", label: "Panel", px: 268 }, /* spec: the Chat kit's Panel */
];
const STORE = "docs-lab:button-handoff";

/** The blocks the kit lists: Markdown's own first, then the named ones, each as the sample document writes it (its first
 *  use there), else as the Add menu starts it. */
const MARKDOWN_BLOCKS = [
  ["Title", "# Title"], ["Heading", "## Heading"],
  ["Text", "Reading text, 15 on 22. A document says one thing a paragraph, in at most 80 characters a line, with `code`, **strong** words and [links](#labs/docs) inline."],
  ["List", "- One thing\n- Another thing\n- A third thing"],
  ["Table", "| Token | Use | Value |\n| --- | --- | --- |\n| `space-4` | Icon to label | 4 |\n| `space-8` | Related controls | 8 |\n| `space-16` | Card padding | 16 |"],
  ["Code", STARTERS.code], ["Picture", STARTERS.image], ["Quote", "> A quote, or a line said by someone else."],
] as const;
const sampleChunks = chunks(SAMPLE);
const NAMED_BLOCKS = BLOCK_NAMES.map(name => sampleChunks.find(chunk => chunk.startsWith("```area:" + name)) ?? STARTERS[name]);

/** A reply that answers with blocks, not paragraphs. */
const REPLY = [
  "Here are the three sizes, and when each one is used.",
  sampleChunks.find(chunk => chunk.startsWith("```area:variations"))!,
  "Medium is the default. Use Small inside a toolbar or a table row, and Large for the one action of a page.",
  sampleChunks.find(chunk => chunk.startsWith("```area:do"))!,
  sampleChunks.find(chunk => chunk.startsWith("```area:chart"))!,
  "Want me to apply Medium to the settings page?",
].join("\n\n");

export function DocsLabPage() {
  const [view, setView] = useViewOption<View>("docs-lab:view", "document", VIEWS.map(entry => entry.value));
  const [width, setWidth] = useViewOption<Width>("docs-lab:width", "column", WIDTHS.map(entry => entry.value));
  const [text, setText] = useState(() => readStored<string>(STORE, SAMPLE));
  const [editing, setEditing] = useState(false);
  const toast = useToaster();
  const chosen = WIDTHS.find(entry => entry.value === width)!;
  const change = (next: string) => { setText(next); writeStored(STORE, next); };
  const frame = { className: "studio-docs__frame", style: { "--_doc-width": `${chosen.px}px` } as CSSProperties };
  const list = chunks(text);
  const pair = (name: string, source: string) => (
    <CanvasSection key={name + source.slice(0, 24)} id={`docs-${name.toLowerCase().replace(/[^a-z]+/g, "-")}`} title={name}>
      <div className="studio-docs__pair">
        <div {...frame}><Document text={source} label={name} /></div>
        <div className="studio-docs__source"><CodeBlock code={source} language="markdown" lineNumbers={false} {...FEED_CODE} {...appScale()} /></div>
      </div>
    </CanvasSection>
  );
  return (
    <Workspace
      canvasTitle="Docs"
      canvasLead={
        <ViewLead>
          <ViewFilter label="View" align="start" value={view} onChange={setView} options={VIEWS} />
          <ViewFilter label="Width" align="start" value={width} onChange={setWidth} options={WIDTHS} />
        </ViewLead>
      }
      canvasActions={
        <ViewControls>
          {text !== SAMPLE ? <Button size="sm" variant="ghost" tone="neutral" onClick={() => { change(SAMPLE); setEditing(false); }}>Reset</Button> : null}
          <Button size="sm" variant="ghost" tone="neutral" icon={<CopyIcon />} onClick={() => { void navigator.clipboard.writeText(text).then(() => toast.show({ message: "Markdown copied" })); }}>Copy Markdown</Button>
          {view === "document" ? <Button size="sm" variant={editing ? "solid" : "soft"} tone="neutral" icon={editing ? <CheckIcon /> : <PencilIcon />} aria-pressed={editing} onClick={() => setEditing(!editing)}>{editing ? "Done" : "Edit"}</Button> : null}
        </ViewControls>
      }
      canvas={
        <div className="studio-sections studio-feed studio-docs" style={{ containerType: "inline-size" }}>
          {view === "document" ? (
            <div {...frame}><Document text={text} onChange={editing ? change : undefined} label="Button" /></div>
          ) : view === "source" ? (
            <div {...frame}><CodeBlock code={text} language="markdown" lineNumbers {...FEED_CODE} {...appScale()} /></div>
          ) : view === "chat" ? (
            <div {...frame}>
              <div className="studio-chat" data-area-stroke={CARD_SCOPE["data-area-stroke"]}>
                <Message author="user" authorName="You">Which button size should I use?</Message>
                <Message author="assistant" authorName="Assistant" className="studio-response"><Markdown text={REPLY} /></Message>
              </div>
            </div>
          ) : (
            <>
              {MARKDOWN_BLOCKS.map(([name, source]) => pair(name, source))}
              {NAMED_BLOCKS.map(source => pair(chunkName(source), source))}
            </>
          )}
        </div>
      }
      inspector={
        <PanelSection heading="Document">
          <Facts label="Document" items={[["File", "button-handoff.area.md"], ["Blocks", `${list.length}`], ["Width", `${chosen.label}, ${chosen.px}`], ["Kinds", `${MARKDOWN_BLOCKS.length + BLOCK_NAMES.length}`]]} />
        </PanelSection>
      }
    />
  );
}
