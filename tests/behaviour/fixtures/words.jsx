// Words given through `labels`, where they are only said or shown after an action (system review 2026-12-22, SF-51).
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { CodeBlock, Combobox, Table, TableHeaderCell, TagPicker, TimeField } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
function App() {
  const [sort, setSort] = useState("none");
  return <div style={{ display: "grid", gap: 16, inlineSize: 320 }}>
    <TagPicker id="tags" aria-label="Étiquettes" items={[{ value: "a", label: "Rouge" }]} onCreate={() => {}}
      labels={{ create: "Créer", added: tag => `${tag} ajouté`, removed: tag => `${tag} retiré`, remove: tag => `Retirer ${tag}` }} />
    <Combobox id="combo" aria-label="Couleur" items={[{ value: "a", label: "Rouge" }]} onCreate={() => {}} labels={{ create: text => `Créer « ${text} »` }} />
    <Table><thead><tr><TableHeaderCell sort={sort} onSortChange={setSort} labels={{ sorted: (heading, order) => `${heading}, tri ${order === "ascending" ? "croissant" : "décroissant"}` }}>Nom</TableHeaderCell></tr></thead><tbody><tr><td>A</td></tr></tbody></Table>
    <CodeBlock id="held" code={"a\nb"} collapsible expanded={false} onExpandedChange={next => window.__log.push(["held", next])} />
    <CodeBlock id="free" code={"a\nb"} collapsible defaultExpanded={false} onExpandedChange={next => window.__log.push(["free", next])} />
    <TimeField id="time" aria-label="Heure" locale="el" defaultValue="09:00" onValueChange={value => window.__log.push(["time", value])} />
  </div>;
}
createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
