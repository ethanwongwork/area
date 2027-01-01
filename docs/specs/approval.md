# Approval spec

**Captures:** none yet; evidence from the products' stylesheets and the Codex TUI snapshots,
`docs/research/inspector-chat-2026-10-18/`.
**Peers:** Composer (the slot it takes), Menu (rows and shortcut keys), Kbd (quiet), Code block (sm), Diff

## Owner decisions

- 2026-10-18: the agent asks before every edit and command (decision 3 of the plan, "go with your recommendations").
- 2026-10-28: Setup becomes "a more compact chat panel, just like cursor, claude, chatgpt" and its question asks in the
  composer's place, so Approval also asks questions (Claude Code's AskUserQuestion is the same card).

## Job and boundaries

The agent asks before it acts: what it wants to do and why, the thing itself (a command, a diff), and numbered choices
with their scope (once, for the session, always; no), plus a field to tell it what to do instead. It takes the
composer's place until answered, so the question is where the person is already looking. Not a Dialog (it does not
block the app), not a Menu (it is a decision, not a list of commands).

It also asks a question (Claude Code asks both kinds in the same card): each choice says what it comes to, an answer
already given is marked when the question is asked again, and among several questions the card says where it is and
offers the way on. Not a RadioGroup: a choice answers at once, as a permission does, and the keys are the same.

## Variants

| Axis | Value | Justification | Where |
|---|---|---|---|
| items | 2 to 4, numbered | yes / scope / no | Claude Code ("Yes", "Yes, allow all edits this session", "Yes, and don't ask again", "No"); Codex (y / p / esc) |
| instead | on, off | "tell Claude what to do instead" | Claude Code last option; Codex "No, and tell Codex what to do differently" |
| detail | none, any (a command in Code block sm, a Diff) | — | Claude Code editable command; Codex "$ cmd" |
| items[].description | none, a line | what a choice comes to | Claude Code AskUserQuestion options (label over a muted description) |
| value | none, the answer given | a question asked again | Claude desktop's question card marks the answered option; Menu's selected row |
| actions | none, any (a compact Pagination sm, a close) | several questions in one card | Claude desktop's "‹ 3 of 4 ›" and close in the card's head |
| footer | none, any (Skip, Continue) | the way on when the answer is not a choice | Claude desktop's Skip on the last row; Cursor's Skip / Run |
| dismissLabel | "cancel", any verb | what Esc does in the hint | "Esc to cancel" (Claude Code); "Esc to skip" for a question |
| layout | list (default), grid | short answers and pictured answers in columns (owner, 2026-11-03, visual questions) | the owner's 2 × 2 reference; Claude's question card's list beside a preview; Radix RadioCards, macOS Appearance (pictures) |
| items[].visual | none, any element | a picture of what the choice comes to | the owner's "Select Interface" cards; Setup's choice cards (Radio `preview`) |

The choices are `items` (a collection is `items`, Governance § 4); `options` stays as a deprecated alias for one
release.

## Sources

| Id | What | Path |
|---|---|---|
| claude-code | permission prompt | `index.css` `_qlaBag`: card padding 8, radius 8; title 1.1em bold; description .9em; vertical buttons padding 6×8, radius 4, inset ring; number shortcut at .6; arrow keys; free text last; "Esc to cancel" |
| codex | approval modal | TUI `approval_modal_exec.snap`, `approval_modal_patch.snap`; app `pending-request-item-panel-*.js` |
| cursor | shell approval row | `ShellToolCallView.js`: mode dropdown left, Skip / Run right |

## Anatomy

