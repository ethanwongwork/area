// Fit fixture for rows, floating surfaces and status (system review phase 5, C5B): the parts that hold words in a place
// too narrow for them, at three type and density pairs and right to left (no query), and one live surface or control at a
// time (`?live=…`), centred or at the place asked for, in the window size the suite sets.
import { createRoot } from "react-dom/client";
import { useState } from "react";
import { Badge, Button, CommandPalette, ContextMenu, DescriptionList, DescriptionListItem, Dialog, Drawer, HoverCard, InlineList, LinkProvider, Menu, MenuItem, MenuLabel, MenuSeparator, MenuSub, Meter, Pagination, Popover, PopoverBody, PopoverClose, PopoverDescription, PopoverFooter, PopoverHeader, PopoverTitle, PropertyList, PropertyListItem, Reasoning, Stepper, StepperStep, Tabs, Titlebar, Tooltip, TreeView } from "@area/react";
import { SearchIcon } from "@area/icons";
import "@area/styles/area.css";

const LONG = "A long label that needs more than one line to be read in the narrow place that holds it";
const WORD = "Pneumonoultramicroscopicsilicovolcanoconiosispneumonoultramicroscopic";
const NUMBER = "1,234,567,890";
const WORDS = { one: "A", long: LONG, word: WORD, number: NUMBER, empty: "" };
const I = <SearchIcon />;
window.__log = [];
const q = new URLSearchParams(location.search), live = q.get("live"), n = Number(q.get("n") ?? 1), side = q.get("side") ?? undefined, text = WORDS[q.get("text")] ?? "Item";

const Cell = ({ id, w = 200, children }) => <div data-fit={id} style={{ inlineSize: w }}>{children}</div>;
const each = render => Object.entries(WORDS).map(([k, v]) => render(k, v));
const Set = ({ name, ...at }) => <div {...at} data-set={name} style={{ display: "flex", flexWrap: "wrap", gap: 32, padding: 32 }}>
  {each((k, v) => <Cell key={k} id={`menu ${k}`} w={260}><Menu aria-label="Menu"><MenuLabel>{v}</MenuLabel><MenuItem icon={I} trailing={v}>{v}</MenuItem><MenuItem trailing={v} shortcut="⌘K">Item</MenuItem><MenuItem description={v}>{v}</MenuItem><MenuItem inactive inactiveText={v}>{v}</MenuItem></Menu></Cell>)}
  {["sm", "md"].flatMap(s => ["navigation", "checkbox"].flatMap(m => each((k, v) => <Cell key={s + m + k} id={`tree ${s} ${m} ${k}`} w={180}><TreeView aria-label="Tree" size={s} selectionMode={m} defaultExpandedIds={["a"]} items={[{ id: "a", label: LONG, icon: I, trailing: "12", children: [{ id: "b", label: LONG, trailing: v || undefined }, { id: "c", label: "Item", trailing: v || undefined }] }]} /></Cell>)))}
  {["justified", "columns"].flatMap(l => ["plain", "surface"].flatMap(f => each((k, v) => <Cell key={l + f + k} id={`list ${l} ${f} ${k}`} w={240}><DescriptionList layout={l} variant={f} divided><DescriptionListItem term="Owner" icon={I}>{v}</DescriptionListItem><DescriptionListItem term={v} icon={I}>Value</DescriptionListItem><DescriptionListItem term={v} icon={I}>{v}</DescriptionListItem></DescriptionList></Cell>)))}
  {["sm", "md", "lg"].flatMap(s => ["marker", "plate"].flatMap(p => each((k, v) => <Cell key={s + p + k} id={`tabs ${s} ${p} ${k}`} w={160}><Tabs orientation="vertical" size={s} selection={p} aria-label="Views" items={[{ value: "a", label: v, icon: I }, { value: "b", label: "Two" }]} /></Cell>)))}
  {each((k, v) => <Cell key={k} id={`tabs panel ${k}`} w={260}><Tabs orientation="vertical" aria-label="Views" items={[{ value: "a", label: "One", content: LONG }, { value: "b", label: v, content: "Panel" }]} /></Cell>)}
  {each((k, v) => <Cell key={k} id={`stepper ${k}`} w={180}><Stepper orientation="vertical" aria-label="Steps"><StepperStep status="complete" title={v} description={v} /><StepperStep status="current" title="Step" description={v} /></Stepper></Cell>)}
  {["none", "dot", "rule"].flatMap(d => each((k, v) => <Cell key={d + k} id={`inline ${d} ${k}`} w={160}><InlineList separator={d}><span>{v}</span><span>Item</span></InlineList></Cell>))}
  {each((k, v) => <Cell key={k} id={`property ${k}`}><PropertyList label="Properties"><PropertyListItem label="Value" actions={<Button size="sm" variant="ghost" iconOnly aria-label="Search" icon={I} />}>{v}</PropertyListItem></PropertyList></Cell>)}
  {each((k, v) => <Cell key={k} id={`meter ${k}`} w={160}><Meter label={v || "Label"} valueText={v} value={40} description={v} /></Cell>)}
  {each((k, v) => <Cell key={k} id={`reasoning ${k}`} w={180}><Reasoning defaultOpen>{v}</Reasoning></Cell>)}
  {["sm", "md"].flatMap(s => each((k, v) => <Cell key={s + k} id={`dialog ${s} ${k}`} w={280}><Dialog size={s} title="Title" footer={<Button>OK</Button>}>{v}</Dialog></Cell>))}
  {each((k, v) => <Cell key={k} id={`drawer ${k}`} w={300}><div style={{ position: "relative", blockSize: 240, overflow: "hidden" }}><Drawer inline title="Title">{v}</Drawer></div></Cell>)}
  {each((k, v) => <Cell key={k} id={`palette ${k}`} w={340}><CommandPalette inline aria-label="Palette" items={[{ id: "a", label: v || "Item", icon: I }]} /></Cell>)}
  <Cell id="folded" w={240}><DescriptionList variant="surface" divided visibleCount={2}>{["One", "Two", "Three", "Four"].map(t => <DescriptionListItem key={t} term={t}>Value</DescriptionListItem>)}</DescriptionList></Cell>
  {["sm", "md"].flatMap(s => [["bare", "Title"], ["span", <span key="s">Title</span>]].map(([k, t]) => <Cell key={s + k} id={`titlebar ${s} ${k}`} w={320}><Titlebar size={s} end={<Button size="sm" variant="ghost" iconOnly aria-label="Search" icon={I} />}>{t}</Titlebar></Cell>))}
