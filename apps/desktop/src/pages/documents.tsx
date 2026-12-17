/**
 * A project's Documents (owner, 2026-12-15: "documentation artifacts that can exist as standalone files in projects";
 * 2026-12-16: "Build file saving"; docs/research/doc-blocks-2026-12-15): the `*.area.md` files in the project's folder,
 * listed in the Sidebar, the chosen one drawn on the Canvas in the reading column and edited there (src/docs/doc-view.tsx).
 *
 * Saving is the document's own: every change is written to its file a moment after it is made (electron/docs.cjs), and
 * the Canvas bar says "Saved" or "Saving". A file changed in another app since it was read is never overwritten without
 * asking: the page says so and offers that version or this one. Coming back to the window reads the file again when
 * nothing here is waiting to be saved, so a change made by Chat or an editor shows.
 *
 * Location: #project/<id>/documents/<path>.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Button, EmptyState, PanelSection, TreeView } from "@area/react";
import { AddIcon, CheckIcon, PencilIcon } from "@area/icons";
import { SidebarList, useStudio, Workspace } from "../studio.tsx";
import { ViewControls } from "../view-controls.tsx";
import { Facts } from "../facts.tsx";
import { OpenInEditor } from "../editors.tsx";
import { NameDialog } from "./home.tsx";
import { Document } from "../docs/doc-view.tsx";
import { chunks } from "../docs/doc-parse.ts";
import { SAVE_AFTER, saveWords, type SaveState } from "../docs/doc-file.ts";

const docs = () => typeof window === "undefined" ? undefined : window.areaDesktop?.docs;
interface Listed { path: string; title: string }
interface Open { path: string; text: string; saved: string; at: number }

/** The folder's documents, read again when the window comes back and when `turn` changes (one was made or renamed). */
function useDocuments(folder: string | undefined, turn: number): Listed[] | null {
  const [list, setList] = useState<Listed[] | null>(null);
  useEffect(() => {
    if (!folder || !docs()) { setList(null); return; }
    let alive = true;
    const read = () => docs()!.list(folder).then(found => { if (alive) setList(found); }, () => { if (alive) setList([]); });
    void read();
    addEventListener("focus", read);
    return () => { alive = false; removeEventListener("focus", read); };
  }, [folder, turn]);
  return list;
}