```
area-approval                 the Composer's edge, corner and field fill; the agent card's padding (4); text-base; gap ui-cluster
  area-approval__head         the heading and the actions on one row, on the row inset; its first line sits in a row
    area-approval__heading    the title and description, one block
      area-approval__title    strong
      area-approval__description  text-base muted
    area-approval__actions    slot at the end, a row tall, centred on the title's line; last plate on the trailing offset
  area-approval__detail       slot (Code block sm, Diff)
  area-approval__options      rows, ui-row-gap apart (Menu's: 2, compact 0)
    area-approval__option     button: `area-approval__key` (Kbd sm, a 22 square 6 in, its corner the plate's less 6) + `area-approval__label`,
                              gap-row apart; the row plate on hover and focus, the pressed fill while pressed;
                              with a description, `area-approval__lines` holds the label over
                              `area-approval__option-description` (text-base muted), the row 6 above and below;
                              with `value`, `area-approval__check` at the end (chosen: data-selected, aria-current)
    area-approval__tile       with `visual`: the choice as a tile, `area-approval__visual` (the picture, aria-hidden,
                              inert) beside its option button, never inside it (a picture of real UI holds buttons;
                              2026-11-04: a parser split the nested buttons); the button's ::after covers the tile and
                              the tile wears the row plate
    area-approval__instead    the last option row (a label), its field `area-approval__field` the row's text
  area-approval__foot         the last row, ui-row tall, on the row inset
    area-approval__hint       text-base muted: filled Kbd Esc + "to cancel" (dismissLabel)
    area-approval__footer     slot at the end (Skip, Continue), last plate on the trailing offset
```

## Decisions