</div>;

const Router = ({ href, children, ref, ...rest }) => <a {...rest} ref={ref} href={href} onClick={event => { event.preventDefault(); rest.onClick?.(event); }}>{children}</a>;
function PaginationLive() {
  const pager = <Pagination pageCount={3} getHref={p => `#page-${p}`} onPageChange={p => window.__log.push(`page ${p}`)} />;
  return <>{side === "router" ? <LinkProvider component={Router}><Pagination pageCount={3} getHref={p => `/page/${p}`} onPageChange={p => window.__log.push(`page ${p}`)} /></LinkProvider> : pager}<Button id="after">After</Button></>;
}
function TabsLive() {
  const [value, setValue] = useState("t16");
  const items = Array.from({ length: 20 }, (_, i) => ({ value: `t${i + 1}`, label: `Tab ${i + 1}`, content: `Panel ${i + 1}` }));
  return <><div style={{ inlineSize: 240 }}><Tabs id="strip" selection={side === "plate" ? "plate" : undefined} aria-label="Views" items={items} value={value} onValueChange={setValue} /></div>
    <div style={{ inlineSize: 240 }}><Tabs id="manual" activationMode="manual" aria-label="Manual" items={items.slice(0, 3)} /></div>
    <Button id="set" onClick={() => setValue("t3")}>Set</Button></>;
}
const TREE = [{ id: "a", label: "Alpha" }, { id: "p", label: "Parent", disabled: true, children: [{ id: "c", label: "Child" }] }, { id: "g", label: "Gamma", disabled: true }, { id: "z", label: "Zeta" }];
const rows = count => Array.from({ length: count }, (_, i) => <MenuItem key={i} icon={I} onClick={() => window.__log.push(`row ${i}`)}>{i ? `Item ${i}` : text}</MenuItem>);
const sub = <MenuSub label="More" id="sub"><MenuItem inactive inactiveText="Not yet">First</MenuItem>{rows(n)}<MenuSub label="Deeper" id="deep"><MenuItem>Deep</MenuItem></MenuSub></MenuSub>;
const trigger = <Button id="t">Open</Button>;
function DrawerLive() {
  return <><Drawer modal={side !== "none" ? undefined : false} onOpenChange={open => window.__log.push(`drawer ${open}`)} title="Title" trigger={trigger}>Body</Drawer></>;
}
const LIVE = {
  popover: () => <Popover id="x" side={side} arrow={q.has("arrow")} align={q.get("align") ?? undefined} trigger={trigger}><PopoverHeader><PopoverTitle>{text}</PopoverTitle><PopoverDescription>{text}</PopoverDescription><PopoverClose /></PopoverHeader><PopoverBody>{Array.from({ length: n }, (_, i) => <p key={i} style={{ margin: 0 }}>{text}</p>)}</PopoverBody><PopoverFooter><Button size="sm">OK</Button></PopoverFooter></Popover>,
  hover: () => <HoverCard id="x" side={side} align={q.get("align") ?? undefined} trigger={<a id="t" href="#x">Open</a>}><PopoverBody>{text}</PopoverBody></HoverCard>,
  tooltip: () => <Tooltip id="x" side={side} trigger={trigger}>{text}</Tooltip>,
  menu: () => <><Menu id="x" trigger={trigger}><MenuItem>One</MenuItem><MenuItem>Two</MenuItem>{sub}<MenuSeparator /><MenuItem>Last</MenuItem></Menu><Button id="after">After</Button></>,
  context: () => <ContextMenu menu={<>{sub}<MenuSeparator />{rows(n)}</>}><div id="t" tabIndex={0} style={{ inlineSize: 160, blockSize: 60, outline: "1px dashed" }}>Area</div></ContextMenu>,
  tree: () => <><TreeView id="tree" aria-label="Tree" selectionMode={side} defaultExpandedIds={["p"]} items={TREE} onActivate={id => window.__log.push(`activate ${id}`)} onSelectedChange={ids => window.__log.push(`select ${ids}`)} /></>,
  tabs: TabsLive, pagination: PaginationLive, drawer: DrawerLive,
  palette: () => <CommandPalette defaultOpen aria-label="Palette" items={[{ id: "a", label: "More", items: [{ id: "b", label: "Inner" }] }]} />,
  floating: () => <Titlebar variant="floating">Title</Titlebar>,
  pressed: () => <div>{[["#0b57d0", "#fff"], ["#757575", "#fff"], ["#ff9500", "#000"], ["#767676", "#000"]].map(([background, color]) => <div key={background} style={{ background, color, padding: 24, display: "flex", gap: 16 }}>{["color", "soft", "outline", "solid", "modern", "plain"].map(variant => <Badge key={variant} as="a" variant={variant} overColor href="#x">Link</Badge>)}</div>)}</div>,
  oncolor: () => <div style={{ background: "#0b57d0", color: "#fff", padding: 24, display: "flex", gap: 16 }}><Badge as="a" onColor href="#x">Link</Badge><Badge onColor onDismiss={() => {}} dismissLabel="Remove">Badge</Badge></div>,
  reasoning: () => <Reasoning>Body</Reasoning>,
};
const One = live && LIVE[live];
createRoot(document.getElementById("root")).render(One
  ? <div data-live={live} style={{ display: "grid", placeItems: q.get("at") ?? "center", gap: 16, inlineSize: "100%", minBlockSize: "calc(100vh - 48px)" }}><div style={{ minInlineSize: 0 }}><One /></div></div>
  : <>
    <Set name="default" />
    <Set name="large" data-area-type="16" data-area-density="36" data-area-radius="pill" data-area-surface="2" />
    <Set name="small" data-area-type="12" data-area-density="28" data-area-radius="0" data-area-surface="0" />
    <Set name="rtl" dir="rtl" />
  </>);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
