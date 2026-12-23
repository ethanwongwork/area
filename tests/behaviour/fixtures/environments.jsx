// Environments fixture (system review 2026-12-22, SF-24 to SF-29): right to left with Hebrew words, narrow boxes, forced
// colours and a small window, over the shared rules in inset.css, overlay.css and forced-colors.css.
import { createRoot } from "react-dom/client";
import { useEffect } from "react";
import { Badge, Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, Button, ButtonGroup, Calendar, Chip, Citation, CodeBlock, Combobox, Count, EmptyState, Kbd, Menu, MenuItem, MenuSub, Nav, NavGroup, NavItem, NumberField, OTPField, Pagination, Plan, Popover, PopoverBody, PopoverHeader, PopoverTitle, Queue, Segmented, Select, SettingRow, Stepper, StepperStep, Tag, TimeField, ToggleGroup, ToggleGroupItem, TokenRow, TreeView } from "@area/react";
import "@area/styles/area.css";

const LONG = "A very long name that cannot fit the room it is given here";
const options = [{ value: "a", label: "אחד" }, { value: "b", label: "שתיים" }, { value: "c", label: "שלוש" }];
const Box = ({ id, w = 180, children, ...rest }) => <div id={id} style={{ inlineSize: w }} {...rest}>{children}</div>;

function App() {
  useEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; })); }, []);
  return <div style={{ display: "grid", gap: 16, justifyItems: "start", inlineSize: 700 }}>
    <div id="rtl" dir="rtl" lang="he" style={{ display: "grid", gap: 12, inlineSize: 400 }}>
      <Segmented aria-label="Label" id="rtl-segmented" defaultValue="b" options={options} />
      <div id="rtl-plan"><Plan title="Title" items={[{ id: "a", label: "אחד", status: "complete" }, { id: "b", label: "שתיים", status: "current" }]} /></div>
      <p>שלום <Count id="rtl-count" count={120} /> <Kbd id="rtl-kbd" keys={["mod", "K"]} /> <Citation id="rtl-citation" href="#x" label="אתר" more={2} /></p>
      <div id="rtl-token"><TokenRow name="--accent" value="#FFFFFF" /></div>
      <TimeField id="rtl-time" aria-label="Label" defaultValue="09:30" hourCycle={12} />
      <div id="rtl-otp"><OTPField aria-label="Label" length={4} defaultValue="1234" /></div>
      <NumberField id="rtl-number" aria-label="Label" defaultValue={24} unit="px" />
      <Menu trigger={<Button id="rtl-menu">תפריט</Button>}><MenuItem>אחד</MenuItem><MenuSub label="שתיים" id="rtl-sub"><MenuItem>שלוש</MenuItem><MenuItem>ארבע</MenuItem></MenuSub></Menu>
    </div>
    <Box id="fit-button"><Button>{LONG}</Button></Box>
    <Box id="fit-chip"><Chip>{LONG}</Chip></Box>
    <Box id="fit-badge"><Badge>{LONG}</Badge></Box>
    <p id="marks"><Badge variant="plain">Plain</Badge> <Badge size="sm">Small</Badge> <Count variant="soft" size="sm" count={3} /></p>
    <Box id="fit-tag"><Tag>{LONG}</Tag></Box>
    <Box id="fit-segmented"><Segmented aria-label="Label" defaultValue="a" options={["a", "b", "c", "d"].map(value => ({ value, label: `Option ${value} long` }))} /></Box>
    <Box id="fit-toggles"><ToggleGroup aria-label="Label" variant="soft">{["a", "b", "c", "d", "e"].map(v => <ToggleGroupItem key={v} value={v}>{`Option ${v}`}</ToggleGroupItem>)}</ToggleGroup></Box>
    <Box id="fit-group"><ButtonGroup aria-label="Label">{["a", "b", "c", "d"].map(v => <Button key={v}>{`Option ${v}`}</Button>)}</ButtonGroup></Box>
    <Box id="fit-combobox" w={160}><Combobox aria-label="Label" options={[{ value: "x", label: LONG }]} defaultValue="x" /></Box>
    <Box id="fit-select"><Select aria-label="Label" defaultValue="x"><option value="x">{LONG}</option></Select></Box>
    <Box id="fit-empty" w={160}><EmptyState title="Averylongunbrokennamethatcannotfitthisroom" /></Box>
    <Box id="fit-code" w={240}><CodeBlock title="a/very/long/path/to/a/file/that/cannot/fit.ts" language="TypeScript" code="const one = 1;" /></Box>
    <Box id="fit-setting" w={160}><SettingRow label={LONG} description="Description"><Button>Action</Button></SettingRow></Box>
    <Box id="rows" w={200}><Nav aria-label="Label"><NavGroup label={LONG}><NavItem id="row-short" href="#x">Item number one two</NavItem><NavItem id="row-long" href="#x">{LONG}</NavItem></NavGroup></Nav></Box>
    <div id="tree" style={{ inlineSize: "fit-content" }}><TreeView aria-label="Label" defaultExpandedIds={["a"]} items={[{ id: "a", label: "Folder one", children: [{ id: "b", label: "A name longer than its folder's" }] }]} /></div>
    <Box id="narrow-pages" w={600}><Pagination pageCount={20} defaultPage={6} /></Box>
    <div id="hug-pages" style={{ inlineSize: 600, display: "grid", justifyItems: "start", gridTemplateColumns: "minmax(0, 1fr)" }}><Pagination pageCount={20} defaultPage={6} style={{ maxInlineSize: "100%" }} /></div>
    <Box id="narrow-steps" w={600}><Stepper current={1}>{["Account", "Workspace", "Members", "Confirmation"].map(t => <StepperStep key={t} title={t} />)}</Stepper></Box>
    <Box id="narrow-crumbs" w={200}><Breadcrumb nowrap><BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="#x">{LONG}</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>Current page</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb></Box>
    <Menu trigger={<Button id="wide-menu">Menu</Button>}><MenuItem id="wide-item">{LONG.repeat(6)}</MenuItem></Menu>
    <Popover id="tall" trigger={<Button id="tall-open">Popover</Button>}><PopoverHeader><PopoverTitle>Title</PopoverTitle></PopoverHeader><PopoverBody>{Array.from({ length: 60 }, (_, i) => <p key={i}>Body text</p>)}</PopoverBody></Popover>
    <Popover id="short" trigger={<Button id="short-open">Popover</Button>}><PopoverBody>Body text</PopoverBody></Popover>
    <div id="queue" style={{ inlineSize: 400 }}><Queue items={[{ id: "a", text: "Item one" }, { id: "b", text: "Item two" }]} onDismiss={() => {}} /></div>
    <Calendar aria-label="Label" defaultValue="2026-12-15" />
  </div>;
}
createRoot(document.getElementById("root")).render(<App />);
