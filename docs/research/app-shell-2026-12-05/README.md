# The app's shell from the owner's mock (2026-12-05)

The owner shared a mock of the whole window and asked for: the app to look exactly like it, built from Area; every
panel white; Home, References, Systems and Projects as galleries (References possibly a waterfall); research into
Cursor, Claude Code, Codex, Framer, Figma and others on which features matter; how the Sidebar's tree changes with
what is open; and the gaps and layout questions. Text size and spacing could stay Area's where they are better.

The mock is the brief's build step 0 drawn out: the Library's shell (Labs › Library: tree, tabs, header, the boxed
frame cards from PR #250) as the app itself, with Agent / Design / Code in the Inspector.

## What is built (uncommitted)

| Region | Change | Where |
| --- | --- | --- |
| Sidebar | White, the page's own ground (was Area's subtle step since 2026-10-22). Places in the mock's order: Home, References, Systems, Projects. On Home, a **Projects** list (5, then Show more), then the **Library's tree** (owner, 2026-12-05: Area, Examples, the projects, References and Context as folders, with counts; its filter icon filters it; a row opens in the Library's tab, ⌘-click in a new one). Recent went: it repeated the places | `styles/app.css`, `app-nav.tsx`, `pages/home.tsx`, `library/sidebar.tsx` (`LibraryTree`) |
| Canvas bar | A page title at its start on gallery pages (`Workspace heading`: "Area" on Home, "Systems", "Projects"); at its end the order (the mock's filter icon: Recently changed / Name), the layout dropdown (Grid / Waterfall), then + | `studio.tsx`, `gallery-card.tsx`, `styles/gallery.css` |
| Cards | One gallery card for the app: Design card's boxed frame (`look="frame" caption="head" ground="surface" room`): name, fact and status Badge along the head; one dropdown, Copy and More at its end; the picture in its well. In a grid every room is the mock's 8:7, so rows line up; in a waterfall each card keeps its content's shape | `gallery-card.tsx` |
| Home | One gallery (was Continue's table and Latest's timeline): a setting (Density), each system, each project, the newest saved references, a collection's collage, the palette, the live version's notes, type, icons, accent. Unpublished changes show as an Alert above it. + opens New project / New system | `pages/home.tsx`, `pages/home-gallery.tsx` |
| Systems, Projects | Galleries of the card: a system's themes in its dropdown, a project's pages in its; screens drawn whole in the room | `pages/workspace-lists.tsx` |
| References | Waterfall by default (Grid and List remain); collections as collage cards; every picture in the card | `pages/imagery.tsx` |
| Inspector | Views in the mock's order: **Agent** (was Chat, last), Design, Code; Theme and Files follow on the pages that have them | `studio.tsx` |
| Composer | Under it, **Project ⌄** (Area, each project, each system: choosing opens its tab, whose chat it is) and **Variation ⌄** (a project's Main and explorations, or a system's themes) | `studio.tsx` (`AgentScope`), `styles/chat.css` |

Area's own values were kept over the mock's where they differ: the feed margin (32, the mock's ≈16), the card gap
(16), type 13, Sidebar 240 and Inspector 256 (the mock's ≈313 and ≈300). Each is a one-line change if the mock's
numbers are wanted.

## How the Sidebar's list changes with what is open

The places stay fixed at the top (every peer does this: Figma's File / Assets, Cursor's views, Framer's Pages /
Layers / Assets); only the list under them changes. Today and proposed:

| Open | List under the places (today) | Proposed next |
| --- | --- | --- |
| Home | Projects, then the Library's tree (built) | Pinned on top; the Library's own Sidebar and the app's become one (step 0) |
| References | Discover, Following, Saved; a collection's list | Collections as a tree with counts; a collection opens its sub-collections |
| Systems / Projects | Every system or project, New … | The same, with status marks (unpublished changes, the agent working, needs you) |
| A system's tab | Its name pinned; Themes, Foundations (folded), Components, Patterns, Versions; then the page's own list (component families by kind, icon categories, type roles) | Unchanged; Collapse all on long lists |
| A project's tab | Overview, Preview, Pages, Explorations, Versions; the open page's layers as a tree with kind icons | Layers drag to reorder, Collapse all |
| An element (Library) | Its folder's tree | Its sub-elements, variants and files |
| Settings | Its sections | Unchanged |

Rules: one list at a time under the places, never two scroll regions fighting; the current row always in view; a list
head names it with its filter icon (⌥⌘F), as today.

## Research: what the peers put in each region

From the research pass (official docs and changelogs; Arc, Raycast, Notion and v0 from general knowledge). Marked for
Area, which prepares work for other tools and does not run code itself.

| # | Feature | Who has it | For Area |
| --- | --- | --- | --- |
| 1 | Fixed places, a context list under them | Figma, Cursor, Framer | **Must**; built |
| 2 | Home that resumes: recents with pictures, an agent prompt, new references | Figma, Framer, Codex | **Must**; gallery built, prompt not |
| 3 | ⌘K for places, items and actions; / in the composer | Cursor, Linear, Raycast | **Must**; exists |
| 4 | One More (···) per card, one main hover action | Figma, Make, Lovable | **Must**; the mock's head is one button heavier (dropdown + Copy + More) |
| 5 | Status marks on rows (agent working, needs you, changed) | Claude Code, Codex | **Must**; not built |
| 6 | Version history on every item: preview, name, restore | Figma, Make, Lovable | **Must**; systems and projects have Versions |
| 7 | Composer: +, model, mic, Project / Variation | Claude Code, Codex | **Must**; built |
| 8 | "What changed" chips in the transcript opening a before/after picture | Claude Code, Lovable | **Should** |
| 9 | Point at the canvas to send an element to the chat | Cursor Design Mode, Lovable | **Should**; the brief's "shows tool work as pictures" |
| 10 | Sort and layout in the view menu | Linear | **Should**; built (list view on References only) |
| 11 | Pinned, Collapse all, kind icons in trees | Figma, Codex, Linear | **Should** |
| 12 | An Agent summary card: brief status, changes, context used | Claude Code | **Should** |
| 13 | A notice when an agent finishes; a dot on library updates | Claude Code, Figma | **Should** |
| 14 | Transcript detail levels; side chat; split tabs; sidebar customization; shared agent chats | Claude Code, Cursor, Linear, Figma | **Later** |
| 15 | Environment, permission, worktree and effort pickers; terminal, file editor, merge buttons | Claude Code, Cursor, Codex | **Skip**: these run code; hand off with Open in |
| 16 | Marketplace, contests, a social feed; a status bar; best-of-N models | Framer, VS Code, Cursor | **Skip**: References › Discover covers inspiration; status lives on rows and cards; Variations cover alternatives |

Keep it simple: the three regions already match the peers. The gaps worth building are status on rows, a prompt on
Home, before/after pictures in the chat and point-to-send. The risk is copying the coding tools' pickers and panes.

## Gaps and questions for the owner

1. **The tree on Home.** Answered (owner, 2026-12-05): the Library's tree. Built. Open: a row opens Labs › Library,
   which since the same day is in the app's shell (owner: "join them"): the app's Sidebar (its places; Overview and
   Discover; the tree as the list), the app's tabs (one per Library place, named for what is open; ⌘-click opens a new
   app tab), the title and the View, Add and inspector controls in the Canvas bar. The Library's own Sidebar and tab row
   (`library/tabs.tsx`) are gone. Open: the Library's history is one list across its app tabs, so Back in one tab can
   step to where another tab was.
2. **Code on Home.** The mock always shows Code; Area leaves out a view with nothing in it (rule 14). Code could hold
   the open system's connection snippets (MCP, CLAUDE.md, Tailwind) on every page. Show it always, or only where there
   is code?
3. **Theme and Files.** They now follow Code where a page has them. Keep them as views, or fold Theme into Design?
4. **The card head.** Dropdown + Copy + More is one more control than the peers carry. Keep all three always, show
   Copy on hover, or fold Copy into More?
5. **Panel widths and margins.** The mock's Sidebar is about 313 and its Inspector about 300; Area's are 240 and 256.
   Its Canvas margin is about 16; Area's is 32. Area's are kept: take the mock's?
6. **The title.** Home's bar says "Area" (the workspace). Should it be the workspace's name, the open system's, or
   "Home"?
7. **Tab icons.** The mock gives every tab a folder; Area gives each its kind's icon (system, project, references).
8. **The References button** at the tab row's end duplicates the Sidebar's References; the mock has none there.
   Remove it?
9. **Seams.** The mock shows a seam between Sidebar and Canvas but barely one before the Inspector. Both are kept.
10. **Project / Variation.** Choosing a project under the composer opens its tab (a chat belongs to its place). Should
    it instead point this chat at another project without leaving the page?
11. **List view** for Home, Systems and Projects is not built (References keeps its table).
12. **Old Home.** Continue's table and the Latest timeline went; a system's history is its Versions. Keep a "Latest"
    section under the gallery?

## Not verified

Home's tree was checked in the app (light and dark, a row opening its folder, the filter); the joined Library by its page structure (a row, ⌘-click to a new tab, switching tabs), not by eye. 
The browser pane was hidden for most of the session (it stops painting), and headless Edge would not start in the
sandbox. Home and Systems were checked by eye at 1600 × 900 in light mode; References, the Sidebar's new order and
Projects list, the composer's pickers, dark mode and narrow widths were checked only by typecheck. `check:app-css`
passes; `test:desktop` passed 149 of 151 (files.test.ts failed under the full run and passes alone, 4 of 4).
