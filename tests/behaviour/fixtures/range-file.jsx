// Slider range and File upload: their values, their form entries and the Field around them (system review 2026-12-22,
// fields/F-01, F-02, F-03 and SF-46). Every callback goes to window.__log as [who, value].
import { createRoot } from "react-dom/client";
import { Field, FileUpload, SliderRange } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const log = who => value => window.__log.push([who, value]);
const range = who => ({ id: who, name: who, onValueChange: log("change"), onValueCommit: log("commit") });
const names = files => files.map(file => (file.file ?? file).name);
createRoot(document.getElementById("root")).render(<form onSubmit={event => { event.preventDefault(); window.__log.push(["submit"]); }}
  style={{ display: "grid", gap: 24, inlineSize: 400, padding: 24 }}>
  <SliderRange aria-label="Price" {...range("typed")} defaultValue={[20, 80]} />
  <SliderRange aria-label="Offset" {...range("offset")} min={5} max={95} step={10} defaultValue={[15, 65]} inputs={false} />
  <SliderRange aria-label="Fraction" {...range("fraction")} min={0} max={1} step={0.1} defaultValue={[0.1, 0.9]} inputs={false} />
  <Field label="Budget" description="In dollars" error="Too wide"><SliderRange {...range("field")} defaultValue={[20, 80]} /></Field>
  <Field label="Attachments" description="One contract" required>
    <FileUpload name="files" accept=".pdf" hint="PDF" onFiles={files => window.__log.push(["files", names(files)])} onReject={files => window.__log.push(["reject", names(files)])} />
  </Field>
  <Field label="Photo" error="Add a photo"><FileUpload id="photo" /></Field>
  <button id="send">Send</button><button id="reset" type="reset">Reset</button>
</form>);
window.__files = () => new FormData(document.querySelector("form")).getAll("files").map(file => file.name);
window.__pair = name => new FormData(document.querySelector("form")).getAll(name).map(Number);
// Files as the picker hands them over (the input's own files, then change) or as a drop.
window.__give = (how, list) => {
  const data = new DataTransfer();
  for (const name of list) data.items.add(new File(["x"], name));
  const input = document.querySelector("input[type=file][name=files]");
  if (how === "pick") { input.files = data.files; input.dispatchEvent(new Event("change", { bubbles: true })); }
  else input.closest(".area-file-upload").dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: data }));
};
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
