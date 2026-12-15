// Board fixture (docs/specs/board.md; Documentation: content.mjs › board). Two columns: the first with header
// actions, two cards (the first with its own actions) and Add new; the second coloured, one card, no actions and no
// add row. Each card's link carries its id and its list item the same class. Cards link to in-page addresses; opening one, each action and Add new are logged to window.__log (the
// card's open is prevented so the page stays). `?rtl` sets dir="rtl" on the document.
import { createRoot } from "react-dom/client";
import { Board, BoardCard, BoardColumn, Button } from "@area/react";
import "@area/styles/area.css";

window.__log = [];
const params = new URLSearchParams(location.search);
if (params.has("rtl")) document.documentElement.dir = "rtl";
const log = what => () => window.__log.push(what);
const open = what => event => { event.preventDefault(); window.__log.push(`open:${what}`); };
const plus = <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 3v10M3 8h10" stroke="currentColor" fill="none" /></svg>;
const action = (id, label) => <Button id={id} variant="ghost" tone="neutral" size="sm" iconOnly icon={plus} aria-label={label} onClick={log(id)} />;

function App() {
  return <div style={{ display: "grid", gap: 24, padding: 24 }}>
    <Button id="before">Button</Button>
    <Board id="board" aria-label="Label">
      <BoardColumn id="col-one" title="Label one" count={2} onAdd={log("add:one")}
        actions={<>{action("col-add", "Add to Label one")}{action("col-more", "Label one options")}</>}>
        <BoardCard id="card-one" className="card-one" href="#one" title="Item one" onClick={open("one")}
          actions={<>{action("card-edit", "Edit title")}{action("card-more", "More actions")}</>} />
        <BoardCard id="card-two" className="card-two" href="#two" title="Item two" onClick={open("two")} />
      </BoardColumn>
      <BoardColumn id="col-two" title="Label two" color="purple" count={1}>
        <BoardCard id="card-three" className="card-three" href="#three" title="Item three" onClick={open("three")} />
      </BoardColumn>
    </Board>
    <Button id="after">Cancel</Button>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
requestAnimationFrame(() => requestAnimationFrame(() => { window.__ready = true; }));
