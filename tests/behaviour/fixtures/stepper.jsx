// Stepper fixture (docs/specs/stepper.md; Documentation: navigation.mjs › stepper). A linear Stepper on its third
// step, its second step disabled, whose done steps go back (onStepSelect); a nonLinear Stepper with an error step; a
// read-only Stepper with no onStepSelect. Plain buttons anchor the Tab order. Every selection is logged to
// window.__log. `?rtl` sets dir="rtl" on the document; `?vertical` stacks the linear Stepper.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Button, Stepper, StepperStep } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const params = new URLSearchParams(location.search);
if (params.has("rtl")) document.documentElement.dir = "rtl";
const orientation = params.has("vertical") ? "vertical" : "horizontal";

function App() {
  const [linear, setLinear] = useState(2);
  const [free, setFree] = useState(0);
  return <div style={{ display: "grid", gap: 32, inlineSize: 900, padding: 24 }}>
    <Button id="before">Button</Button>
    <Stepper id="linear" aria-label="Label" orientation={orientation} current={linear}
      onStepSelect={index => { window.__log.push(`linear:${index}`); setLinear(index); }}>
      <StepperStep id="l0" title="Item one" />
      <StepperStep id="l1" title="Item two" disabled />
      <StepperStep id="l2" title="Item three" description="Description" />
      <StepperStep id="l3" title="Item four" />
    </Stepper>
    <Button id="next" onClick={() => setLinear(c => Math.min(c + 1, 3))}>Action</Button>
    <Stepper id="free" aria-label="Value" current={free} nonLinear
      onStepSelect={index => { window.__log.push(`free:${index}`); setFree(index); }}>
      <StepperStep id="f0" title="Option one" />
      <StepperStep id="f1" title="Option two" status="error" />
      <StepperStep id="f2" title="Option three" />
    </Stepper>
    <Stepper id="static" aria-label="Title" current={1}>
      <StepperStep id="s0" title="One" />
      <StepperStep id="s1" title="Two" />
    </Stepper>
    <Button id="after">Cancel</Button>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
