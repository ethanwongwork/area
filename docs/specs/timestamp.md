# Timestamp spec

**Captures:** none live. Evidence: `docs/research/inspector-chat-2026-10-18/composer-additions.md`, section E.
**Peers:** Turn notice (the other centred / quiet transcript line), Message

## Job and boundaries

When a turn was sent, as one centred muted line between turns, shown only after a pause. The component draws the
line; the caller decides where. `TIMESTAMP_GAP` is one pause, an hour (`ComposerParts.tsx`; Codex `o=36e5`): a timestamp
goes before a person's message that comes over an hour after the conversation's last turn, either side's, or before the
first message if it is over an hour old (`apps/desktop/src/chat/chat.tsx`; a reply ends at its prompt's time plus its
duration). Replies never get one, since a reply follows the message it answers (owner, 2026-10-19; Codex's 10-minute
reply pause was dropped). No product
puts a time, model or read mark on every message (Cursor and Codex: none; Claude Code: off by default), so Area has no
per-message metadata. `formatTimestamp` words it as Codex does: Today / Yesterday (the locale's words), the weekday for the
five days before (never today's own name, and never a day ahead), "Tue,
Oct 14" within a year, else "Oct 14, 2025", then the time.

## Decisions

| Slot | Area | Basis |
|---|---|---|
| type | text-sm (12/16), `fg-subtle`, centred | Codex 14/20 text-tertiary under a 13 chat |
| space | none of its own; the conversation's gap | Area: components own no outer margin (Codex py-4 on its row) |

## Review note, 2026-10-19

- **What changed:** new: a quiet centred time between turns after a long pause.
- **Why:** Astryx's set has message times; none of the agent apps puts one on every message, and Codex shows exactly
  this, so this is what Area does.

## 2026-11-04: read on its glyphs (Q-T2)

Owner, "Apply both" on Kit Type Decisions (artifact KeEDPx5sUTQXE6iKtu6sw1; docs/research/kit-type-2026-11-04). Its line gives back its half-leading above and below, so a time 8 over its message is 8 from its baseline (it measured 12). Test: `packages/react/tests/type-rhythm.test.mjs`.

## Review note, 2026-11-11 (type rules, plan A9)

- **What changed:** takes tabular figures (plan A9.8).
- **Why:** the system evaluation's type rules (docs/research/system-evaluation-2026-11-11, section 5, A9), owner-approved
  2026-11-11; the rules are in DESIGN_SYSTEM.md ("Ink and weight", "Size and shape", "Text pairs") and the type skill.

### 2026-11-11 · Ink, dark and colour (system plan, Phase 1)

- **What changed:** Reads the subtle ink (`fg-subtle`, plan A3.2): meta a step under a description.
- **Why:** docs/research/system-evaluation-2026-11-11 (README §5); the owner took every recommendation on 2026-11-11.
- **Verdict:** awaiting the owner.

### 2026-12-23 · Words and numbers in the reader's language (SF-51)

- Today and Yesterday come from Intl. Seven days ago shows its date, not today's weekday, and so does a day ahead.
