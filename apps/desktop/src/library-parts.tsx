/**
 * The Library's shared parts (Labs › Library and Labs › Elements; owner, 2026-11-23, then 2026-11-25): an element's
 * Design controls, its sub-elements (Variants, Alternates, Versions), its files and the reader that opens them. Each is
 * built from Area components and the Inspector's own rows (inspector-rows.tsx), so the Library reads as the rest of the app.
 */
import { Fragment, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AssetRow, Button, CodeBlock, Count, Drawer, EditableText, FilePage, Input, Segmented, Select, Switch, Table, Tabs, Textarea } from "@area/react";
import { AddIcon, CodeIcon, DocumentIcon, FolderIcon, ImageIcon, LayersIcon, LinkIcon, SparkleIcon, TagIcon } from "@area/icons";
// @ts-expect-error — the highlighter is authored in JavaScript.
import { highlight } from "./content/highlight.mjs";
import { BarRow, RowField } from "./inspector-rows.tsx";
import { FEED_CODE, FEED_TABLE, TileGrid } from "./tile.tsx";
import { Markdown } from "./family-tabs.tsx";
import { drawItem, ElementCard, type DrawContext, type ElementControl, type ElementItem, type ElementState } from "./element-kit.tsx";
import { KIND, SUBS, type ElementGroup, type SubId } from "./element-kinds.ts";
import { InView } from "./library/in-view.tsx";
import { isElement, isFolder } from "./library/catalog.ts";
import { addFile, itemOf, renameFile } from "./library/store.ts";
import type { LibraryFile } from "./library/model.ts";

/** A tree row's or a tab's icon, by the element's group: one glyph a group, so the tree reads by kind. */
const GROUP_ICONS: Record<ElementGroup, ReactNode> = {
  color: <SparkleIcon />, type: <TagIcon />, foundations: <LayersIcon />, marks: <SparkleIcon />, imagery: <ImageIcon />,
  components: <LayersIcon />, screens: <ImageIcon />, marketing: <ImageIcon />, words: <DocumentIcon />, files: <DocumentIcon />, folders: <FolderIcon />,
};
export const kindIcon = (kind: string) => GROUP_ICONS[KIND.get(kind)?.group ?? "files"];

/** One control a row, as the Inspector draws a setting: a Segmented for up to four short names, a dropdown past that, a
 *  bar for a range, a field for words. */
