/**
 * What every frame in the gallery offers (owner's container references, 2026-12-04): Copy, which puts the element on the
 * clipboard ready to drop into a chat as context, and More, a menu headed by the element's name, its one fact and its
 * picture, then its actions in a file browser's order (ElementActions).
 *
 * Copy for chat is text a person or an agent can act on: what it is, where it lives in the Library, its files (the source
 * an agent edits, its spec and usage), and its code. A picture copies as the picture itself (and the same text beside it,
 * for a field that takes text only), since a chat reads an image directly.
 */
import { useEffect, useState, type ReactNode } from "react";
import { Button, Menu, MenuItem, MenuSeparator, MenuSub, useToaster } from "@area/react";
import { CodeIcon, CopyIcon, DocumentIcon, DownloadIcon, DuplicateIcon, FolderAddIcon, FolderIcon, MaximizeIcon, MoreHorizontalIcon, OpenIcon, TextCursorIcon, TrashIcon } from "@area/icons";
import { drawItem, type DrawContext, type ElementItem } from "../element-kit.tsx";
import { KIND } from "../element-kinds.ts";
import { openFile } from "../library-parts.tsx";
import { NameDialog } from "../pages/home.tsx";
import { allIn, element, folder, isFolder, locationOf, nameOf, parentOf, pathOf, ROOT, topFolders } from "./catalog.ts";
import { iconOfId } from "./kind-icons.tsx";
import { hashOfLocation } from "./route.ts";
import { addToFolder, filesOf, getLibrary, go, moveTo, remove, renameElement, restore, setElementView, stateOf, statusOf } from "./store.ts";

/* --- Words -------------------------------------------------------------------------------------------------------- */

/** A glyph's or a symbol's code point ("U+0041"). */
export const codePoint = (char: string) => `U+${(char.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`;

/** What Copy code is called for what the code is: SVG for a mark, CSS for tokens and type, else code. */
export function codeLabel(language: string | undefined): string {
  if (language === "svg") return "Copy SVG";
  if (language === "css") return "Copy CSS";
  return "Copy code";
}

/** The Library path of an element, from its top folder ("Area / Components / Actions"). */
const where = (id: string) => pathOf(id).filter(entry => entry !== ROOT && entry !== id).map(nameOf).join(" / ");

/** The element as a chat reads it: a short header, its facts, its files and its code in a fence. */
export function chatText(item: ElementItem, context: DrawContext): string {
  const out = drawItem(item, context);
  const kind = KIND.get(item.kind)?.name ?? item.kind;
  const files = filesOf(item.id).filter(file => file.path);
  const lines = [`${item.name} (${kind}, Area Library)`];
  const at = where(item.id);
  if (at) lines.push(`Where: ${at}`);
  if (out.detail) lines.push(`Detail: ${out.detail}`);
  lines.push(`Status: ${statusOf(item.id) === "system" ? "in the system" : "in progress"}`);
  if (files.length) lines.push("Files:", ...files.map(file => `- ${file.name}: ${file.path}`));
  lines.push(`Link: area://${hashOfLocation(locationOf(item.id)).slice(1)}`);
  const code = out.code?.text;
  if (code) lines.push("", "```" + (out.code.language === "text" ? "" : out.code.language), code, "```");
  return lines.join("\n");
}

/** A picture's bytes as a PNG blob (a chat takes PNG from the clipboard; a JPEG or a WebP is drawn once to a canvas). */
async function pngOf(src: string): Promise<Blob> {
  const blob = await (await fetch(src)).blob();
  if (blob.type === "image/png") return blob;
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0);
  return await new Promise<Blob>((done, fail) => canvas.toBlob(png => png ? done(png) : fail(new Error("No PNG")), "image/png"));
}

/** Puts the element on the clipboard for a chat: a picture as itself with its text beside it, anything else as text. */
export async function copyForChat(item: ElementItem, context: DrawContext): Promise<"picture" | "text"> {
  const text = chatText(item, context);
  const picture = drawItem(item, context).picture;
  if (picture.type === "image" && picture.src && typeof ClipboardItem === "function") {
    try {
      const png = await pngOf(picture.src);
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png, "text/plain": new Blob([text], { type: "text/plain" }) })]);
      return "picture";
    } catch { /* a picture the page cannot read: its text instead */ }
  }
  await navigator.clipboard.writeText(text);
  return "text";
}