| Slot · property | Area value | Basis | Reason |
|---|---|---|---|
| shell | Composer's edge, corner and fill; padded 4, the agent card's list padding, so its words sit on the cards' 12 column (2026-11-02; was the Composer's inset, 2 further in); the corner is Composer's expression term for term: the send button's corner (pill buttons add `radius-full`) plus the inset × max(concentric, pill) | peer: Composer (composer.css) | it takes the composer's place; Claude Code's card radius 8 is its own composer's. Audit 2026-10-19: the copy had dropped the pill terms, so pill buttons gave a pill Composer but not a pill Approval |
| gap | 6 (ui-cluster at Compact) | Composer's gap | — |
| head | on the row inset; first line in a row: (ui-row − text-base leading) / 2 above the title | inset.css first-line alignment | round 54: the top had half a row less room than the foot |
| title | text-base strong (2026-11-02; was text-lg) | claude-code bold title | Area's one strong weight |
| description | text-base muted; an option's description too (2026-11-02; were text-sm 12) | claude-code .9em secondary | — |
| mat | 12 from the card's outer edge to a plate (the edge counted once), the chat's frame inset; the title, description, hint and the plates' edges share that line; a trailing control's plate ends on it | owner 2026-11-04 ("build the aligned version") | the plates had hung 6 outside the title's edge |
| options | **filled, aligned**: each a plate in a soft field's paint (fill `input-bg-soft`, edge `input-edge-soft` inside), 4 apart, no hairlines; the number square 6 in on every side (row 34 at type 13); corner the card's less the mat (`--_approval-plate`: 10 in a 22 card); hover bg-component-hover, focus the same with the ring, pressed bg-component-pressed, chosen bg-component-active | peer: soft fields (input.css); DESIGN_SYSTEM nested radius | the answers and the fields in a question share one paint; every corner follows the one outside it |
| number | Kbd sm as a square the extra-small control tall (22), 6 in, its corner the plate's less 6 (`--_approval-key-radius`: 4); the label's first line centred on it; key to words `ui-cluster` | DESIGN_SYSTEM Keycaps (a keycap in a plate takes its corner less its inset) | Kbd's own 8 corner sat nearly level with the plate's 10 and looked squeezed into it |
| Skip | a ghost Button sm at the free row's end, its plate 4 from the row's end, top and foot (the small control centred in the 34 row), corner the plate's less 4 (6) | — | its outline had sat 2 from the end and 6 from the top |
| card corner | the Composer's, the chat card's (16 at the default; plan B1.3); a visual question's unit sets `--area-approval-corner` to row radius + 12 (22) for the frame and the question | — | an answer's plate is the card's less the 12 mat, never under a row's corner (8 at the default; the frame recipe's nested floor, plan B1.1) |
| instead | the last numbered row, its field unfilled | Claude Code (last option is free text) | a filled field added a third grey (cleanup pass 2026-10-19) |
| hint | the card's last row: ui-row tall, centred, text-base muted; Esc a filled Kbd sm, ui-cluster from the words | claude-code "Esc to cancel"; Kbd's rule (a key named in a sentence is filled) | rounds 52 and 53 |
| option description | text-base muted under the label; the row grows with 6 above and below; the key on the label's line, the check centred | peer: Menu's row with a note (model-picker.md: 6 / 6, check centred); inset.css first-line alignment | the card's own description type, so a choice's note and the question's read alike |
| chosen row | Menu's selected fill (bg-component-active), at once, outranking hover; no pressed fill; check icon-md in fg-selection, the other rows' check at rest (opacity 0, scale 0.6) | peer: Menu `[data-selected]`, `.area-menu__check` | one selected paint for every list (Shared state paint) |
| corner hook | `--area-approval-corner` (none by default: the Composer's corner) | a visual question's unit sets it to the cards' corner, so the question and its frame read as one family (2026-11-04 detail pass: 22 beside 16) | Asset card's `--area-asset-card-corner` |
| grid | `layout="grid"`, for pictured answers (words are a list, 2026-11-04): columns `repeat(auto-fill, minmax(max(min(100%, cell), (100% − gaps) / columns), 1fr))`, so never more than `--area-approval-columns` (2 for words, 4 with pictures) and never under the cell (120 words, 96 pictures: two across the 268 Panel, four across a 456 split); 4 between plates; no hairlines; the field the whole last row | pick (docs/research/visual-questions-2026-11-03) | a narrow chat drops columns, a wide one stops at the count |
| visual | a frame `--area-approval-ratio` (4 / 3) on bg-subtle with the cards' edge (Asset card's: `border-width`, `edge-cards`) as an inset outline; its corner the row's less the 4 mat (concentric); in a grid over the key and label (the key and label keep the row inset), in a list a `--area-approval-thumb` (64) thumbnail before them | peers: Radio `preview` (subtle ground, concentric picture), Asset card (edge) | the plate frames the picture as a mat on hover; a white screen on the white card keeps its bounds |
| visual label | two lines, then an ellipsis; breaks between words, inside one only when it is longer than the tile | P3-08, owner 2026-12-28 | a label cut at its first line made answers read alike |
| actions, footer | a row tall; last plate (row − control-sm) / 2 from the card's end, never under 4 (the row inset given back); 4 between controls | the agent chat's card head rule (Cleanup pass) | a trailing plate lines up with Code block's and Plan's |

## Behavior and accessibility

A `section` named by its title through `aria-labelledby` (a named region); the options sit in a `role="group"` also
labelled by the title (`Approval.tsx`, the options `div`), left out when there are no items and no field. A choice's
description describes its button (`aria-describedby`); the answer given is `aria-current="true"`. `onActiveChange`
reports the choice under the pointer, else the one with focus, and undefined once neither is on a choice (the
preview's end). A control in the detail or the footer keeps its own arrows and typing; the digits still choose unless
it takes text. Options are buttons; ArrowUp / ArrowDown move focus among
them and the field, wrapping; digits 1–9 choose; the digit after the last option focuses the field; Escape calls
`onDismiss`, or chooses the last option when there is none; Enter in the field sends it. For 500 ms after it appears,
Enter, Space, Escape and the digits answer nothing and a keyboard click on a choice is ignored (pointer clicks are not). With `autoFocus` the first option takes
focus when the card appears, so the keyboard answers at once; the Chat view sets it where the card takes the composer's
place. It is off by default, so a page of approvals (the gallery) does not move focus. Each option exposes its digit as
`aria-keyshortcuts`, and the Kbd is hidden from its name ("Yes", not "1Yes").

## Visual pass

Seen in the browser preview on 2026-10-19: the recorded run pauses on it in the Chat view (in the composer's place, under the Plan), and both answers play (3 → the no branch; Enter → the edit); the gallery tiles in light. Fixed then: every tile focused its first option on load (now opt-in `autoFocus`, set by the Chat view), and the Kbd made each option's name "1Yes" (hidden from the name; the digit is `aria-keyshortcuts`).

## Verification

React tests (`packages/react/tests/agent-chat.test.mjs`, 9), the full React suite (495), manifest parity, contracts, app typecheck, playgrounds. In the browser preview (4420), 2026-10-19.

## Feedback log

- 2026-11-03 · owner: visual questions for chat and feed ("a main frame and a vertical list of answers … or horizontal
  list or grid of answers") → `layout="grid"` and `items[].visual`; grid arrows in two dimensions. Templates in
  apps/desktop/src/question-kit.tsx; research docs/research/visual-questions-2026-11-03. In review.
- 2026-10-28 · owner: Setup as "a more compact chat panel, just like cursor, claude, chatgpt" → the question card
  (descriptions, value, actions, footer, dismissLabel, onActiveChange); reopened to In review.
- 2026-10-18 · built for Phase 2 of the Inspector chat.
- 2026-10-19 · browser check: tiles stole focus → `autoFocus` opt-in; option names read "1Yes" → Kbd hidden, `aria-keyshortcuts`.

- 2026-10-19 · owner, round 49 (rethink): "are the backplate colors correct, are the 1 2 3 and esc using kbd or badges?" → a cleanup pass: every text style, color, gap and inset traced to a reference value or an Area peer, written below.
- 2026-10-19 · owner, round 50 (rethink): "open to using the backplate kbd. should the numbers still be small? what does the research say, what do other products say? im open to the backplates for numbers too just want to make sure they work with backplates on hover, maybe the badges might need a color change on hover too? see if there are other components that would benefit from this, like badges or kbd in menu rows" → round 51 coherence pass (below).
- 2026-10-19 · owner, round 52 (rethink): "the spacing on the bottom doesnt look correct, the esc to cancel looks way too close to the bottom of the container" → round 53 (below).
- 2026-10-19 · owner, round 53 (rethink): "is the padding/margin at the top correct?" → round 54 (below).
- 2026-10-19 · audit: the corner is Composer's exactly (the pill terms were missing); choices press with
  bg-component-pressed (was the selected fill); rows take Menu's gap-row and ui-row-gap; `options` → `items`
  (deprecated alias kept); Escape with no choices and no `onDismiss` does nothing instead of throwing.

## Review note, 2026-10-19

- **What changed:** new: the agent asks before it edits or runs something, in the composer's place: numbered choices (1–9, arrows), Esc to cancel, and a field to say what to do instead.
- **Why:** Phase 3's engine asks before every edit and command (your decision on the plan); Claude Code's and Codex's approval prompts are the model.

## Cleanup pass, 2026-10-19 (owner, round 49)

The agent chat's shared rules (all five families):

| Rule | Value | Basis |
|---|---|---|
| Lines in the transcript | text-base since 2026-11-02 (was the reply's text-lg); 4 between a line's parts | Cursor: cards 13 under a 14 reply; Cursor ToolCallLine gap 4 |
| Cards (Edit summary, Plan) | one size, text-base; sm buttons | Cursor: cards 13 under a 14 reply |
| Card frame | Composer's edge at border-width: the Blocks edge in light, the card edge in dark (2026-12-23; follows Stroke width, 2026-12-22), container corner, surface fill | Code block |
| Card column | text 12 in: Menu's list padding 4 + the row inset 8 | Menu; Cursor card header 0 12 |
| Card head | one row tall, a rule under it when rows follow; a trailing button (row − control) / 2 from the end, never under 4 | Code block's header |
| Card rows | Menu rows: row height, row inset, row corner, row plate (pressed: bg-component-pressed), Menu's row gap `gap-row` (12, compact 8) so a label after the icon slot lands on the list column, and `ui-row-gap` (2, compact 0) between rows | Menu (`--_menu-gap`, surface.css) |
| What a line opens | 4 under the line, on a 1px rail with its content 12 in | Cursor content gap 4; Claude Code's rail at 12 |
| Backplates | one: the row plate under the pointer or focus | Menu |

Answers to the owner's questions. Backplates: the shell is the Composer's (its edge and field fill, correct: it takes
the Composer's place), but three greys sat on it (the Kbd fill 0.949, the soft field 0.976, the row plate 0.964). Now
there is one, the row plate (Menu's). Keys: they were Kbd in its default, filled keycap, which reads as a badge. Inside
a menu row Area draws keys unboxed and muted (the quiet Kbd, Menu's shortcut paint), so the numbers and Esc are quiet
Kbd now; Esc in the hint takes its sentence's type. What to do instead is the last numbered row (Claude Code's) with
its field as the row's text, not a filled input under the list; its number focuses it and the arrows reach it. The
title and description are one block (no gap inside it); the numbers sit in the row's icon slot so every label starts
on one column.

## Keys pressed as it appears (2026-10-19)

Found in the browser check of the chat additions: the approval appeared while a message was being typed, took focus,
and the Enter that was meant to queue the message chose "Yes". For half a second after it appears, Enter, Space,
Escape and the digits answer nothing (a keyboard click on a choice is ignored too), as a system dialog guards its
default button. Pointer clicks are not delayed.

## Review note, 2026-10-19 (round 50)

- **What changed:** the grey keycaps and the grey field are gone: the numbers and Esc are plain muted keys, as menus
  show shortcuts, and "tell it what to do instead" is the last numbered choice. The only grey left is the plate under
  the choice you point at or move to.
- **Why:** you asked whether the backplates were right; they were three slightly different greys on the Composer's
  white. The keys were keyboard keys (Kbd), but drawn as filled keycaps they read as badges.

## Round 51 coherence pass (2026-10-19)

Owner: "should the numbers still be small? what does the research say?" Claude Code draws the shortcut number at the
label's size at 60% ink, unboxed (`.shortcutNum{opacity:.6;padding-right:4px}`, index.css); Codex writes "1." in the
label's type. So the numbers are the label's size in the muted ink, no plate, still in the icon slot so labels align.
On the keycap question: Kbd's filled keycap was an opaque grey equal to a pressed row's plate, so on a hovered or
pressed row it all but vanished; Kbd now uses the translucent mark fill Badge and Count already use (kbd.css), which
holds on any plate. Badges and soft Counts in rows needed nothing (already translucent). The keycap remains a one-line
switch here if the owner prefers it.

## Review note, 2026-10-19 (round 51)

- **What changed:** the numbers are now the same size as the choices, in grey, with no box.
- **Why:** that is how Claude Code and Codex show them. If you would rather have keycaps, they now hold up on a
  hovered row: Area's keycap grey was fixed to be see-through, like badges, everywhere it is used.

## Round 52 (2026-10-19)

Esc in the hint is a filled keycap (Kbd's written rule: a key named in a sentence gets a backplate; the numbers label
rows, so they stay unboxed). Approved in round 51; this follows the owner's question on Kbd.

## Review note, 2026-10-19 (round 52)

- **What changed:** "Esc" in "Esc to cancel" is a keycap again; the numbers stay plain.
- **Why:** Kbd's rule: a key named on its own gets a backplate, a key labelling a row does not.

## Round 53 (2026-10-19)

The hint is the card's last row (owner: "the esc to cancel looks way too close to the bottom of the container"): a row
tall and centred, as the choices are, so the space under it is the shell's inset plus the row's own (its keycap ends
16 from the edge at the gallery's type, where it nearly met the inset before; the title's capitals start about 14 from
the top). Its keycap sits 8 from "to cancel" (Kbd's gap rule).

## Review note, 2026-10-19 (round 53)

- **What changed:** "Esc to cancel" now sits in a full row like the choices, with even room under it, and the key sits
  a little further from its words.
- **Why:** it sat almost on the bottom edge; as a row it matches the choices above it and the space around the title.

## Round 54 (2026-10-19)

The top (owner: "is the padding/margin at the top correct?"): it was not. Every line under the head sat in a row (the
choices, the hint since round 53) but the title started at the shell's inset, so the top had half a row less room than
the bottom. The head's first line now sits in a row too (inset.css, first-line alignment): half of what the row leaves
around the title's line goes above it. Measured at the gallery's type: the title's capitals start 18 from the edge; at
the foot the keycap ends 16 and the hint's baseline 20 from it, so top and foot balance.

## Review note, 2026-10-19 (round 54)

- **What changed:** a little more room above the title, so the top of the card matches the bottom.
- **Why:** the choices and the hint sit in rows; the title did not, so the top was tighter than the foot.

## Review note, 2026-10-19 (round 55, design-system audit)

- **What changed:** Its choices sit on Menu's list column at every density: 12 between the number and the label at Default (8 at the app's Compact, unchanged there), with Menu's 2 between rows. A pressed choice takes Menu's pressed fill, one step darker than before. Its corner is now Composer's exactly, so with pill buttons it becomes a pill like the Composer it replaces. `options` is now `items` (the old name still works).
- **Why:** The audit against the new docs found the rows used 8 where Menu uses its row gap, the pressed fill was the selected step, and the corner formula had drifted from Composer's.

## Review note, 2026-10-22 (round 67)

- **What changed:** stacked rows sit 1px apart (were 2px at the default size, and touching at Compact). Keyboard focus is the brighter indicator blue (#0160d9, was #004cb0), as everywhere since the state settings.
- **Why:** you asked for the gap between nav items to stay the same and not disappear at Compact. ChatGPT's and
  Notion's sidebars put their rows 1px apart, so `ui-row-gap` is now 1px at every type size and density, for every
  family that stacks rows. The focus colour is your pick on the state page (2026-10-21).

## Review note, 2026-10-22 (round 68, keys)

- **What changed:** the choice numbers (1, 2, 3) are small keycaps instead of muted numbers at the label's size; they still sit in the row's icon slot.
- **Why:** your note that every Kbd should have its backplate, for one look everywhere (docs/specs/kbd.md, "When a key has a backplate").

## Review note, 2026-10-28 (question card)

- **What changed:** Approval can ask a question as well as a permission, as Claude Code does in the same card: each
  choice can carry a line saying what it comes to; an answer already given is marked with Menu's selected row and a
  check; the head can hold where it is among several questions (a compact Pagination) and the last row can hold the
  way on (Skip, Continue); "Esc to …" says what Escape does. The choice under the pointer or focus is reported, so a
  page can preview it. Nothing changes for an approval that uses none of these.
- **Why:** Setup is now a chat panel whose questions sit in the composer's place, and Area had no question card.

## Review note, 2026-10-29 (the Composer's corner)

- **What changed:** its corner follows the Composer's new one, term for term: the surface corner one step up its
  ladder (20, was 16 at type 16 and 15 in the app's scale). A cohesion test keeps the two equal.
- **Why:** Approval takes the Composer's place until it is answered, so a different corner would jump when it appears.
  The Composer's corner moved on your review of its expansion ("pretty round", Cursor's 20).
- **Verdict:** approved (owner, 2026-10-29, the Composer expansion review page, round 2); Complete.
- **2026-10-29, later:** the Composer moved to Card's corner (18 in the app's scale), so Approval did too.
- **Verdict (Card's corner):** approved (owner, 2026-10-29, the Composer expansion review page, round 3); Complete.

- 2026-11-02 · trackers review.
  - **What changed:** one size, text-base, for the title, description, options, their descriptions and the hint (was
    text-lg with text-sm descriptions); padded 4 inside the edge, the agent card's list padding, so the title, numbers and
    hint sit on Plan's and Edit summary's 12 column (was the Composer's inset, 2 further in); trailing controls keep the
    card end. The corner stays the Composer's.
  - **Why:** the owner: "the trackers dont look right, the type ramp looks wrong, the alignment looks off … do the
    trackers need to be smaller?" An agent's work is UI and its answer prose (Cursor's cards 13 under a 14 reply), so
    every tracker reads at text-base, one size, under the reply's text-lg; the cards' words share one 12 column.


## 2026-11-03: a question's keys, lines and Skip

After the live check (docs/research/chat-kit-2026-11-02/live.md). An approval whose choices carry notes (a question) keys
each choice in a square keycap the extra-small control tall (22 at type 13), its choices a light Dividers line apart (gone
beside a row under the pointer, focused or chosen). With both `onInstead` and `onDismiss`, Skip (`dismissLabel`, as a
sentence-case soft small Button, Esc still works) ends the answer-of-one's-own row and the hint row under the choices goes.
A plain approval (one-line choices) is unchanged.
Then (owner: "fix the inset padding here"): a question's rows pad 8 (the row inset) above and below, so the 22 key sits
as far from the plate's top as from its side (it rode 4 from the top on the note row's 6); rows align to the top, the
label's first line centred on the key; the check and Skip stay centred.

## 2026-11-04: filled answers (owner pick)

Owner, "Filled, in a card", from Answer Treatments (https://claude.ai/artifact/B9tSn3TNB6AVNvQ718Azjm; docs/research/
visual-questions-2026-11-03/treatments.mjs): every answer, the field's row and a pictured tile take a soft field's
paint at rest (its fill and edge, so answers and fields in one card match: owner, "make sure the fill color and stroke of
the answers somewhat matches what the fill and stroke of the inputs"), 4 apart; Skip is an outline button 2 in from its
row's end, top and foot (concentric, 10 − 2 = 8); hover, focus, press and the chosen answer step the fill as a soft field's; the
hairlines between answers with notes are gone. The card itself is unchanged (the Composer's edge and field fill; a
visual question's unit gives it the feed's corner). It applies to every Approval: a permission prompt's answers are
filled too.

## 2026-11-04: the mat, the key gap and plain (owner: "is this padding around the answer containers correct? the inset corner between the inputs and the outer container dont look right … is the gap between the number and the text correct? … look at how cursor shows questions and also shows multiple questions at once")

- **Mat 6, row inset 6.** Filled answers sit 6 from the card's outer edge (the edge counted once: padding 6 − stroke) and
  hold their key 6 in, so the title, the keys and the hint share the 12 column (the chat's frame inset) and a 10 answer
  corner is concentric in a 16 card (16 − 6). Was padding 4 and Menu's row inset 8 (plates 5 from the edge, 10 inside 16).
  Source: Cursor's question tray (`Tray.stylex.js`, docs/research/chat-kit-2026-11-02/questions.md § 2): content 12 in,
  each option's plate hanging 6 out so its key lines up with the question. Skip ends 2 from its row (concentric 8).
- **Key to words 8** (`ui-cluster`, compact 6): Cursor 8 after a 20 key, Claude 10 after 28; was Menu's row gap 12.
- **`variant="plain"`**: no edge, fill, mat or corner, for several questions in one card of the host's (Cursor's IDE pane
  lists every question at once, numbered). The kit's "Several at once" (apps/desktop/src/question-kit.tsx `SetQuestion`):
  the card's own shell, its head (Questions, N of M answered, close) and foot (Skip all, Continue) on the 12 column, the
  questions 16 apart. Gallery tile: Variant / plain.

## 2026-11-04: plain answers (owner: "the answer backplates and the skip button and number backplate look off (corner radius) … wondering if the answers can just be plain text … how would you show recommended answers"; then "Yes, build it", and "id prefer the simple abstract, premade ui as answers")

- **Plain rows.** The filled plates go: an answer is Menu's row, painted only on hover, focus, press and when chosen. Its
  plate hangs 6 outside the question's text edge (the hanging rule of every row plate), concentric in the 16 card. The
  question of aligning plates with the title (mat 12 in a 22 card) goes with the resting plates.
- **Numbers** are plain muted digits on the text edge (Approval.tsx renders the digit, not a Kbd); Esc in the hint stays
  a keycap. **Skip** is a ghost Button.
- **Recommended** is a muted word after the label, the same size, listed first (the kit's `noted`, as "Default"); never a
  Badge.
- **In the kit** (apps/desktop/src/question-kit.tsx): words are lists; a frame only where the answer changes something
  visible (Where it's used has none); pictured answers are premade simple UI (choice-visuals.tsx `MiniPicture`: the tiny
  window, a dashboard, settings, a phone, drawn from tokens on one artboard that a viewBox scales whole), never a
  screenshot; the frame over the question keeps the real screen. Test: `agent-chat.test.mjs` (plain digits).

## 2026-11-04: aligned answers (owner: "build the aligned version, make sure the fill and stroke of the answer containers are also correct, and fix the alignment, padding, margins, inset corner pairings, etc. if you need to update the outer container corner radius, then do so")

Replaces the plain rows (PR #203). Measured in the app (type 13, light and dark): card 22, edge 1; title 12 in, its cap
16.3 down; plates 12 from the start, end and foot, corner 10, 4 apart, rows 34 (50 with a note); number square 22, 6 in,
corner 4, the label centred on it; Skip 4 from its row's end, top and foot, corner 6; the close's plate ends 12 in; head to
the first plate 7 (`ui-cluster`). A pictured answer is a plate too: the picture 4 in (corner 6), the number 6 from the
plate's start and foot. The question unit's frame and card share 22; Several at once takes the same 12 mat.

## Review note, 2026-11-06 (balance pass)

- **What changed:** the description stands one step (4) off the title: 12.8 baseline to cap, beside the description's
  own 8.8. It was joined (8.8), so the title read as the paragraph's first line.
- **Why:** the owner, on the confirm dialog: "the space between the title and the copy still doesnt look right". One
  rule for every surface title (Card, Dialog, Confirm dialog, Drawer, Popover, Alert, Toast, Approval, Empty state sm).
  DESIGN_SYSTEM.md, "Text pairs"; `docs/research/title-balance-2026-11-06`.
- The owner approved the 4 step ("4 is right", 2026-11-06).

## Review note, 2026-11-11 (focus and targets, plan A6, A11.2)

- **What changed:** One indicator per row (A6.2, S12): focus is the inset ring alone; the hover plate no longer shows with it. Forced colours: a selected option or tile keeps a Highlight edge (A6.4, S18).
- **Why:** the system evaluation's focus, forced colours and hit target items (docs/research/system-evaluation-2026-11-11, section 5), owner-approved 2026-11-11; the rules are in DESIGN_SYSTEM.md ("The focus ring", "Targets") and CONTRAST.md (Focus).

### 2026-11-11 · Ink, dark and colour (system plan, Phase 1)

- **What changed:** The field's placeholder reads `input-placeholder` (plan A3.3, finding T19), the subtle ink since plan A3.2.
- **Why:** docs/research/system-evaluation-2026-11-11 (README §5); the owner took every recommendation on 2026-11-11.
- **Verdict:** awaiting the owner.

### 2026-11-13 · One chat card (system plan, Phase 2, B1.1, B1.3)

- The card takes the Composer's corner, now the chat card's (16 at the default, was 19). An answer's plate keeps the
  12 mat and takes the frame recipe's nested floor, a row's 8 (16 − 12 gave the floor's 4).

### 2026-11-14 · Shared parts, leftovers (system plan, Phase 2, wave 3)

- The way on (Back, Skip, Continue) takes the overlay footer pair's minimum width, `round(up, 2.25 × H, 1px)`: 59 on its 26 sm Button at the default, so a short word is never narrower than a long one beside it.
- Why: docs/research/system-evaluation-2026-11-11 (plan B6.1, B6.5, B8.2, B2.2; README §5, phase2/leftovers.md); the owner took every recommendation on 2026-11-11. Fix the rule, not the instance.
- Verdict: awaiting the owner.

## State paint (plan B7.2), 2026-11-14

- The chosen option and tile press to the pressed plate (the tile rule moved after the selected one).

### 2026-12-22 · Words sit on their icon's centre (SF-17)

- System review: words beside an icon, a mark or a Button took an untrimmed line, so they sat 0.26 to 0.62 high of it. They take the line slot (`inset.css`, "One centring model"); heights are unchanged. Measured by `scripts/rendered/rules/cap-centring.mjs`.

### 2026-12-22 · The Blocks edge, at Stroke width (SF-35, D-27, D-71)

- The frame is the chat cards' edge and follows Stroke width as Card's does; the mat takes up the difference, so its words stay 12 in.

### 2026-12-22 · Forced colours, one pass (SF-24)

- What stands on the system selection is HighlightText; colour that is the content keeps its paint with a CanvasText edge; a frame or line drawn as a fill comes back at one width; disabled is GrayText at full strength; invalid is a dashed CanvasText edge. The rules: docs/CONTRAST.md, "State and forced colors".

### 2026-12-23 · The stronger dark edge comes back (owner)

- Owner, 2026-12-23: "restore the stronger dark edge". In dark the frame is the card edge again (`composer-edge`), 1.64:1 on the page and 2.61:1 on a gallery well, where the Blocks edge read 1.26:1 on both; light keeps the Blocks edge, 1.27:1. Composer and Approval still draw one edge. This supersedes the dark half of D-27; Plan, Queue, Edit summary and Code block keep the Blocks edge in both themes.

### 2026-12-23 · The edge is one token

- `composer-edge` holds both halves (the Blocks edge in light, the card edge in dark), so a host's own question card that reads it
  matches; it held the card edge in both modes, and the app's question set stood on a lighter edge in light. Nothing moves in Area's own.

### 2026-12-28 · The edge stays at Edge contrast 0 (PR-17)

- The frame of Composer and Approval vanished at Edge contrast 0 (1:1 in both themes). It now keeps half of its default there, by the
  rule Fields and Options have (D-70, `controlStrength`): 1.12:1 in light and 1.16:1 in dark on the page, rising to the same 1.27 and
  1.64:1 at 4. From 4 up nothing moves. `composer-edge` reads `edge-blocks-control` in light, so Code block, Plan, Queue and Table,
  which read `edge-blocks`, still lose theirs at 0.

### 2026-12-28 · A pictured answer's label takes two lines (P3-08, SS-15)

- Owner took the recommendation, over the one-line rule of 2026-11-04. In a 360 grid a label that needs 134 had 67, and its end was cut. It wraps to a second line, then ends in an ellipsis; the number stays on the first line. Held by `tests/behaviour/suites/chat-design.test.mjs`.