export function ProjectDocuments() {
  const { openProject, place, select } = useStudio();
  const folder = openProject?.folder;
  const path = place.item;
  const [turn, setTurn] = useState(0);
  const list = useDocuments(folder, turn);
  const [open, setOpen] = useState<Open | null>(null);
  const [state, setState] = useState<SaveState>("saved");
  const [problem, setProblem] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [naming, setNaming] = useState(false);
  // The document as it is now, for the writes that run after a render: what is open, and whether one is being written.
  const now = useRef<Open | null>(null);
  now.current = open;
  const writing = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // A document just made opens ready to write in.
  const fresh = useRef<string | null>(null);

  /** Write what is open to its file, one write at a time; `force` writes over a change made in another app. */
  const save = useCallback(async (force = false) => {
    clearTimeout(timer.current);
    const doc = now.current;
    if (!doc || !folder || writing.current || (doc.text === doc.saved && !force)) return;
    writing.current = true;
    setState("saving");
    const text = doc.text;
    const result = await docs()!.write(folder, doc.path, text, force ? undefined : doc.at).catch(error => ({ error: String(error?.message ?? error) }));
    writing.current = false;
    if ("error" in result) { setState("refused"); setProblem(result.error); return; }
    setProblem(null);
    const current = now.current;
    if (!current || current.path !== doc.path) return;
    const next = { ...current, saved: text, at: result.at };
    now.current = next;
    setOpen(next);
    if (next.text === text) { setState("saved"); setTurn(count => count + 1); } else void save();
  }, [folder]);

  // The first document opens when none is named.
  useEffect(() => { if (!path && list?.length) select(list[0]!.path); }, [path, list, select]);

  // The chosen document is read from its file. What was waiting to be saved in the one before it is written first.
  const read = useCallback(async (quietly = false) => {
    if (!folder || !path || !docs()) { setOpen(null); return; }
    const result = await docs()!.read(folder, path);
    if ("error" in result) { if (!quietly) { setOpen(null); setProblem(result.error); setState("refused"); } return; }
    const current = now.current;
    // A quiet read (the window came back) never replaces words not saved yet, and changes nothing when the file is as it was.
    if (quietly && current && (current.path !== result.path || current.text !== current.saved || current.at === result.at)) return;
    setProblem(null);
    setState("saved");
    setOpen({ path: result.path, text: result.text, saved: result.text, at: result.at });
  }, [folder, path]);
  useEffect(() => {
    setEditing(Boolean(path) && fresh.current === path);
    fresh.current = null;
    void read();
    const again = () => void read(true);
    addEventListener("focus", again);
    return () => { removeEventListener("focus", again); void save(); };
  // `save` and `read` change only with the folder and the path.
  }, [read, save, path]);

  const change = (text: string) => {
    if (!open) return;
    const next = { ...open, text };
    now.current = next;
    setOpen(next);
    if (state !== "refused") setState("waiting");
    clearTimeout(timer.current);
    if (state !== "refused") timer.current = setTimeout(() => void save(), SAVE_AFTER);
  };
  const create = async (name: string) => {
    setNaming(false);
    if (!folder) return;
    await save();
    const result = await docs()!.create(folder, name);
    if ("error" in result) { setProblem(result.error); return; }
    fresh.current = result.path;
    setTurn(count => count + 1);
    select(result.path);
  };

  if (!openProject) return null;
  const dialog = naming ? <NameDialog title="New document" action="Create" initial="" onCancel={() => setNaming(false)} onDone={name => void create(name)} /> : null;
  if (!folder || !docs()) {
    return <Workspace canvasTitle="Documents" canvas={<div className="studio-app-preview" data-empty="">
      <EmptyState size="sm" title={!folder ? "No folder yet" : "Documents open in the app"}
        description={!folder ? "Documents are files in the project's folder. Choose the folder on the project's Overview first." : "This view can't read the project's folder."} />
    </div>} />;
  }
  const title = list?.find(entry => entry.path === open?.path)?.title ?? open?.path.split("/").at(-1) ?? "Document";
  const blocks = open ? chunks(open.text).length : 0;
  return (
    <Workspace
      canvasTitle={open ? `Documents: ${title}` : "Documents"}
      sidebar={<SidebarList>
        {list?.length ? (
          <TreeView aria-label={`${openProject.name}'s documents`} className="studio-sidebar__tree" items={list.map(entry => ({ id: entry.path, label: entry.title }))}
            currentId={path} selectedIds={path ? [path] : []} onActivate={id => { if (id !== path) select(id); }} />
        ) : null}
      </SidebarList>}
      canvasLead={open ? <span className="studio-app-preview__where" title={open.path} aria-live="polite">{open.path} · {saveWords(state)}</span> : undefined}
      canvasActions={<ViewControls>
        {dialog}
        <Button size="sm" variant="ghost" tone="neutral" icon={<AddIcon />} onClick={() => setNaming(true)}>New document</Button>
        {open ? <Button size="sm" variant={editing ? "solid" : "soft"} tone="neutral" icon={editing ? <CheckIcon /> : <PencilIcon />} aria-pressed={editing}
          onClick={() => { if (editing) void save(); setEditing(!editing); }}>{editing ? "Done" : "Edit"}</Button> : null}
      </ViewControls>}
      canvas={open ? (
        <div className="studio-sections studio-feed studio-docs" style={{ containerType: "inline-size" }}>
          <div className="studio-docs__frame">
            {problem ? (
              <div className="studio-docs__problem">
                <Alert tone="warning" title="Not saved" layout="multiline"
                  actions={<><Button size="sm" variant="soft" tone="neutral" onClick={() => void read()}>Open the file again</Button><Button size="sm" variant="ghost" tone="neutral" onClick={() => void save(true)}>Keep this version</Button></>}>
                  {problem}
                </Alert>
              </div>
            ) : null}
            <Document text={open.text} onChange={editing ? change : undefined} label={title} />
          </div>
        </div>
      ) : (
        <div className="studio-app-preview" data-empty="">
          {problem ? <EmptyState size="sm" title="This document didn't open" description={problem} />
            : list && !list.length ? <EmptyState size="sm" title="No documents yet" description="A document is a Markdown file in the project's folder, written with blocks: frames, variations, tables, charts and diagrams."
              actions={<Button size="sm" variant="soft" tone="neutral" icon={<AddIcon />} onClick={() => setNaming(true)}>New document</Button>} />
            : null}
        </div>
      )}
      inspector={{
        design: open ? (
          <PanelSection heading={title}>
            <Facts label="Document" items={[["File", open.path], ["Blocks", String(blocks)], ["Saved", state === "saved" ? "Yes" : "Not yet"]]} />
            <div className="studio-inspector-actions"><OpenInEditor folder={folder} path={open.path} /></div>
          </PanelSection>
        ) : <PanelSection heading="Documents"><p className="studio-inspector-note">Documents are the files ending .area.md in the project's folder. Choose one to read or edit it.</p></PanelSection>,
      }}
    />
  );
}
