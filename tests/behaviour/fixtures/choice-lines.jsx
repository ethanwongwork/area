// Choice-lines fixture (SF-34, PR-04): Checkbox and Radio groups whose options are plain, described, wrapped and mixed,
// at type 12, 13 and 16. The suite reads where the first option starts and the gap between one option and the next.
import { createRoot } from "react-dom/client";
import { Checkbox, CheckboxGroup, Radio, RadioGroup } from "@area/react";
import "@area/styles/area.css";

const D = "Description", LONG = "A long option label that wraps onto a second line";
const SETS = { plain: [["One"], ["Two"], ["Three"]], described: [["One", D], ["Two", D], ["Three", D]], mixed: [["One"], ["Two", D], ["Three"], [LONG], ["Five", D]], wrapped: [[LONG], [LONG]] };
const CASES = [[12, 28], [13, 32], [16, 36]];

createRoot(document.getElementById("root")).render(CASES.map(([type, density]) => ["md", "lg"].map(size =>
  <div key={`${type}${size}`} data-area-type={type} data-area-density={density} style={{ display: "flex", gap: 32, alignItems: "flex-start", paddingBlock: 16 }}>
    {Object.entries(SETS).flatMap(([name, options]) => [
      <div key={`c-${name}`} data-case={`checkbox ${type} ${size}`} data-set={name} style={{ inlineSize: 180 }}><CheckboxGroup label="Label" error="Error message">{options.map(([label, description]) => <Checkbox key={label} size={size} value={label} label={label} description={description} />)}</CheckboxGroup></div>,
      <div key={`r-${name}`} data-case={`radio ${type} ${size}`} data-set={name} style={{ inlineSize: 180 }}><RadioGroup label="Label" error="Error message" name={`${type}${size}${name}`}>{options.map(([label, description]) => <Radio key={label} size={size} value={label} label={label} description={description} />)}</RadioGroup></div>,
    ])}
  </div>)));
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
