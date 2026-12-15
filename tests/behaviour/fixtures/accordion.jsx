// Accordion fixture (docs/specs/accordion.md; Documentation: content.mjs › accordion). A single-open Accordion with a
// disabled item, a `multiple` Accordion, and a standalone AccordionItem (a toggle), between two plain buttons that
// anchor the Tab order. Every change is logged to window.__log. `?rtl` sets dir="rtl" on the document.
import { createRoot } from "react-dom/client";
import { Accordion, AccordionItem, Button } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const params = new URLSearchParams(location.search);
if (params.has("rtl")) document.documentElement.dir = "rtl";

function App() {
  return <div style={{ display: "grid", gap: 24, inlineSize: 480, padding: 24 }}>
    <Button id="before">Button</Button>
    <Accordion id="single" defaultValue={["one"]} onValueChange={value => window.__log.push(`single:${value.join(",")}`)}>
      <AccordionItem id="item-one" value="one" heading="Item one">Body text</AccordionItem>
      <AccordionItem id="item-two" value="two" heading="Item two" disabled>Body text</AccordionItem>
      <AccordionItem id="item-three" value="three" heading="Item three"><Button id="inside">Action</Button></AccordionItem>
      <AccordionItem id="item-four" value="four" heading="Item four">Body text</AccordionItem>
    </Accordion>
    <Accordion id="multi" multiple variant="divided" onValueChange={value => window.__log.push(`multi:${value.join(",")}`)}>
      <AccordionItem id="multi-one" value="one" heading="Option one">Body text</AccordionItem>
      <AccordionItem id="multi-two" value="two" heading="Option two">Body text</AccordionItem>
    </Accordion>
    <AccordionItem id="toggle" heading="Title" onOpenChange={open => window.__log.push(`toggle:${open}`)}>Description</AccordionItem>
    <Button id="after">Cancel</Button>
    <div style={{ blockSize: 400 }} />
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