/** The element's documentation: its usage, then its guideline, then its spec, then any document it carries. */
export function documentationOf(id: string) {
  const files = filesOf(id);
  return files.find(file => file.id.endsWith(":usage")) ?? files.find(file => file.kind === "guideline")
    ?? files.find(file => file.path?.startsWith("docs/specs/")) ?? files.find(file => file.kind === "research" || file.kind === "instructions" || file.kind === "brief");
}

/* --- Copy --------------------------------------------------------------------------------------------------------- */

/** Says what was copied, or why it was not. */
function useCopied() {
  const toaster = useToaster();
  return (what: Promise<unknown>, done: string) => what.then(
    () => toaster.show({ message: done, duration: 3000 }),
    () => toaster.show({ message: "Couldn't copy. Try again from the element's page.", duration: 5000 }),
  );
}

/** A frame's Copy: the element for a chat. */
export function CopyForChatButton({ item, context, ghost }: { item: ElementItem; context: DrawContext; ghost?: boolean }) {
  const copied = useCopied();
  return (
    <Button size="sm" variant={ghost ? "ghost" : "soft"} tone="neutral" iconOnly icon={<CopyIcon />} aria-label={`Copy ${item.name} for chat`} title="Copy for chat"
      onClick={event => { event.stopPropagation(); void copied(copyForChat(item, context), `${item.name} copied for chat.`); }} />
  );
}

/* --- A folder's Copy ---------------------------------------------------------------------------------------------- */

const FOLDER_KIND: Record<string, string> = { system: "System", project: "Project", campaign: "Campaign", board: "Collection", context: "Context", folder: "Folder" };
/** How many things a folder holds, in words. */
export const countOf = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "element" : "elements"}`;

/** A folder as a chat reads it: its name and kind, where it is, how much it holds, what is in it (its first 24) and a link. */
export function folderChatText(id: string): string {
  const entry = folder(id);
  if (!entry) return nameOf(id);
  const kind = FOLDER_KIND[entry.kind] ?? "Folder";
  const lines = [`${entry.name} (${kind}, Area Library)`];
  const at = where(id);
  if (at) lines.push(`Where: ${at}`);
  lines.push(`Holds: ${countOf(allIn(id).length)}`);
  const children = [...entry.folders, ...entry.elements];
  if (children.length) lines.push("In it:", ...children.slice(0, 24).map(child => `- ${nameOf(child)}${isFolder(child) ? "/" : ""}`), ...(children.length > 24 ? [`- and ${children.length - 24} more`] : []));
  const files = entry.files.filter(file => file.path);
  if (files.length) lines.push("Files:", ...files.map(file => `- ${file.name}: ${file.path}`));
  lines.push(`Link: area://${hashOfLocation(locationOf(id)).slice(1)}`);
  return lines.join("\n");
}

/** A folder's Copy: the folder for a chat (what it is and what it holds). */
export function CopyFolderButton({ id, ghost }: { id: string; ghost?: boolean }) {
  const copied = useCopied();
  const name = nameOf(id);
  return (
    <Button size="sm" variant={ghost ? "ghost" : "soft"} tone="neutral" iconOnly icon={<CopyIcon />} aria-label={`Copy ${name} for chat`} title="Copy for chat"
      onClick={event => { event.stopPropagation(); void copied(navigator.clipboard.writeText(folderChatText(id)), `${name} copied for chat.`); }} />
  );
}

/* --- More ------------------------------------------------------------------------------------------------------- */

/** The folders a thing can go to: the top folders, one level under each as a submenu. */
function FolderChoices({ except, act }: { except?: string; act: (folderId: string) => void }) {
  return (
    <>
      {topFolders().map(top => {
        const children = folder(top)?.folders ?? [];
        if (!children.length) return <MenuItem key={top} icon={iconOfId(top)} disabled={top === except} onClick={() => act(top)}>{nameOf(top)}</MenuItem>;
        return (
          <MenuSub key={top} label={nameOf(top)} icon={iconOfId(top)}>
            <MenuItem icon={iconOfId(top)} disabled={top === except} onClick={() => act(top)}>{nameOf(top)}</MenuItem>
            <MenuSeparator />
            {children.map(child => <MenuItem key={child} icon={iconOfId(child)} disabled={child === except} onClick={() => act(child)}>{nameOf(child)}</MenuItem>)}
          </MenuSub>
        );
      })}
    </>
  );
}

/** Saves a picture under its name. */
function download(src: string, name: string) {
  const link = document.createElement("a");
  link.href = src;
  link.download = name;
  link.click();
}

