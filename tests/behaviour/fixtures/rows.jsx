// Rows whose own control takes them away (system review 2026-12-22, SF-48), each list held by the page as an app holds it.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Attachment, Button, Chip, Composer, EditSummary, EditSummaryFile, FileUploadItem, PromptSuggestions, Queue, VideoPlayer } from "@area/react";
import "@area/styles/area.css";

const wait = new URLSearchParams(location.search).get("wait");
const later = act => wait ? setTimeout(act, 30) : act();
function useRows(names) {
  const [rows, setRows] = useState(names);
  return [rows, name => later(() => setRows(list => list.filter(row => row !== name)))];
}
const NAMES = ["One", "Two", "Three"];

// ?composer: a Queue over a Composer whose Add button stands before its field.
function Chat() {
  const [queue, unqueue] = useRows(["One"]);
  return <div data-list="queue" style={{ inlineSize: 480 }}><Queue items={queue.map(text => ({ id: text, text }))} onDismiss={unqueue} /><Composer aria-label="Message" leadingActions={<Button iconOnly aria-label="Add" icon={<svg />} />} /></div>;
}

function App() {
  const [queue, unqueue] = useRows(NAMES);
  const [prompts, unprompt] = useRows(NAMES);
  const [files, unfile] = useRows(NAMES);
  const [uploads, unupload] = useRows(NAMES);
  const [chips, unchip] = useRows(NAMES);
  const [kept, setKept] = useState({});
  return <div style={{ display: "grid", gap: 16, inlineSize: 480 }}>
    <div data-list="queue"><Queue items={queue.map(text => ({ id: text, text }))} onSendNow={unqueue} onDismiss={unqueue} /></div>
    <div data-list="prompts"><PromptSuggestions items={prompts.map(label => ({ id: label, label }))} onDismiss={row => unprompt(row.id)} /></div>
    <div data-list="attachments"><Composer aria-label="Message" context={files.map(name => <Attachment key={name} kind="file" name={name} onDismiss={() => unfile(name)} />)} /></div>
    <ul data-list="uploads">{uploads.map(name => <FileUploadItem key={name} name={name} status="complete" onDismiss={() => unupload(name)} />)}</ul>
    <div data-list="chips">{chips.map(name => <Chip key={name} kind="input" onDismiss={() => unchip(name)}>{name}</Chip>)}</div>
    <div data-list="edits"><EditSummary>{NAMES.map(name => <EditSummaryFile key={name} name={name} added={1} status={kept[name] ? "kept" : "pending"} onKeep={() => later(() => setKept(all => ({ ...all, [name]: true })))} onUndo={() => {}} />)}</EditSummary></div>
    <VideoPlayer id="video" aria-label="Clip" muted />
  </div>;
}

createRoot(document.getElementById("root")).render(new URLSearchParams(location.search).has("composer") ? <Chat /> : <App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
