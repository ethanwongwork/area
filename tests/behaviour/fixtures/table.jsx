// Table fixture: a sortable Table (Name, Size) whose rows the page sorts in onSortChange, between two buttons, so the
// table suite can Tab through its sort buttons and read what the shared announcer says. window.__log records sorts.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Button, Table, TableHeaderCell, TableCell } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const ROWS = [{ name: "Item two", size: 12 }, { name: "Item one", size: 30 }, { name: "Item three", size: 4 }];

function App() {
  const [sort, setSort] = useState({ key: "name", order: "none" });
  const order = key => sort.key === key ? sort.order : "none";
  const rows = sort.order === "none" ? ROWS : [...ROWS].sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : -1) * (sort.order === "ascending" ? 1 : -1));
  const change = key => next => { window.__log.push(`${key}:${next}`); setSort({ key, order: next }); };
  return <div style={{ padding: 32, display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
    <Button id="before">Before</Button>
    <Table id="table" aria-label="Files">
      <thead><tr>
        <TableHeaderCell id="name" sort={order("name")} onSortChange={change("name")}>Name</TableHeaderCell>
        <TableHeaderCell id="size" numeric sort={order("size")} onSortChange={change("size")}>Size</TableHeaderCell>
      </tr></thead>
      <tbody>{rows.map(row => <tr key={row.name}><TableCell>{row.name}</TableCell><TableCell numeric>{row.size}</TableCell></tr>)}</tbody>
    </Table>
    <Button id="after">After</Button>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
