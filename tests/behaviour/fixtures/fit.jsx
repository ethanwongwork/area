// Fit fixture (system review phase 5, C5A-01 to C5A-04, C5A-06 to C5A-08, C5A-12, C5A-19, C5A-21, C5A-24, C5A-29): form
// parts in a place too narrow for their words, at two type and density pairs and right to left, and the parts the suite
// presses.
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { AlignmentPicker, Button, ButtonGroup, Checkbox, CheckboxGroup, ColorPicker, Field, FileUploadItem, FileUploadList, Input, InputGroup, InputGroupText, Link, ModelPicker, NumberField, Radio, RadioGroup, Slider, SplitButton, MenuItem } from "@area/react";
import { SearchIcon } from "@area/icons";
import "@area/styles/area.css";

const LONG = "A long label that needs more than one line to be read";
const WORD = "Pneumonoultramicroscopicsilicovolcanoconiosis";
const SIZES = ["sm", "md", "lg"];
const models = [{ value: "a", label: "A long model name that runs past the room it has" }, { value: "b", label: "Two" }];
const Cell = ({ id, w = 200, children }) => <div data-fit={id} style={{ inlineSize: w }}>{children}</div>;

const Set = ({ name, ...at }) => <div {...at} data-set={name} style={{ display: "flex", flexWrap: "wrap", gap: 32, padding: 32 }}>
  {["outline", "soft"].flatMap(v => SIZES.map(s => <Cell key={v + s} id={`input-group ${v} ${s}`}><InputGroup variant={v} size={s} fullWidth><InputGroupText>USD</InputGroupText><Input aria-label="Amount" size={s} defaultValue={LONG} /><Button size={s}>Apply</Button></InputGroup></Cell>))}
  {["vertical", "horizontal", "auto", "inline"].flatMap(o => [LONG, WORD].map(l => <Cell key={o + l} id={`field ${o} ${l === WORD ? "word" : "long"}`} w={280}><Field label={l} description={l} required characterCount orientation={o === "inline" ? "vertical" : o} inline={o === "inline"}><Input maxLength={80} defaultValue={LONG} fullWidth /></Field></Cell>))}
  {["inline", "top"].flatMap(l => ["rail", "track", "bar"].flatMap(v => SIZES.map(s => <Cell key={l + v + s} id={`slider ${l} ${v} ${s}`} w={240}><Slider label={LONG} labelPosition={l} variant={v} size={s} readout defaultValue={40} /></Cell>)))}
  <Cell id="slider ends" w={240}><Slider label={LONG} startLabel="Low" endLabel="High" readout defaultValue={40} /></Cell>
  {SIZES.map(s => <Cell key={s} id={`model-picker ${s}`}><ModelPicker size={s} models={models} defaultValue="a" efforts={[{ value: "high", label: "High" }]} defaultEffort="high" /></Cell>)}
  {[[Checkbox, CheckboxGroup, "checkbox"], [Radio, RadioGroup, "radio"]].map(([One, Group, n]) => <Cell key={n} id={`${n} word`}><Group label={WORD} description={WORD} name={name + n}><One value="p" label={WORD} description={WORD} /><One value="s" variant="surface" label={WORD} description={WORD} /></Group></Cell>)}
  <Cell id="link word"><Link href="#x">{WORD}</Link></Cell>
  {SIZES.map(s => <Cell key={s} id={`button-group ${s}`}><ButtonGroup size={s}><Button>{LONG}</Button><Button iconOnly aria-label="Search" icon={<SearchIcon />} /></ButtonGroup></Cell>)}
  {SIZES.map(s => <Cell key={s} id={`split-button ${s}`}><SplitButton size={s} menuLabel="More" menu={<MenuItem>One</MenuItem>}>{LONG}</SplitButton></Cell>)}
  {["hex", "rgb", "hsl", "hsb", "oklch", "css"].map(m => <Cell key={m} id={`color-picker ${m}`} w={240}><ColorPicker label={m} defaultModel={m} defaultValue="#8D4DF3" alpha /></Cell>)}
</div>;

function Live() {
  const [n, setN] = useState(12);
  return <div style={{ padding: 32, display: "grid", gap: 32, justifyItems: "start" }}>
    {[["checkbox", Checkbox], ["radio", Radio]].flatMap(([k, One]) => ["surface", "soft"].flatMap(v => ["md", "lg"].map(s => <div key={k + v + s} data-thumb={`${k} ${v} ${s}`} style={{ inlineSize: 148 }}><One variant={v} size={s} layout="thumbnail" leadingVisual={<span style={{ background: "#888" }} />} label="Label" value="x" name={k + v + s} /></div>)))}
    <div id="media" style={{ inlineSize: 148 }}><Radio variant="soft" layout="media" leadingVisual={<span />} label="Label" description="Description" value="x" name="media" /></div>
    <div id="area"><ColorPicker label="Fill" defaultValue="#8D4DF3" /></div>
    {[["88"], ["120"], ["133"], ["200"], ["120", 60], ["120", 101], ["200", 60.5]].map(([w, h]) => <div key={w + h} data-align={h ?? "auto"} style={{ inlineSize: +w, blockSize: h }}><AlignmentPicker label="Alignment" /></div>)}
    <div id="number"><NumberField aria-label="Number" value={n} step={2} min={0} max={14} onValueChange={v => { window.__log.push(`change ${v}`); setN(v); }} onValueCommit={v => window.__log.push(`commit ${v}`)} /></div>
    <div id="upload" style={{ inlineSize: 280 }}><FileUploadList><FileUploadItem name="Report.pdf" size={1234567} status="complete" /><FileUploadItem name="Report.pdf" size={1234567} status="error" error="The upload failed before it finished" /></FileUploadList></div>
    <div id="content-sized" style={{ inlineSize: "fit-content" }}><InputGroup style={{ inlineSize: "100%" }}><NumberField aria-label="Opacity" defaultValue={100} unit="%" steppers={false} /></InputGroup></div>
  </div>;
}

window.__log = [];
createRoot(document.getElementById("root")).render(<>
  <Set name="default" /><Set name="large" data-area-type={16} data-area-density={36} data-area-surface={2} data-area-radius="pill" />
  <Set name="compact" data-area-type={12} data-area-density={28} data-area-surface={0} data-area-stroke={0} />
  <Set name="rtl" dir="rtl" /><Live />
</>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