/** A copy of an element beside it, named "<name> copy" ("copy 2"…), with the state it has now. */
export function duplicate(id: string): string | undefined {
  const entry = element(id);
  const at = parentOf(id);
  if (!entry || !at) return undefined;
  const taken = new Set((folder(at)?.elements ?? []).map(nameOf));
  let name = `${entry.name} copy`;
  for (let n = 2; taken.has(name); n++) name = `${entry.name} copy ${n}`;
  return addToFolder({ ...entry, name, state: { ...stateOf(id) } }, at);
}

/* Rename asks in a dialog the gallery holds (RenameHost), so a menu that closes first, a frame's More or the gallery's
   context menu, can ask for it. */
const renameListeners = new Set<(id: string) => void>();
const askRename = (id: string) => { for (const listener of renameListeners) listener(id); };
/** The gallery's Rename dialog. */
export function RenameHost() {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => { renameListeners.add(setId); return () => { renameListeners.delete(setId); }; }, []);
  if (!id) return null;
  return <NameDialog title="Rename" action="Rename" initial={nameOf(id)} onCancel={() => setId(null)} onDone={name => { renameElement(id, name); setId(null); }} />;
}

/** Removes with a notice that has Undo; no question first. */
function useRemove() {
  const toaster = useToaster();
  return (id: string) => {
    const name = nameOf(id);
    remove(id);
    const shown = toaster.show({
      message: `${name} removed.`, duration: 8000,
      actions: <Button size="sm" variant="outline" tone="neutral" onClick={() => { toaster.dismiss(shown); restore(id); }}>Undo</Button>,
    });
  };
}

/**
 * An element's actions, in a file browser's order (owner, 2026-12-04, Finder's menu: open, then what you do to the file,
 * then where it goes, then the bin), and only what the Library already does:
 *
 *   Open in new tab, Full view                                   (Open in New Tab, Quick Look)
 *   Documentation, Rename…, Duplicate, Copy for chat, Copy code, Download   (Get Info, Rename, Duplicate, Copy)
 *   Move to, Add a copy to                                       (where it goes)
 *   Remove                                                       (Move to Trash)
 *
 * The frame's More and the gallery's context menu show the same rows.
 */
export function ElementActions({ item, context, onOpen }: { item: ElementItem; context: DrawContext; onOpen?: () => void }) {
  const toaster = useToaster();
  const copied = useCopied();
  const removeWithUndo = useRemove();
  const out = drawItem(item, context);
  const code = out.code?.text;
  const doc = documentationOf(item.id);
  const picture = out.picture;
  const base = element(item.id);
  const at = parentOf(item.id);
  const open = () => onOpen ? onOpen() : go(locationOf(item.id));
  const copy = () => {
    const made = duplicate(item.id);
    if (!made) return;
    const shown = toaster.show({
      message: `${nameOf(made)} is in ${nameOf(at ?? "")}.`, duration: 6000,
      actions: <Button size="sm" variant="outline" tone="neutral" onClick={() => { toaster.dismiss(shown); go(locationOf(made)); }}>Open</Button>,
    });
  };
  return (
    <>
      <MenuItem icon={<OpenIcon />} onClick={() => go(locationOf(item.id), { newTab: true })}>Open in new tab</MenuItem>
      <MenuItem icon={<MaximizeIcon />} onClick={() => { setElementView({ full: true }); go(locationOf(item.id)); }}>Full view</MenuItem>
      <MenuSeparator />
      <MenuItem icon={<DocumentIcon />} onClick={() => doc ? openFile(doc) : open()}>Documentation</MenuItem>
      {base ? <MenuItem icon={<TextCursorIcon />} onClick={() => askRename(item.id)}>Rename…</MenuItem> : null}
      {base && at ? <MenuItem icon={<DuplicateIcon />} onClick={copy}>Duplicate</MenuItem> : null}
      <MenuItem icon={<CopyIcon />} onClick={() => void copied(copyForChat(item, context), `${item.name} copied for chat.`)}>Copy for chat</MenuItem>
      {code ? <MenuItem icon={<CodeIcon />} onClick={() => void copied(navigator.clipboard.writeText(code), `${codeLabel(out.code.language).replace("Copy ", "")} copied.`)}>{codeLabel(out.code.language)}</MenuItem> : null}
      {picture.type === "image" && picture.src ? <MenuItem icon={<DownloadIcon />} onClick={() => download(picture.src!, item.name)}>Download</MenuItem> : null}
      {base ? <>
        <MenuSeparator />
        <MenuSub label="Move to" icon={<FolderIcon />}><FolderChoices except={at} act={to => moveTo(item.id, to)} /></MenuSub>
        <MenuSub label="Add a copy to" icon={<FolderAddIcon />}><FolderChoices act={to => addToFolder(base, to)} /></MenuSub>
        <MenuSeparator />
        <MenuItem icon={<TrashIcon />} onClick={() => removeWithUndo(item.id)}>Remove</MenuItem>
      </> : null}
    </>
  );
}