export function ElementControls({ controls, state, onChange }: { controls: readonly ElementControl[]; state: ElementState; onChange: (key: string, value: string) => void }) {
  return (
    <div className="el-controls">
      {controls.map(control => {
        const value = state[control.key] ?? "";
        // A flag is one row: its name, then a switch at the row's end (2026-12-07; it was a label over an Off / On pair,
        // 62 tall each, so a Button's six flags filled the panel).
        if (control.type === "choice" && control.options.length === 2 && control.options.every(option => option.value === "true" || option.value === "false")) {
          return <Switch key={control.key} size="sm" label={control.label} labelPosition="start" fullWidth checked={value === "true"} onCheckedChange={on => onChange(control.key, String(on))} />;
        }
        if (control.type === "choice") {
          return (
            <RowField key={control.key} label={control.label}>
              {control.options.length <= 4
                ? <Segmented size="sm" fullWidth aria-label={control.label} value={value} onValueChange={next => onChange(control.key, next)} items={control.options.map(option => ({ value: option.value, label: option.label }))} />
                : <Select size="sm" variant="soft" fullWidth aria-label={control.label} value={value} onChange={event => onChange(control.key, event.currentTarget.value)}>
                    {control.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </Select>}
            </RowField>
          );
        }
        if (control.type === "range") {
          const shown = Number(value);
          const text = (at: number) => `${at}${control.unit ?? ""}`;
          return (
            <RowField key={control.key} label={control.label}>
              <BarRow name={control.label} shown={shown} readout={text} text={text} ch={5} onSet={at => onChange(control.key, String(at))}
                bar={{ size: "sm", min: control.min, max: control.max, step: control.step, value: shown, "aria-label": control.label, onValueChange: at => onChange(control.key, String(at)) }} />
            </RowField>
          );
        }
        return (
          <RowField key={control.key} label={control.label}>
            {control.multiline
              ? <Textarea size="sm" variant="soft" aria-label={control.label} rows={4} value={value} onChange={event => onChange(control.key, event.currentTarget.value)} />
              : <Input size="sm" variant="soft" aria-label={control.label} value={value} onChange={event => onChange(control.key, event.currentTarget.value)} />}
          </RowField>
        );
      })}
    </div>
  );
}

/* --- Sub-elements ------------------------------------------------------------------------------------------------- */

/** A sub-element: a variant, an alternate or a version, each an item with a state of its own. `group` is the axis a
 *  family's variant belongs to ("Size", "Tone"), when its data says. */
export interface SubEntry { id: string; name: string; state: ElementState; current?: boolean; group?: string }
export type SubEntries = Record<SubId, readonly SubEntry[]>;

const EMPTY: Record<SubId, string> = {
  variants: "It ships in one form.",
  alternates: "No alternates yet. Ask in Chat, or keep a change as one.",
  versions: "No earlier versions.",
};

/** The entries in their groups, in the order the groups first appear; one unnamed group when none has a group. */
function grouped(entries: readonly SubEntry[]): Array<{ name: string; entries: SubEntry[] }> {
  const groups = new Map<string, SubEntry[]>();
  for (const entry of entries) {
    const name = entry.group ?? "";
    let list = groups.get(name);
    if (!list) groups.set(name, list = []);
    list.push(entry);
  }
  // A group of one (Default, one Tone) is not a row of its own: it joins the first, unheaded row, named with its group.
  const singles = [...groups].filter(([name, list]) => name && list.length === 1).flatMap(([name, list]) => list.map(entry => ({ ...entry, name: name === "Default" ? entry.name : `${name}: ${entry.name}` })));
  const rest = [...groups].filter(([name, list]) => !(name && list.length === 1)).map(([name, list]) => ({ name, entries: list }));
  return singles.length ? [{ name: "", entries: singles }, ...rest] : rest;
}

/** One card, drawn once it nears the view (a family can have forty variants, each a live drawing). */
function SubCard({ item, entry, context, shown, onShow }: { item: ElementItem; entry: SubEntry; context: DrawContext; shown: boolean; onShow: (id: string | null) => void }) {
  return (
    <InView className="el-subs__card" placeholder={<div className="lib-card-placeholder" aria-hidden="true" />}>
      <ElementCard item={{ ...item, id: entry.id, name: entry.name, state: entry.state }} context={context}
        detail={entry.current ? "Current" : ""} selected={shown} onSelect={() => onShow(shown ? null : entry.id)} whole />
    </InView>
  );
}

/** A named row of sub-elements as cards, outside the strip (the element page's Layers: the shown variant among its
 *  siblings). A click shows one on the stage; `marked` is the one the stage shows now. */
export function SubGroup({ title, item, entries, context, marked, onShow }: { title: string; item: ElementItem; entries: readonly SubEntry[]; context: DrawContext; marked: string | null; onShow: (id: string | null) => void }) {
  return (
    <div className="el-subs__group" role="group" aria-label={title}>
      <p className="el-subs__group-name">{title} {entries.length}</p>
      <TileGrid span="wide" cards min={180}>
        {entries.map(entry => <SubCard key={entry.id} item={item} entry={entry} context={context} shown={marked === entry.id} onShow={onShow} />)}
      </TileGrid>
    </div>
  );
}

/**
 * An element's sub-elements under its stage (owner, 2026-11-23: "these elements can contain subelements inside them that
 * are different versions or alternate designs"): Variants, Alternates and Versions as one row of Tabs with plain counts,
 * the chosen one's cards under them, grouped by axis when the variants have one. A click shows one on the stage; a
 * second click (or the stage's Back to current) shows the element again.
 */
export function SubStrip({ item, subs, tab, onTab, shown, onShow, context, actions, bar = true }: {
  item: ElementItem; subs: SubEntries; tab: SubId; onTab: (tab: SubId) => void; shown: string | null; onShow: (id: string | null) => void;
  context: DrawContext; actions?: ReactNode;
  /** Its own row of tabs; off where another row already picks the tab (Full view's drawer). */
  bar?: boolean;
}) {
  const entries = subs[tab];
  const groups = useMemo(() => grouped(entries), [entries]);
  const named = groups.length > 1 || Boolean(groups[0]?.name);
  return (
    <section className="el-subs" aria-label="Variants, alternates and versions">
      {bar ? <div className="el-subs__bar">
        <Tabs size="sm" aria-label="Variants, alternates and versions" value={tab} onValueChange={next => onTab(next as SubId)}
          items={SUBS.map(entry => ({ value: entry.id, label: entry.name, trailing: <Count size="sm" count={subs[entry.id].length} max={999} /> }))} />
        {actions ? <span className="el-subs__actions">{actions}</span> : null}
      </div> : actions ? <div className="el-subs__bar"><span className="el-subs__actions">{actions}</span></div> : null}
      {entries.length ? groups.map(group => (
        <div key={group.name} className="el-subs__group" role={named && group.name ? "group" : undefined} aria-label={named && group.name ? group.name : undefined}>
          {named && group.name ? <p className="el-subs__group-name">{group.name} {group.entries.length}</p> : null}
          <TileGrid span="wide" cards min={180}>
            {group.entries.map(entry => <SubCard key={entry.id} item={item} entry={entry} context={context} shown={shown === entry.id} onShow={onShow} />)}
          </TileGrid>
        </div>
      )) : <p className="el-subs__empty">{EMPTY[tab]}</p>}
    </section>
  );
}

/* --- Files -------------------------------------------------------------------------------------------------------- */

/** A file on an element or a folder: its kind (a guideline, research, data, code), its name and one fact. */
export type ElementFile = LibraryFile;
const EXTENSIONS: Record<string, string> = { guideline: "MD", research: "MD", instructions: "MD", brief: "MD", data: "CSV", code: "TSX", link: "URL" };
const extensionOf = (file: ElementFile) => file.path?.match(/\.(\w+)$/)?.[1]?.toUpperCase() ?? EXTENSIONS[file.kind] ?? "MD";
/** What a file is, as its reader draws it. */
const formOf = (file: ElementFile): "words" | "code" | "data" | "link" =>
  file.kind === "link" ? "link" : file.kind === "data" ? "data" : file.kind === "code" ? "code" : "words";
const isUrl = (text?: string) => Boolean(text && /^https?:\/\//.test(text));

/** The element or folder a file belongs to: the longest leading part of its id that names one ("c-button:react:button"
 *  is Button's; "p1.button:file:k3" the owner's added file on Project one's Button). */
function ownerOf(file: ElementFile): string | undefined {
  const parts = file.id.split(":");
  for (let end = parts.length - 1; end > 0; end--) {
    const id = parts.slice(0, end).join(":");
    if (isElement(id) || isFolder(id)) return id;
  }
  return undefined;
}
/** A file the owner added (renamable); a catalog's files keep their names. */
const isAdded = (file: ElementFile) => file.id.includes(":file:");

/* The open file: one reader for the whole Library, whichever list opened it. */
let opened: ElementFile | null = null;
const readerListeners = new Set<() => void>();
const setOpened = (file: ElementFile | null) => { opened = file; for (const listener of [...readerListeners]) listener(); };
const subscribeReader = (listener: () => void) => { readerListeners.add(listener); return () => { readerListeners.delete(listener); }; };
/** Opens a file: a link outside the app, anything else in the reader over the page. */
export function openFile(file: ElementFile) {
  if (formOf(file) === "link") { if (isUrl(file.path)) window.open(file.path, "_blank", "noopener"); return; }
  setOpened(file);
}
/** The file the reader shows, for a test or a capture. */
export const openedFile = () => opened;

/* The newest added file starts in its name's field, so it can be named at once. */
let naming: string | null = null;

/** The files, as a file browser's rows: the page figure with its extension, the name, its kind and one fact, and Open. */
export function FileRows({ files, onOpen = openFile }: { files: readonly ElementFile[]; onOpen?: (file: ElementFile) => void }) {
  const list = useRef<HTMLDivElement>(null);
  const newest = [...files].reverse().find(isAdded);
  const named = naming === "next" ? newest?.id : naming;
  // The file just added takes the focus in its name's field, so typing names it.
  // Its name is selected, so typing replaces "Untitled" rather than adding to it.
  useEffect(() => {
    if (!named || newest?.id !== named) return;
    const field = list.current?.querySelector<HTMLInputElement>(".el-files input");
    field?.focus();
    field?.select();
  }, [named, newest]);
  return (
    <>
      <div ref={list} className="el-files" role="list" aria-label="Files">
        {files.map(file => {
          const owner = isAdded(file) ? ownerOf(file) : undefined;
          const name = owner
            ? <EditableText label="File name" value={file.name} defaultEditing={named === file.id} hint="Double-click to rename"
                onEditingChange={editing => { if (!editing && named === file.id) naming = null; }} onValueChange={next => renameFile(owner, file.id, next)} />
            : file.name;
          const form = formOf(file);
          return (
            <AssetRow key={file.id} role="listitem" name={name} meta={`${KIND.get(file.kind)?.name ?? "File"} · ${file.meta}`}
              onDoubleClick={event => { if (!(event.target as Element).closest("input, .area-editable-text")) onOpen(file); }}
              preview={form === "link" ? <LinkIcon size={20} aria-hidden="true" /> : form === "code" ? <FilePage size="sm" icon={<CodeIcon />} label={extensionOf(file)} /> : <FilePage size="sm" label={extensionOf(file)} />}
              actions={form === "link" && !isUrl(file.path) ? undefined
                : <Button size="sm" variant="ghost" tone="neutral" aria-label={`Open ${file.name}`} onClick={() => onOpen(file)}>Open</Button>} />
          );
        })}
      </div>
      <FileReader />
    </>
  );
}

/** Adds an untitled guideline to an element or folder, its name's field focused in whichever file list shows it (the
 *  header's Add menu can call this too); answers its id. */
export function addNamedFile(owner: string): string {
  naming = "next";
  naming = addFile(owner);
  return naming;
}
/** Add file: an untitled guideline on the element or folder, its name ready to type. */
export function AddFileButton({ owner }: { owner: string }) {
  return <Button size="sm" variant="ghost" tone="neutral" icon={<AddIcon />} onClick={() => addNamedFile(owner)}>Add file</Button>;
}

/** A CSV's rows (the first is the head); quoted cells keep their commas. */
function rowsOf(text: string): string[][] {
  return text.trim().split(/\r?\n/).filter(Boolean).map(line => [...line.matchAll(/("([^"]*(?:""[^"]*)*)"|[^,]*)(,|$)/g)]
    .filter(match => match.index! < line.length || match[3] === ",").map(match => (match[2] ?? match[1] ?? "").replaceAll('""', '"').trim()));
}

/** What a file holds: its own text when the app carries it; an icon's SVG drawn from the icon; else its kind's sample (a
 *  sample folder's files are names and facts only). Undefined when there is nothing to show but its path. */
async function textOf(file: ElementFile, context: DrawContext): Promise<{ text: string; language: string } | undefined> {
  if (file.load) return { text: await file.load(), language: file.language ?? (formOf(file) === "code" ? "tsx" : "markdown") };
  const owner = ownerOf(file);
  const item = owner && isElement(owner) ? itemOf(owner) : undefined;
  if (item && formOf(file) === "code" && (file.language === "svg" || !file.path)) { const code = drawItem(item, context).code; return { text: code.text, language: code.language }; }
  if (file.path) return undefined;
  if (isAdded(file)) return { text: "", language: "markdown" };
  const sample = KIND.has(file.kind) ? drawItem({ id: file.id, kind: file.kind, name: file.name, state: {} }, context).code : undefined;
  return sample ? { text: sample.text, language: sample.language } : undefined;
}

const HIGHLIGHTED = new Set(["tsx", "jsx", "ts", "js", "html", "svg"]);

/** The open file's body: formatted words, highlighted code or a table, as its kind says. */
function ReaderBody({ file, context }: { file: ElementFile; context: DrawContext }) {
  const [read, setRead] = useState<{ text: string; language: string } | undefined | null>(null);
  useEffect(() => {
    let live = true;
    setRead(null);
    textOf(file, context).then(value => { if (live) setRead(value); }, () => { if (live) setRead(undefined); });
    return () => { live = false; };
  }, [file, context]);
  if (read === null) return <p className="el-reader__note">Opening…</p>;
  if (read === undefined) return <p className="el-reader__note">This file isn't carried in the app. It's kept at <code className="el-reader__path">{file.path}</code>.</p>;
  if (!read.text.trim()) return <p className="el-reader__note">Nothing written yet. Ask in Chat to write it.</p>;
  const form = formOf(file);
  if (form === "data" || read.language === "csv") {
    const [head = [], ...rows] = rowsOf(read.text);
    return (
      <Table size="sm" aria-label={file.name} {...FEED_TABLE}>
        <thead><tr>{head.map((cell, index) => <th key={index} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{rows.map((row, r) => <tr key={r}>{head.map((_, c) => <td key={c}>{row[c] ?? ""}</td>)}</tr>)}</tbody>
      </Table>
    );
  }
  if (form === "code" || read.language !== "markdown") {
    return HIGHLIGHTED.has(read.language)
      ? <CodeBlock language={read.language} html={highlight(read.text)} {...FEED_CODE} />
      : <CodeBlock language={read.language} code={read.text} {...FEED_CODE} />;
  }
  return <Markdown text={read.text} idPrefix={`reader-${file.id.replace(/[^\w-]/g, "-")}`} />;
}

/* One reader is drawn however many file lists the page has (the element's page, a folder's, the panel's Files). */
const readerHosts: symbol[] = [];

/** The reader over the page: a Drawer from the end, wide enough to read in, closed by Escape, its close or the scrim. A page
 *  that opens files without a file list (the gallery's Documentation) draws one itself; only the first drawn shows. */
export function FileReader() {
  const [host] = useState(() => Symbol("reader"));
  const [, redraw] = useState(0);
  useEffect(() => {
    readerHosts.push(host);
    redraw(n => n + 1);
    return () => { readerHosts.splice(readerHosts.indexOf(host), 1); for (const listener of [...readerListeners]) listener(); };
  }, [host]);
  const file = useSyncExternalStore(subscribeReader, () => opened, () => opened);
  const context = useMemo<DrawContext>(() => ({ image: () => undefined, theme: document.documentElement.dataset.areaTheme ?? "light" }), []);
  if (readerHosts[0] !== host) return null;
  const facts = file ? [KIND.get(file.kind)?.name ?? "File", file.meta, file.path].filter(Boolean).join(" · ") : "";
  return (
    <Drawer open={Boolean(file)} onOpenChange={open => { if (!open) setOpened(null); }} size="md" title={file?.name} description={facts} className="el-reader">
      {file ? <Fragment key={file.id}><ReaderBody file={file} context={context} /></Fragment> : null}
    </Drawer>
  );
}
