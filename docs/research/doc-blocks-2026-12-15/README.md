# Document blocks (2026-12-15)

Owner: "documentation artifacts that can exist as standalone files in projects … editable notion style document feeds
that have text, images, do's and don'ts, interactive diagrams, embedded design item container frames … very simple with
not a lot of different styles … this would also be very helpful to make the chat experience more visual and less text
based … a toolkit of blocks … used to handoff and support designs."

Built in the app as Labs › Docs (`#labs/docs`). Not owner-reviewed. Nothing here is a new Area component: every block
is a composition of existing ones (GOVERNANCE.md, rung 3), so it lives in `apps/desktop/src/docs` until the look is
approved.

## The file

A document is a Markdown file, `<name>.area.md`, kept in the project beside the design it explains.

- **Why Markdown.** It reads in any editor, on GitHub, in a pull request's diff and in a chat. An agent already writes
  it. A file made of JSON blocks would need Area to be read at all.
- **What Markdown has no words for** is written as a fenced block named `area:<block>`. A tool that does not know the
  blocks shows them as code, which is still readable; Area draws them.
- **Inside a block**, four kinds of line, all optional:

  | Line | Means | Example |
  |---|---|---|
  | `key: value` at the margin | a setting of the block | `title: Button` |
  | `- key: value`, then indented `key: value` lines | a row: a version, a cell, a step, a number | `- label: Small` / `  demo: button/size-small` |
  | a pipe table | the block's data | a chart's rows |
  | `A -> B: label` (diagram only) | an arrow | `Rest -> Hover: Pointer over` |

  Anything else is the block's words (a note's text, a fact list's `Term: value` lines).
- **A design is named, not pasted**: `demo: button/size-small` is a component family and one of its gallery tiles
  (`button` alone is its first tile), drawn live from the library, so the document never goes stale. `image:` takes a
  path beside the file, `color:` or `token:` a color or a token's name.
- **The file is its blocks joined by blank lines.** Editing one block rewrites only its lines, so a diff shows what
  changed. Parsing is pure and tested, including on text that is still streaming in
  (`apps/desktop/src/docs/doc-parse.ts`, `apps/desktop/tests/doc-parse.test.ts`).

Sample: `apps/desktop/src/content/docs/button-handoff.area.md`.

## The blocks

Nineteen kinds, two containers. Markdown gives eight; eleven are named.

| Block | Written as | Drawn with |
|---|---|---|
| Title, Heading | `#`, `##`, `###` | 26/30, 18, 16, all strong |
| Text, List, Quote | Markdown | reading text 15/22, at most 80 characters |
| Table | pipe table | Table; a column of numbers is set as numbers |
| Code | fence | Code block |
| Picture | `![alt](src "caption")` | the picture at the frame's corner, caption under it |
| Rule | `---` | a hairline |
| **Frame** | `area:frame` | Design card's boxed frame (`look="frame" caption="head"`): name, fact, status, then a dropdown of its versions (its rows), Copy and More. The design is live |
| **Do and don't** | `area:do` | the boxed frame, its name the verdict with a tone mark; the reason under it |
| **Variations** | `area:variations` | small boxed frames (`caption="stack"`) in a grid |
| **Bento** | `area:bento` | four columns; a cell is a small frame, a number or words; `span`, `rows` |
| **Chart** | `area:chart` + a table | Chart in a Card (`kind`: bar, line, area, donut) |
| **Numbers** | `area:stats` | Card's value, a change as a tone Badge |
| **Facts** | `area:facts` | Description list; a status word becomes its Badge |
| **Note** | `area:note` | Alert, multiline |
| **Diagram** | `area:diagram` | boxes ranked by their arrows; choosing a box lights its arrows and shows its note |
| **Steps** | `area:steps` | Timeline |
| **Colors** | `area:colors` | small frames painted with the color |

The two containers are the owner's two pictures of 2026-12-15: the boxed frame with its head (a design), and the same
frame small with its name stacked under it. Data sits in Card with the same corner, inset and faint edge.

## Rules

Taken from the Feed kit and the Chat kit (PRODUCT_UI.md, "Type and rhythm in the kits"); the document adds only these.

1. One column, the reading column (768) at most. Blocks 16 apart. A `##` heading stands 48 from what is over it, a
   `###` 24. Text sits 4 in from the frames.
2. Three heading sizes, by size alone. In a chat every heading is the 16 title (the Chat kit's one heading style).
3. A grid fills its row: two, three or four cells take the column; past four they wrap, four across at most. Under
   560 a grid of three or four goes to two; under 400 to one. A bento goes four, two, one.
4. A caption is 12, muted, 8 under its block. A do or don't reason is 13 in the default ink: it is read, not a caption.
5. A document answers to its own width (a container), so one file reads in the Canvas, beside a chat (456) and in a
   panel (268).
6. Copy follows WRITING.md; "color" in UI words.

## Editing

Labs › Docs, Edit. A handle shows in the gutter before a block on hover or focus (nothing is drawn over the block) and
opens its menu: Edit, Add below (every block, grouped Words, Designs, Data), Duplicate, Move up, Move down, Remove.

- A title, a heading or a paragraph is typed in place, as its Markdown. Enter starts the next paragraph, Escape leaves
  it as it was, emptied it is removed.
- Any other block opens its source over it and redraws as it is typed.

## In a chat

`apps/desktop/src/chat/markdown.tsx` draws an `area:` fence in a reply with the same blocks, also while it streams. An
agent that answers with a frame, variations, a chart or a diagram needs no new tool, only the block's few lines.

## Files in a project (2026-12-16, owner: "Build file saving")

A project's **Documents** page (`#project/<id>/documents/<path>`, `apps/desktop/src/pages/documents.tsx`; a row in the
project's nav) lists the `*.area.md` files in the project's folder, opens one in the reading column and edits it there.

- **The bridge** is `apps/desktop/electron/docs.cjs` (`areaDesktop.docs`: `list`, `read`, `write`, `create`). It is always
  on, unlike Technical tools, so it is narrow: only a path ending `.area.md`, written from the folder with no step out of
  it, resolved inside the folder with links followed. It reuses `tools.cjs` `readText` and `writeText`.
- **Saving** is the document's own: a change is written 600 ms after the last one (`docs/doc-file.ts` `SAVE_AFTER`), one
  write at a time, and at once on Done and when another document is chosen. The Canvas bar says Saved, Saving or Not saved.
- **A change made elsewhere** (Chat, an editor) since the file was read is never written over without asking: the page
  shows a notice with "Open the file again" and "Keep this version". Coming back to the window reads the file again when
  nothing here is waiting to be saved.
- **New document** asks a name and makes `docs/<name>.area.md` (numbered when taken, never over a file), with the name
  as its title, open for editing.
- Tests: `apps/desktop/tests/doc-files.test.ts`. Tried in the real window with a test project and folder: open, new,
  add a block, a change from another app while clean and while edited, switching documents; light and dark.

## Not built

- A document as an element in the Library. Renaming, moving and deleting a document from the app (the folder's own
  tools do it today).
- The lab's own edits still stay in the app's storage: its sample is the app's file, not a project's.
- Dragging a block to move it, a `/` menu while typing, and undo.
- Pictures beside the file: `image:` paths resolve against the app, not the file's folder.
- Telling the agent about the blocks (a short section in its instructions) so chat replies use them unasked.
- A narrow frame's head keeps Copy and More and cuts the name short at 268.
- Keyboard and screen reader pass on the diagram and the editor (area-a11y-audit).
