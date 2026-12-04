/**
 * The right panel's Design and Files views (plan decision 7). Design is for an element with something to edit: its
 * properties first, as the Inspector's own rows, then a short About (what it is, what it is kept as, where it lives).
 * Keep, Keep as alternate and Reset are the page's bar, not repeated here. An element with no properties is changed
 * through Chat, and Design says so. Files: what is kept beside the open element or folder, each one opening in the reader.
 */
import { memo, useMemo } from "react";
import { Composer } from "@area/react";
import { useStudio } from "../studio.tsx";
import { useChat } from "../chat/chat.tsx";
import { elementSelection } from "./element-view.tsx";
import { Button, PanelSection } from "@area/react";
import { ChatIcon } from "@area/icons";
import { Facts } from "../facts.tsx";
import { drawItem } from "../element-kit.tsx";
import { KIND, SOURCES } from "../element-kinds.ts";
import { AddFileButton, ElementControls, FileRows } from "../library-parts.tsx";
import { allIn, element, folder, isElement, isFolder, isWithin, nameOf, pathOf } from "./catalog.ts";
import { DISCOVER_ROOT } from "./catalog-discover.ts";
import { useDraw } from "./draw.tsx";
import { change, filesOf, itemOf, openPanel, selectLocation, statusOf, useLibrary, type LibraryState } from "./store.ts";

/** The open folder's or element's id; "" on Home and Discover. */
const selectSubject = (s: LibraryState) => { const at = selectLocation(s); return at.place === "folder" || at.place === "element" ? at.id : ""; };

const ElementDesign = memo(function ElementDesign({ id }: { id: string }) {
  const item = useLibrary(s => itemOf(id, s))!;
  const files = useLibrary(s => filesOf(id, s));
  useLibrary(s => s.catalogVersion);
  const context = useDraw();
  const drawn = useMemo(() => drawItem(item, context), [item, context]);
  const onChange = useMemo(() => (key: string, value: string) => change(id, key, value), [id]);
  const path = files.find(file => file.kind === "code" && file.path)?.path ?? files.find(file => file.path)?.path;
  const where = pathOf(id).slice(1, -1).map(nameOf).join(" › ");
  return (
    <>
      {drawn.controls.length ? (
        <PanelSection heading="Properties">
          <ElementControls controls={drawn.controls} state={drawn.state} onChange={onChange} />
        </PanelSection>
      ) : (
        <PanelSection heading="Properties">
          <p className="studio-inspector-note">{item.name} is changed through Chat: say what to change and Chat prepares it.</p>
          <div className="el-inspector-actions">
            <Button size="sm" variant="soft" tone="neutral" icon={<ChatIcon />} onClick={() => openPanel("chat")}>Open Chat</Button>
          </div>
        </PanelSection>
      )}
      <PanelSection heading="About">
        <Facts label={`About ${item.name}`} items={[
          ["Kind", drawn.kind.name],
          ["Kept as", SOURCES[drawn.kind.source]],
          ["In", isWithin(id, DISCOVER_ROOT) ? "Discover" : where || "Library"],
          isWithin(id, DISCOVER_ROOT) ? ["By", element(id)?.by ?? "Others"] : ["Status", statusOf(id) === "system" ? "In system" : "In progress"],
          ...(path ? [["File", path] as [string, string]] : []),
        ]} />
      </PanelSection>
      <ChangeInput id={id} name={item.name} />
    </>
  );
});

/**
 * Ask for a change in words (owner, 2026-12-01: "the right inspector panel to be the design editor panel/chat input to
 * apply changes"): the panel's own Composer under the properties. What is sent goes to the app's Chat about this element
 * (its name, kind and file as the context), and the panel turns to Chat to show the answer.
 */
function ChangeInput({ id, name }: { id: string; name: string }) {
  const { session } = useChat();
  const { setInspectorView } = useStudio();
  return (
    <div className="el-inspector-chat">
      <Composer label={`Change ${name}`} placeholder={`Describe a change to ${name}`}
        onSubmit={text => { if (!text.trim()) return; session.send(text, elementSelection(id)); setInspectorView("chat"); }} />
    </div>
  );
}

const FolderDesign = memo(function FolderDesign({ id }: { id: string }) {
  const entry = folder(id)!;
  const files = useLibrary(s => filesOf(id, s));
  return (
    <PanelSection heading="About">
      <Facts label={`About ${entry.name}`} items={[
        ["Kind", entry.kind === "folder" ? "Folder" : entry.kind === "context" ? "Context" : KIND.get(entry.kind)?.name ?? "Folder"],
        ["Folders", String(entry.folders.length)], ["Elements", String(allIn(id).length)], ["Files", String(files.length)],
      ]} />
    </PanelSection>
  );
});

/** Design: the open element's properties and what it is, or the open folder's facts. */
export const DesignView = memo(function DesignView() {
  const id = useLibrary(selectSubject);
  useLibrary(s => s.catalogVersion);
  if (isElement(id)) return <ElementDesign id={id} />;
  if (isFolder(id)) return <FolderDesign id={id} />;
  return <PanelSection heading="Library"><p className="studio-inspector-note">Open a folder or an element to see what it is.</p></PanelSection>;
});

/** Files: what is kept beside the open element or folder, and Add file. */
export const FilesView = memo(function FilesView() {
  const id = useLibrary(selectSubject);
  const files = useLibrary(s => id ? filesOf(id, s) : undefined);
  if (!id) return <PanelSection heading="Files"><p className="studio-inspector-note">Open a folder or an element to see its files.</p></PanelSection>;
  return (
    <PanelSection heading="Files">
      {files?.length ? <FileRows files={files} /> : <p className="studio-inspector-note">No files yet. Guidelines, research, data and code kept here travel with it to every agent.</p>}
      <div className="el-inspector-actions"><AddFileButton owner={id} /></div>
    </PanelSection>
  );
});