/** A folder's actions, as an element's: Open in new tab; Documentation when it carries a guideline, Copy for chat; Remove
 *  for a folder you made. */
export function FolderActions({ id }: { id: string }) {
  const copied = useCopied();
  const removeWithUndo = useRemove();
  const entry = folder(id);
  if (!entry) return null;
  const doc = entry.files.find(file => file.kind === "guideline") ?? entry.files.find(file => file.kind === "brief" || file.kind === "research" || file.kind === "instructions");
  const removable = id in getLibrary().made;
  return (
    <>
      <MenuItem icon={<OpenIcon />} onClick={() => go(locationOf(id), { newTab: true })}>Open in new tab</MenuItem>
      {doc ? <MenuItem icon={<DocumentIcon />} onClick={() => openFile(doc)}>Documentation</MenuItem> : null}
      <MenuItem icon={<CopyIcon />} onClick={() => void copied(navigator.clipboard.writeText(folderChatText(id)), `${entry.name} copied for chat.`)}>Copy for chat</MenuItem>
      {removable ? <><MenuSeparator /><MenuItem icon={<TrashIcon />} onClick={() => removeWithUndo(id)}>Remove</MenuItem></> : null}
    </>
  );
}

/**
 * More's head (owner, 2026-12-04: "the dropdown top part should have more padding/spacing around it and the top label
 * especially, remove the metadata if its not necessary. remove the divider too"): the name, a glyph's code point beside
 * it (the one fact a glyph needs), and the picture, as the menu's first block, so no rule sets it off.
 */
function MoreHead({ name, fact, preview, open }: { name: string; fact?: string; preview: ReactNode; open: boolean }) {
  return (
    <div className="lib-more__head" role="presentation">
      <div className="lib-more__title"><span className="lib-more__name">{name}</span>{fact ? <span className="lib-more__fact">{fact}</span> : null}</div>
      {open ? <div className="lib-more__preview" aria-hidden="true">{preview}</div> : null}
    </div>
  );
}

/** A frame's More: its head (the name over the picture), then the element's actions. */
export function FrameMore({ item, context, preview, onOpen, ghost }: { item: ElementItem; context: DrawContext; preview: ReactNode; onOpen: () => void; ghost?: boolean }) {
  // The picture is drawn only while the menu is open: a gallery holds hundreds of frames, each with a More.
  const [open, setOpen] = useState(false);
  const char = item.state.char;
  const fact = (item.kind === "glyph" || item.kind === "emoji" || item.kind === "symbol") && char ? codePoint(char) : undefined;
  return (
    <span className="lib-more" onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>
      <Menu aria-label={`${item.name} actions`} tooltip="More" align="end" className="lib-more__menu" emptyText={null} onOpenChange={setOpen}
        trigger={<Button size="sm" variant={ghost ? "ghost" : "soft"} tone="neutral" iconOnly icon={<MoreHorizontalIcon />} aria-label={`More for ${item.name}`} />}>
        {/* The rows are built only while the menu is open: closed, a gallery's hundreds of Mores held every row and the
            folder lists of Move to and Add a copy to, about 600 nodes a frame (2026-12-04). */}
        {open ? <><MoreHead name={item.name} fact={fact} preview={preview} open /><ElementActions item={item} context={context} onOpen={onOpen} /></> : null}
      </Menu>
    </span>
  );
}

/** A folder's More: its head (the name over its collage), then the folder's actions. */
export function FolderMore({ id, preview, ghost }: { id: string; preview: ReactNode; ghost?: boolean }) {
  const [open, setOpen] = useState(false);
  const entry = folder(id);
  if (!entry) return null;
  return (
    <span className="lib-more" onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>
      <Menu aria-label={`${entry.name} actions`} tooltip="More" align="end" className="lib-more__menu" emptyText={null} onOpenChange={setOpen}
        trigger={<Button size="sm" variant={ghost ? "ghost" : "soft"} tone="neutral" iconOnly icon={<MoreHorizontalIcon />} aria-label={`More for ${entry.name}`} />}>
        {open ? <><MoreHead name={entry.name} preview={preview} open /><FolderActions id={id} /></> : null}
      </Menu>
    </span>
  );
}
