// Chat and design cards fixture (suites/chat-design.test.mjs; docs/specs/edit-summary.md, attachment.md, message.md,
// composer.md, design-card.md, box-model.md, 2026-12-23). `?dark` sets the dark theme.
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Approval, Attachment, Badge, BoxModel, Button, Composer, DesignCard, Diff, EditSummary, EditSummaryFile, Message, Plan } from "@area/react";
import "@area/styles/area.css";

if (new URLSearchParams(location.search).has("dark")) document.documentElement.dataset.areaTheme = "dark";
const noop = () => {};
const icon = <svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 3v10M3 8h10" stroke="currentColor" /></svg>;
const diff = <Diff aria-label="Changes" hunks={[{ lines: [{ kind: "added", text: "Value", new: 1 }] }]} />;

/** One card of each frame, alone or as another card's design. */
const Cards = ({ at }) => <div style={{ display: "flex", gap: 16, padding: 16, inlineSize: 688, alignItems: "start" }} data-cards={at}>
  {[["head", { ground: "surface", caption: "head" }], ["stack", { ground: "surface", caption: "stack" }], ["room", { room: true, aspect: "wide" }], ["inside", {}], ["sm", { size: "sm" }]].map(([name, props]) =>
    <DesignCard key={name} data-card={name} style={{ inlineSize: 112 }} look="frame" name="Button" detail="Value" controlsEnd={<Button size="sm" iconOnly icon={icon} aria-label="More" />} {...props}><Button size="sm">Go</Button></DesignCard>)}
</div>;

function App() {
  const [events, setEvents] = useState("");
  return <div style={{ display: "grid", gap: 16, padding: 16, inlineSize: 400 }}>
    <output id="events">{events}</output>
    <EditSummary id="edits" title="Title">
      <EditSummaryFile id="file" name="one.css" added={2} deleted={1} onKeep={noop} onUndo={noop} diff={diff} onOpenChange={(open, event) => setEvents(`${open} ${event?.type}`)} />
      <EditSummaryFile id="words" name="two.css" added={2} />
    </EditSummary>
    {[12, 13, 14, 15, 16].map(type => <div key={type} data-area-type={type} data-tiles={type}>
      <Attachment kind="file" name="Item one with a very long file name that wraps past two lines.pdf" />
      <Attachment kind="quote" name="Quote" text="Body text that wraps onto a second line and then a third one too" badge="Pasted" />
      <div style={{ inlineSize: 280 }}><BoxModel data-box={`${type} 280`} margin={1240} border={1} padding={1234} radius={8} width={1608} height={1184} caption="border-box" /></div>
      <div style={{ inlineSize: 200 }}><BoxModel data-box={`${type} 200`} tone="neutral" margin={24} border={1} padding={16} radius={8} width={608} height={184} caption="border-box" /></div>
    </div>)}
    <Message id="reply" author="assistant"><p>Body text with <a id="bare" href="#x">a link</a>.</p><blockquote id="quote">Quoted words</blockquote></Message>
    <div dir="rtl"><Plan id="plan" items={[{ id: "a", label: "Item", status: "pending", meta: "0 of 2" }]} /></div>
    <Composer id="composer" layout="stacked" label="Message" leadingActions={<Button iconOnly variant="ghost" icon={icon} aria-label="Add" />} />
    <div style={{ inlineSize: 600 }}><Composer id="wide" fullWidth /></div>
    <Approval id="approval" title="Title" items={[{ value: "a", label: "Option one" }]} onChoose={noop} />
    <div id="pictured" style={{ inlineSize: 360 }}><Approval title="Title" layout="grid" style={{ "--area-approval-columns": 2 }} items={["Short", "Option two with words", "Option three with a good many more words than two lines hold", "Supercalifragilisticexpialidocious"].map(label => ({ value: label, label, visual: <span>Picture</span> }))} onChoose={noop} /></div>
    <i id="blocks" style={{ color: "var(--area-edge-blocks)" }} />
    {["success", "info"].map(tone => <div key={tone}>
      <DesignCard look="frame" ground="surface" caption="head" name="Button" detail="Value" actions={<Badge size="sm" tone={tone} data-status={`head ${tone}`}>Ready</Badge>}
        controlsEnd={<><Button id={`solid-${tone}`} variant="solid" size="sm" iconOnly icon={icon} aria-label="Solid" /><Button id={`soft-${tone}`} variant="soft" size="sm" iconOnly icon={icon} aria-label="Soft" /></>}><Button>Continue</Button></DesignCard>
      <DesignCard look="frame" ground="surface" caption="stack" name="Button" detail="Value" actions={<Badge size="sm" tone={tone} data-status={`stack ${tone}`}>Ready</Badge>}><Button>Continue</Button></DesignCard>
    </div>)}
    <Cards at="alone" />
    <div style={{ inlineSize: 720 }}>
      <DesignCard id="host" look="frame" ground="surface" caption="head" name="Name" room fill><Cards at="head" /></DesignCard>
      <DesignCard look="frame" ground="surface" caption="stack" name="Name" room fill reveal><Cards at="stack" /></DesignCard>
    </div>
  </div>;
}
createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
