# Badge spec

**Captures:** `docs/research/captures/badge/`
**Peers:** Indicator (dot, count numerals, tone paint), Chip (pill shape, interactive
choice), Button (label weight, icon slot), Kbd and Code (small inline chrome), Table and
Nav (host compositions)

## Owner decisions

Dated, oldest first. Moved from [prior decisions](PRIOR_DECISIONS.md) on 2026-09-25. A
later record supersedes an earlier one where they conflict. Dimensions recorded before
this spec were not captured with the script; the Measurements section re-verifies them.

- 2026-09-24 (control refinement, sizes superseded below): the screenshot regressions
  were traced to implementation, not screen scaling. Default was set to 20px with 12px
  icons and equal 4px outer icon insets; small/large 16/24px. Closed native popovers
  stay hidden, overlay content must not shrink inside a badge row, and tabs reserve
  space for anchored badges.
- 2026-09-24 (Untitled UI follow-up): follow Untitled UI's badge structure, superseding
  the 16/20/24px scale. Its source uses 20/24/28px text badges (sm/md/lg), 12px icons,
  16px images and content-dependent horizontal gutters. Area follows that scale: pill
  text gutters 8/10/12px; icon-side 6/8/10px; icon gaps 2/4/4px; dot/media gaps 4/6/6px.
  Border width is subtracted once in `inset.css`. This is an explicit badge exception to
  the usual equal optical inset formula, with no per-glyph adjustment. Medium is 24px;
  choose small for the 20px badge. Added `variant="color"` (tinted fill and border),
  `variant="modern"` (neutral surface, subtle shadow, colored addon), avatar/flag slots
  and a native dismiss button with a required `dismissLabel`. Links cannot contain
  dismiss buttons. Media is decorative; its meaning belongs in the visible label.
  Untitled's color recipe (utility-50 fill, -200 ring, -700 text, -500 addon) maps to
  Area's semantic counterparts so contrast and theme behavior are retained. No palette
  colors or contrast thresholds changed.
- 2026-09-24 (Badge / Indicator / BadgeGroup separation): badges are **pill-only**;
  ghost, plain, custom and `shape="rounded"` are removed. Indicator and IndicatorAnchor
  own compact counts, presence and attachments. BadgeGroup is a separate layout family:
  omit `visibleCount` to wrap all, set a number to cap, or `auto` to fit; inline wraps,
  overlay keeps one line, both use the same native overflow popover.
- 2026-09-24: badge icons use native Fluent 16px artwork in 16px boxes (the 16-to-12
  downscale read too small). Dot badges follow Untitled's small Dot: an 8px slot
  containing a 6px painted circle, with 4/6/6px slot-to-text gaps.
- 2026-09-24 (icon inset follow-up): leading/trailing 16px slots use equal outer insets
  of 2/4/6px at sm/md/lg; text and dot gutters stay unchanged. Dismiss uses a 12px cut
  inside its 16px action box. The single Link example is a neutral-soft native anchor
  with a link icon. Navigation does not assign a tone.
- 2026-09-25: the dismiss glyph is Area-drawn (`packages/react/src/components/glyphs.ts`),
  per the icon pass.
- 2026-09-25: the owner likes where Badge is; this pass audits it against evidence and
  proposes changes rather than rebuilding.
- 2026-09-25: accepted the recommendations: size scale 16 / 20 / 24 with md 20 as the
  default (supersedes the 20 / 24 / 28 Untitled scale), neutral badges in secondary ink,
  a 2px dismiss gap, uppercase removed, truncation kept as a behaviour. Each design pass
  is shown before/after, at 1× and at scale, in a container above the variant tiles.
- 2026-09-27: md labels read too large on cards (14/500 text equalled the card description
  and outweighed it). Owner chose md text **12/16** at 20px, keeping weight 500; lg keeps
  14/20. Supersedes the 14/20 md row in Decisions. Measured after: every md badge in the
  gallery is 20px with 12/16 500 text; the label still shares the sentence baseline (0.00px),
  but a 12px cap centred in 20px hangs 0.7px below a 14/20 line, so a sentence line is 20.7
  and table rows with badges grow by the same 0.7px. Open: whether to absorb it.

## Job and boundaries

Badge labels content with a short status or metadata word ("Paid", "Beta", "Draft"),
optionally with a dot, icon, avatar or flag, and optionally links to details or offers a
dismiss action. It stands alone in content: a table cell, a list row, a heading, a nav
item's trailing slot.

Not Badge: a count or dot attached to another element (Indicator), a selectable or
removable filter choice that is the control itself (Chip), a keyboard key (Kbd), inline
code (Code). BadgeGroup lays badges out; it adds no badge paint.

## Variants

| Axis | Value | Justification | Where it appears (source / product) |
|---|---|---|---|
| treatment | soft | Tinted fill, no border: the product default for tags and status | ChatGPT billing "Paid"; Notion select, status and board tags; Untitled pill-color |
| treatment | outline | Border only, for quiet metadata beside dense text | Figma "AI" label; ChatGPT sidebar "NEW" |
| treatment | solid | Strong fill for a state that must read at a glance | Figma plan and role badges ("Free", "Guest") on its dark menu |
| treatment | color | Tinted fill plus tinted border | Untitled badge-color (Area keeps it pill-shaped) |
| treatment | modern | Neutral surface, subtle shadow, colored addon | Untitled badge-modern |
| treatment | plain | No plate or edge, text sides 0, weight 500 (as every Badge since 2026-11-11); the mark at 3:1 (light: the palette step of most chroma that clears it; dark: the vivid ink), the words at 4.5 (light: the vivid ink; dark: the text ink) | Claude Code's sidebar status marks (a coloured merge glyph beside a muted name, owner 2026-11-01); Area Count plain (Notion's board counts) |
| tone | neutral, info, success, warning, caution, danger, discovery, inverse | Semantic paint | Notion's tag palette (purple, blue, yellow, green, brown, red); Untitled's twelve colors |
| size | sm 16, md 20 (default), lg 24 | Owner (2026-09-25) | Kbd 16/20; Indicator count 16; Notion 20; ChatGPT 16 and 22; Figma 16 and 18; Untitled 22/24/28 |
| composition | dot, dot only | Status with a colored dot; a dot with no label | Notion status property (every status tag); Untitled with-dot; gallery "Dot only" |
| composition | leading/trailing icon, icon-only | Glyph plus label | Untitled with-icon; none of the target products showed one |
| composition | avatar, flag | Person or locale; at sm an avatar shows its picture or plate, never a letter (2026-12-28) | Untitled with-avatar/flag; none of the target products showed one |
| composition | dismiss | Removable label | Untitled with-close; none of the target products showed one on a badge |
| composition | link | Badge that navigates | Figma "AI" label is inside a link |
| behaviour | truncate | Long labels | Notion status truncates with an ellipsis |

Excluded variants and why: uppercase (removed 2026-09-25; see Decisions). Rounded
(4–6px) shape: Notion select tags, ChatGPT "Paid" and
Figma labels use 4–5px corners, but the owner fixed badges as pill-only on 2026-09-24;
Notion's status tags (the dot composition) are pills. Recorded as evidence, not adopted.

## Sources

| Id | Type | What | Link / commit / path | License | Captures |
|---|---|---|---|---|---|
| uui | design system (rendered + source) | Pill color sm/md/lg, color, modern, dot, icon leading/trailing/only, close, avatar | Rendered: untitledui.com/react/components/badges (2026-09-25). Source: [untitleduico/react](https://github.com/untitleduico/react) @ `8b7409c078f81ab89dfc5943ec185ec369932804`, `components/base/badges/badges.tsx` | MIT | `uui--*` (11) |
| chatgpt | target product | Billing transaction status "Paid"; sidebar "NEW" pill (from the Indicator pass) | chatgpt.com/settings/billing, logged in (Edge), 2026-09-25 | evidence only | `chatgpt--status-paid--rest--light`, `../indicator/chatgpt--badge-new--rest--light` |
| notion | target product | Board group tags (4 tones), select tags in a table (2 tones), status tags with dot (2 tones) | app.notion.com, owner's "tasks" board and "returns" table, logged in (Edge), 2026-09-25 | evidence only | `notion--*` (8) |
| figma | target product | "AI" label beside the file-browser prompt; "Free" plan badge in the team menu | figma.com/files, logged in (Edge), 2026-09-25 | evidence only | `figma--label-ai--rest--light`, `figma--plan-free-menu--rest--dark` |
| area | this system | Current build, 19 specimens | localhost gallery, `components` branch at `c672f38` | — | `area--*` (19) |

Target products searched without an equivalent:
- **ChatGPT:** home, model picker, Plugins (all sections), Skills, Explore menu, account
  menu, Settings (General, Personalization, Account, Usage, Security, Storage, Pets,
  Notifications, Voice). Only Billing had a badge. The Codex route served the marketing
  page; the Chat/Work switch was not used because it may be a stored preference.
- **Figma:** file browser (recents, More menu, team menu). The editor was not opened.
- Nobody's badge showed a dismiss button, avatar, flag or icon in the states available.

Capture conditions: light theme only (switching product themes needs the owner). Notion
ran at 90% browser zoom (device pixel ratio 1.8); the other products at 100%. Computed
CSS lengths do not depend on zoom. The `zoom` field in product captures is unreliable in
the extension (outer/inner width of a docked window); dpr is the reliable indicator.

Second pass, 2026-09-26 (same "tasks" board and "returns" table, light): `notion--status-dot`
here, and `../chip/notion--board-tag` and `../chip/notion--select-tag`, re-measure the three
Notion forms with identical values: all 20px tall; board tag radius 4, padding 0 6, 14px 500;
select tag radius 4, padding 0 6, 14px 400; status tag radius 10 (pill), padding 0 9 0 7,
14px 400, an 8px dot with 5px to the label; tints 0.14–0.28 alpha. Nothing in Decisions changes.

## Anatomy

```
uui (badges.tsx L80–L109, L125–L136, L157–L170, L198–L243, L340–L351)
shell      span  owns: height via py-0.5/py-1 + line height, padding, gap, radius, fill,
                 1px inset ring (box-shadow, no border), text
  indicator svg 8×8 (Dot size sm)   owns: dot box
  icon     svg 12×12, stroke 3 in a 24 viewBox (1.5px)
  action   button 16×16, p-0.5, 12px x glyph
  media    img 16×16 round
```

```
chatgpt "Paid"
shell      span.inline-flex  owns: 22 = 4 + 14 line + 4, 8px sides, 4px radius, fill, text
```

```
notion select / board tag
shell      div inline-flex 20px, 6px sides, 4px radius, alpha fill, text colour
  text     div flex, line-height 20px, ellipsis   owns: truncation
    span   text
notion status
shell      div 20px, 7px start / 9px end, pill (10px radius)
  text     div flex, ellipsis
    div    flex wrapper 13px wide
      indicator div 8×8 round, margin-end 5px   owns: dot paint (a stronger tone rung)
    span   text
```

```
figma "AI" label
shell      div content-box, 1px border #e6e6e6, 4px padding, 16px line → 18px, 5px radius,
           no fill, ink 50% black
figma "Free" (dark menu)
shell      strong content-box, 4px padding, 16px line, 5px radius, fill #444
  text     span ellipsis
```

Area (`packages/styles/src/components/badge.css`, `inset.css` L65–L78):

```
shell      span/a.area-badge   owns: height (block-size), 1px border (transparent unless
                               outline/color/modern), pill radius, fill, gutters
  indicator span.area-badge__dot       8×8 slot; ::before paints the 6px disc
  media     span.area-badge__avatar|flag  16×16 round
  icon      span.area-badge__leading-icon  16×16 viewport
  text      span.area-badge__label     cap-height text box (inset.css trims to the cap)
  icon-end  span.area-badge__trailing-icon 16×16
  action    button.area-badge__dismiss 16×16 visible box, 12px glyph; ::after 24×24 hit target (44 coarse)
```

Inset equations (outer inset = border + shell padding + slot inset), pass-1 md (24px,
now lg). Pass-2 values are in Decisions and checked by `scripts/validate-badge.mjs`:

| Slot | Area | Captured edge from shell | Untitled md |
|---|---|---|---|
| text, both sides | 1 + 9 + 0 = 10 | 10 | 0 + 10 = 10 (ring is a box-shadow) |
| dot start | 1 + 7 + 0 = 8; text 8 + 8 + 6 = 22 | dot 8, text 22 | dot 8, text 22 |
| leading icon start | 1 + 3 = 4; text 4 + 16 + 4 = 24 | icon 4, text 24 | icon 8, text 8 + 12 + 4 = 24 |
| dismiss end | 1 + 3 = 4; text 4 + 16 + 4 = 24 | action 4, text 24 | action 4, text 4 + 16 + **2** = 22 |
| avatar start | 1 + 3 = 4; text 4 + 16 + 6 = 26 | media 4, text 26 | media 4, text 26 |

The text box is the cap-height box, so vertical centring is exact: md cap top 7.03 and
baseline 7.03 from the bottom in 24px. Untitled's line box puts the cap 0.81px low
(cap top 7.31, baseline 6.5).

## Measurements

**Current (2026-11-13, one mark).** Badge is on the one mark recipe (inset.css, "One mark"; DESIGN_SYSTEM.md, "One mark"). Heights are the mark ladder, the small text line plus 0 / 4 / 8: 14 / 18 / 22 at type 12 and 13, 16 / 20 / 24 at 14, 18 / 22 / 26 at 15, 20 / 24 / 28 at 16, the same at Compact, Default and Comfortable (Compact's md was 14 and its lg 18 until 2026-11-13). The text side is (H − 6) / 2 from the outer edge, edge counted once: 4 / 6 / 8 at type 13. The cap is centred in the plate, (H − 1cap) / 2 above and below (2026-12-28; it stood on a whole-pixel baseline). The tables below are the source evidence they were set from. Text text-xs on sm and md (11 at type 13), the UI text on lg (13), 500 on every variant (Plain too, since 2026-11-13). Corner: the pill role, a pill while the Pills set lists Badge, else the Corner setting's corner for H (square at Corner 0). Internal gaps: label 2 at sm and 4 above, icon to label 2, dot, avatar and flag 4, dismiss 2. The Content tiles (avatar, flag, dismissible) are on the default variant.

Pass-1 audit (Area columns are the pass-1 build, now in `before/`). Generated with
`node scripts/capture-compare.mjs` from `docs/research/captures/badge/`. Pasted as generated.

### Shell and text by size, all sources

| slot · property | area · size-sm · rest · light | area · size-md · rest · light | area · size-lg · rest · light | uui · pill-sm · rest · light | uui · pill-md · rest · light | uui · pill-lg · rest · light | chatgpt · status-paid · rest · light | notion · tag-purple · rest · light | notion · select-brown · rest · light | figma · label-ai · rest · light | figma · plan-free-menu · rest · dark | chatgpt · badge-new · rest · light |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **shell** size | 34.46 × 20 | 40.83 × 24 | 40.17 × 28 | 47.09 × 22 | 56.27 × 24 | 60.27 × 28 | 43.8 × 22 | 44.17 × 20 | 39.69 × 20 | 20.34 × 18 | 31.43 × 16 | 31.56 × 16 |
| **shell** padding | 0 7 0 7 | 0 9 0 9 | 0 11 0 11 | 2 8 2 8 | 2 10 2 10 | 4 12 4 12 | 4 8 4 8 | 0 6 0 6 | 0 6 0 6 | 0 4 0 4 | 0 4 0 4 | 1 5 1 5 |
| **shell** border | 1 solid rgba(0, 0, 0, 0) | 1 solid rgba(0, 0, 0, 0) | 1 solid rgba(0, 0, 0, 0) | 0 | 0 | 0 | 0 | 0 | 0 | 1 solid rgb(230, 230, 230) | 0 | 1 solid rgba(0, 0, 0, 0.15) |
| **shell** radius | 9999px | 9999px | 9999px | 9999px | 9999px | 9999px | 4px | 4px | 4px | 5px | 5px | 1.67772e+07px |
| **shell** display / direction | flex | flex | flex | flex | flex | flex | inline-flex | inline-flex | flex | flex | inline-flex | block |
| **shell** align / justify | center · center | center · center | center · center | center | center | center | center | center | center | center · center | center |  |
| **shell** gap (row / column) | 2px / 2px | 4px / 4px | 4px / 4px |  |  |  |  |  |  | 4px / 4px |  |  |
| **shell** position / inset |  |  |  |  |  |  |  |  |  |  | relative auto auto auto auto |  |
| **shell** font | 12px/16px 500 Geist | 14px/20px 500 Geist | 14px/20px 500 Geist | 12px/18px 500 Inter | 14px/20px 500 Inter | 14px/20px 500 Inter | 14px/14px 400 -apple-system-body | 14px/16.8px 500 ui-sans-serif | 14px/16.8px 400 ui-sans-serif | 11px/16px 400 Inter | 11px/16px 450 Inter | 8px/12px 600 -apple-system-body |
| **shell** color | rgb(40, 40, 40) | rgb(40, 40, 40) | rgb(40, 40, 40) | lab(27.036 0 0) | lab(27.036 0 0) | lab(27.036 0 0) | rgb(93, 93, 93) | rgb(85, 59, 105) | rgb(88, 68, 55) | rgba(0, 0, 0, 0.5) | rgb(255, 255, 255) | rgb(143, 143, 143) |
| **shell** background | rgb(247, 247, 247) | rgb(247, 247, 247) | rgb(247, 247, 247) | lab(98.26 0 0) | lab(98.26 0 0) | lab(98.26 0 0) | rgb(243, 243, 243) | rgba(92, 0, 163, 0.14) | rgba(127, 51, 0, 0.157) |  | rgb(68, 68, 68) |  |
| **shell** shadow |  |  |  | lab(90.952 0 -0.0000119209) 0px 0px 0px 1px inset | lab(90.952 0 -0.0000119209) 0px 0px 0px 1px inset | lab(90.952 0 -0.0000119209) 0px 0px 0px 1px inset |  |  |  |  |  |  |
| **shell** text cap top / baseline from shell |  |  |  | cap +6.77 · baseline −6.5 · start +8 · end −8 | cap +7.31 · baseline −6.5 · start +10 · end −10 | cap +9.31 · baseline −8.5 · start +12 · end −12 | cap +6.64 · baseline −5.5 · start +8 · end −8 |  |  | cap +5.5 · baseline −4.5 · start +5 · end −5 |  | cap +5.86 · baseline −4.5 · start +6 · end −6 |
| **shell** text cap / x height |  |  |  | 8.73 / 6.55 | 10.19 / 7.64 | 10.19 / 7.64 | 9.86 / 7.37 |  |  | 8 / 6 |  | 5.64 / 4.27 |
| **text** size | 18.46 × 14.52 | 20.83 × 16.94 | 16.17 × 16.94 | — | — | — | — | 32.17 × 20 | — | — | 23.43 × 16 | 31.56 × 16 |
| **text** edge from parent (t r b l) | 2.73 8 2.74 8 | 3.53 10 3.53 10 | 5.53 12 5.53 12 | — | — | — | — | 0 6 0 6 | — | — | 0 4 0 4 |  |
| **text** edge from shell (t r b l) | 2.73 8 2.75 8 | 3.53 10 3.53 10 | 5.53 12 5.53 12 | — | — | — | — | 0 6 0 6 | — | — | 0 4 0 4 |  |
| **text** padding | 3 0 3 0 | 3.5 0 3.5 0 | 3.5 0 3.5 0 | — | — | — | — | 0 | — | — | 0 | 1 5 1 5 |
| **text** border | 0 | 0 | 0 | — | — | — | — | 0 | — | — | 0 | 1 solid rgba(0, 0, 0, 0.15) |
| **text** radius | 0px | 0px | 0px | — | — | — | — | 0px | — | — | 0px | 1.67772e+07px |
| **text** display / direction | block | block | block | — | — | — | — | flex | — | — | block | block |
| **text** align / justify |  |  |  | — | — | — | — | center | — | — |  |  |
| **text** font | 12px/16px 500 Geist | 14px/20px 500 Geist | 14px/20px 500 Geist | — | — | — | — | 14px/20px 500 ui-sans-serif | — | — | 11px/16px 450 Inter | 8px/12px 600 -apple-system-body |
| **text** color | rgb(40, 40, 40) | rgb(40, 40, 40) | rgb(40, 40, 40) | — | — | — | — | rgb(85, 59, 105) | — | — | rgb(255, 255, 255) | rgb(143, 143, 143) |
| **text** text cap top / baseline from shell | cap +5.74 · baseline −5.74 · start +8 · end −8 | cap +7.03 · baseline −7.03 · start +10 · end −10 | cap +9.03 · baseline −9.03 · start +12 · end −12 | — | — | — | — |  | — | — | cap +4.5 · baseline −3.5 · start +4 · end −4 | cap +5.86 · baseline −4.5 · start +6 · end −6 |
| **text** text cap / x height | 8.52 / 6.38 | 9.94 / 7.45 | 9.94 / 7.45 | — | — | — | — |  | — | — | 8 / 6 | 5.64 / 4.27 |

Sources:
- area · size-sm · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.740Z, dpr 2, zoom 1.48) — area--size-sm--rest--light.json
- area · size-md · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.759Z, dpr 2, zoom 1.48) — area--size-md--rest--light.json
- area · size-lg · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.764Z, dpr 2, zoom 1.48) — area--size-lg--rest--light.json
- uui · pill-sm · rest · light: https://www.untitledui.com/react/components/badges (captured 2026-09-25T20:31:43.074Z, dpr 2, zoom 1.48) — uui--pill-sm--rest--light.json
- uui · pill-md · rest · light: https://www.untitledui.com/react/components/badges (captured 2026-09-25T20:31:43.076Z, dpr 2, zoom 1.48) — uui--pill-md--rest--light.json
- uui · pill-lg · rest · light: https://www.untitledui.com/react/components/badges (captured 2026-09-25T20:31:43.077Z, dpr 2, zoom 1.48) — uui--pill-lg--rest--light.json
- chatgpt · status-paid · rest · light: https://chatgpt.com (captured 2026-09-25T20:37:08.775Z, dpr 2, zoom 0.26) — chatgpt--status-paid--rest--light.json
- notion · tag-purple · rest · light: https://app.notion.com (captured 2026-09-25T20:40:41.487Z, dpr 1.7999999523162842, zoom 0.51) — notion--tag-purple--rest--light.json
- notion · select-brown · rest · light: https://app.notion.com (captured 2026-09-25T20:42:34.072Z, dpr 1.7999999523162842, zoom 0.51) — notion--select-brown--rest--light.json
- figma · label-ai · rest · light: https://www.figma.com (captured 2026-09-25T20:45:18.404Z, dpr 2, zoom 0.57) — figma--label-ai--rest--light.json
- figma · plan-free-menu · rest · dark: https://www.figma.com (captured 2026-09-25T20:46:14.352Z, dpr 2, zoom 0.31) — figma--plan-free-menu--rest--dark.json
- chatgpt · badge-new · rest · light: https://chatgpt.com (captured 2026-09-25T05:38:29.081Z, dpr 2, zoom 1.01) — ../indicator/chatgpt--badge-new--rest--light.json

### Dot

| slot · property | area · dot-success · rest · light | uui · dot-md · rest · light | notion · status-dot-yellow · rest · light |
|---|---|---|---|
| **shell** size | 85.73 × 24 | 68.27 × 24 | 114.01 × 20 |
| **shell** padding | 0 9 0 7 | 2 10 2 8 | 0 9 0 7 |
| **shell** border | 1 solid rgba(0, 0, 0, 0) | 0 | 0 |
| **shell** radius | 9999px | 9999px | 10px |
| **shell** display / direction | flex | flex | flex |
| **shell** align / justify | center · center | center | center |
| **shell** gap (row / column) | 6px / 6px | 6px / 6px |  |
| **shell** font | 14px/20px 500 Geist | 14px/20px 500 Inter | 14px/16.8px 400 ui-sans-serif |
| **shell** color | rgb(0, 119, 52) | lab(27.036 0 0) | rgb(101, 81, 33) |
| **shell** background | rgb(237, 245, 237) | lab(98.26 0 0) | rgba(209, 156, 0, 0.282) |
| **shell** shadow |  | lab(90.952 0 -0.0000119209) 0px 0px 0px 1px inset |  |
| **shell** text cap top / baseline from shell |  | cap +7.31 · baseline −6.5 · start +22 · end −10 |  |
| **shell** text cap / x height |  | 10.19 / 7.64 |  |
| **text** size | 53.73 × 16.94 | — | — |
| **text** edge from parent (t r b l) | 3.53 10 3.53 22 | — | — |
| **text** edge from shell (t r b l) | 3.53 10 3.53 22 | — | — |
| **text** padding | 3.5 0 3.5 0 | — | — |
| **text** border | 0 | — | — |
| **text** radius | 0px | — | — |
| **text** display / direction | block | — | — |
| **text** font | 14px/20px 500 Geist | — | — |
| **text** color | rgb(0, 119, 52) | — | — |
| **text** text cap top / baseline from shell | cap +7.03 · baseline −7.03 · start +22 · end −10 | — | — |
| **text** text cap / x height | 9.94 / 7.45 | — | — |
| **indicator** size | 8 × 8 | 8 × 8 | 7.99 × 7.99 |
| **indicator** edge from parent (t r b l) | 8 69.73 8 8 | 8 52.27 8 8 | 0 5 0 0 |
| **indicator** edge from shell (t r b l) | 8 69.73 8 8 | 8 52.27 8 8 | 6 99.02 6.01 7 |
| **indicator** padding | 0 | 0 | 0 |
| **indicator** border | 0 | 0 | 0 |
| **indicator** radius | 0px | 0px | 99px |
| **indicator** display / direction | grid | block | flex |
| **indicator** align / justify | center |  |  |
| **indicator** color |  | lab(48.496 0 0) |  |
| **indicator** background |  |  | rgb(216, 163, 47) |
| **indicator** svg viewBox · rendered |  | 0 0 8 8 · 8 × 8 |  |
| **indicator** svg ink from shell (t r b l) |  | 9.5 53.77 9.5 9.5 |  |
| **indicator** fill |  | none |  |
| **indicator** pseudo | ::before 6px × 6px rgb(0, 133, 60) r=9999px |  |  |

Sources:
- area · dot-success · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.788Z, dpr 2, zoom 1.48) — area--dot-success--rest--light.json
- uui · dot-md · rest · light: https://www.untitledui.com/react/components/badges (captured 2026-09-25T20:31:43.080Z, dpr 2, zoom 1.48) — uui--dot-md--rest--light.json
- notion · status-dot-yellow · rest · light: https://app.notion.com (captured 2026-09-25T20:42:34.076Z, dpr 1.7999999523162842, zoom 0.51) — notion--status-dot-yellow--rest--light.json

### Icons

| slot · property | area · leading-icon · rest · light | uui · icon-leading-md · rest · light | area · trailing-icon · rest · light | uui · icon-trailing-md · rest · light | area · icon-only · rest · light | uui · icon-only-sm · rest · light |
|---|---|---|---|---|---|---|
| **shell** size | 76.13 × 24 | 70.27 × 24 | 76.13 × 24 | 70.27 × 24 | 24 × 24 | 22 × 22 |
| **shell** padding | 0 9 0 3 | 2 10 2 8 | 0 3 0 9 | 2 8 2 10 | 0 | 5 |
| **shell** border | 1 solid rgba(0, 0, 0, 0) | 0 | 1 solid rgba(0, 0, 0, 0) | 0 | 1 solid rgba(0, 0, 0, 0) | 0 |
| **shell** radius | 9999px | 9999px | 9999px | 9999px | 9999px | 9999px |
| **shell** display / direction | inline-flex | flex | inline-flex | flex | inline-flex | flex |
| **shell** align / justify | center · center | center | center · center | center | center · center | center |
| **shell** gap (row / column) | 4px / 4px | 4px / 4px | 4px / 4px | 4px / 4px | 4px / 4px |  |
| **shell** font | 14px/20px 500 Geist | 14px/20px 500 Inter | 14px/20px 500 Geist | 14px/20px 500 Inter |  |  |
| **shell** color | rgb(40, 40, 40) | lab(27.036 0 0) | rgb(40, 40, 40) | lab(27.036 0 0) |  |  |
| **shell** background | rgb(247, 247, 247) | lab(98.26 0 0) | rgb(247, 247, 247) | lab(98.26 0 0) | rgb(247, 247, 247) | lab(98.26 0 0) |
| **shell** shadow |  | lab(90.952 0 -0.0000119209) 0px 0px 0px 1px inset |  | lab(90.952 0 -0.0000119209) 0px 0px 0px 1px inset |  | lab(90.952 0 -0.0000119209) 0px 0px 0px 1px inset |
| **shell** text cap top / baseline from shell |  | cap +7.31 · baseline −6.5 · start +24 · end −10 |  | cap +7.31 · baseline −6.5 · start +10 · end −24 |  |  |
| **shell** text cap / x height |  | 10.19 / 7.64 |  | 10.19 / 7.64 |  |  |
| **text** size | 42.13 × 16.94 | — | 42.13 × 16.94 | — | — | — |
| **text** edge from parent (t r b l) | 3.53 10 3.53 24 | — | 3.53 24 3.53 10 | — | — | — |
| **text** edge from shell (t r b l) | 3.53 10 3.53 24 | — | 3.53 24 3.53 10 | — | — | — |
| **text** padding | 3.5 0 3.5 0 | — | 3.5 0 3.5 0 | — | — | — |
| **text** border | 0 | — | 0 | — | — | — |
| **text** radius | 0px | — | 0px | — | — | — |
| **text** display / direction | block | — | block | — | — | — |
| **text** font | 14px/20px 500 Geist | — | 14px/20px 500 Geist | — | — | — |
| **text** color | rgb(40, 40, 40) | — | rgb(40, 40, 40) | — | — | — |
| **text** text cap top / baseline from shell | cap +7.03 · baseline −7.03 · start +24 · end −10 | — | cap +7.03 · baseline −7.03 · start +10 · end −24 | — | — | — |
| **text** text cap / x height | 9.94 / 7.45 | — | 9.94 / 7.45 | — | — | — |
| **icon** size | 16 × 16 | 12 × 12 | — | 12 × 12 | 16 × 16 | 12 × 12 |
| **icon** edge from parent (t r b l) | 4 56.13 4 4 | 6 50.27 6 8 | — | 6 8 6 50.27 | 4 4 4 4 | 5 5 5 5 |
| **icon** edge from shell (t r b l) | 4 56.13 4 4 | 6 50.27 6 8 | — | 6 8 6 50.27 | 4 4 4 4 | 5 5 5 5 |
| **icon** padding | 0 | 0 | — | 0 | 0 | 0 |
| **icon** border | 0 | 0 | — | 0 | 0 | 0 |
| **icon** radius | 0px | 0px | — | 0px | 0px | 0px |
| **icon** display / direction | flex | block | — | block | flex | block |
| **icon** align / justify | center · center |  | — |  | center · center |  |
| **icon** color |  | lab(48.496 0 0) | — | lab(48.496 0 0) |  | lab(48.496 0 0) |
| **icon** svg viewBox · rendered |  | 0 0 24 24 · 12 × 12 | — | 0 0 24 24 · 12 × 12 |  | 0 0 24 24 · 12 × 12 |
| **icon** svg ink from shell (t r b l) |  | 8.5 52.77 8.5 10.5 | — | 8.5 10.5 8.5 52.77 |  | 7.5 7.5 7.5 7.5 |
| **icon** fill |  | none | — | none |  | none |
| **icon-end** size | — | — | 16 × 16 | — | — | — |
| **icon-end** edge from parent (t r b l) | — | — | 4 4 4 56.13 | — | — | — |
| **icon-end** edge from shell (t r b l) | — | — | 4 4 4 56.13 | — | — | — |
| **icon-end** padding | — | — | 0 | — | — | — |
| **icon-end** border | — | — | 0 | — | — | — |
| **icon-end** radius | — | — | 0px | — | — | — |
| **icon-end** display / direction | — | — | flex | — | — | — |
| **icon-end** align / justify | — | — | center · center | — | — | — |

Sources:
- area · leading-icon · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.772Z, dpr 2, zoom 1.48) — area--leading-icon--rest--light.json
- uui · icon-leading-md · rest · light: https://www.untitledui.com/react/components/badges (captured 2026-09-25T20:31:43.080Z, dpr 2, zoom 1.48) — uui--icon-leading-md--rest--light.json
- area · trailing-icon · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.779Z, dpr 2, zoom 1.48) — area--trailing-icon--rest--light.json
- uui · icon-trailing-md · rest · light: https://www.untitledui.com/react/components/badges (captured 2026-09-25T20:31:43.081Z, dpr 2, zoom 1.48) — uui--icon-trailing-md--rest--light.json
- area · icon-only · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.785Z, dpr 2, zoom 1.48) — area--icon-only--rest--light.json
- uui · icon-only-sm · rest · light: https://www.untitledui.com/react/components/badges (captured 2026-09-25T20:31:43.081Z, dpr 2, zoom 1.48) — uui--icon-only-sm--rest--light.json

### Dismiss and avatar

| slot · property | area · dismissible · rest · light | uui · close-md · rest · light | area · avatar · rest · light | uui · avatar-md · rest · light |
|---|---|---|---|---|
| **shell** size | 79.5 × 24 | 68.27 × 24 | 118.39 × 24 | 72.27 × 24 |
| **shell** padding | 0 3 0 9 | 2 4 2 10 | 0 9 0 3 | 2 10 2 4 |
| **shell** border | 1 solid rgb(232, 219, 246) | 0 | 1 solid rgb(243, 243, 243) | 0 |
| **shell** radius | 9999px | 9999px | 9999px | 9999px |
| **shell** display / direction | inline-flex | flex | inline-flex | flex |
| **shell** align / justify | center · center | center | center · center | center |
| **shell** gap (row / column) | 4px / 4px | 2px / 2px | 6px / 6px | 6px / 6px |
| **shell** font | 14px/20px 500 Geist | 14px/20px 500 Inter | 14px/20px 500 Geist | 14px/20px 500 Inter |
| **shell** color | rgb(106, 20, 199) | lab(27.036 0 0) | rgb(40, 40, 40) | lab(27.036 0 0) |
| **shell** background | rgb(234, 229, 255) | lab(98.26 0 0) | rgb(255, 255, 255) | lab(98.26 0 0) |
| **shell** shadow |  | lab(90.952 0 -0.0000119209) 0px 0px 0px 1px inset | rgba(0, 0, 0, 0.06) 0px 0.5px 1px -0.5px | lab(90.952 0 -0.0000119209) 0px 0px 0px 1px inset |
| **shell** text cap top / baseline from shell |  | cap +7.31 · baseline −6.5 · start +10 · end −22 |  | cap +7.31 · baseline −6.5 · start +26 · end −10 |
| **shell** text cap / x height |  | 10.19 / 7.64 |  | 10.19 / 7.64 |
| **text** size | 45.5 × 16.94 | — | 82.39 × 16.94 | — |
| **text** edge from parent (t r b l) | 3.53 24 3.53 10 | — | 3.53 10 3.53 26 | — |
| **text** edge from shell (t r b l) | 3.53 24 3.53 10 | — | 3.53 10 3.53 26 | — |
| **text** padding | 3.5 0 3.5 0 | — | 3.5 0 3.5 0 | — |
| **text** border | 0 | — | 0 | — |
| **text** radius | 0px | — | 0px | — |
| **text** display / direction | block | — | block | — |
| **text** font | 14px/20px 500 Geist | — | 14px/20px 500 Geist | — |
| **text** color | rgb(106, 20, 199) | — | rgb(40, 40, 40) | — |
| **text** text cap top / baseline from shell | cap +7.03 · baseline −7.03 · start +10 · end −24 | — | cap +7.03 · baseline −7.03 · start +26 · end −10 | — |
| **text** text cap / x height | 9.94 / 7.45 | — | 9.94 / 7.45 | — |
| **action** size | 16 × 16 | 16 × 16 | — | — |
| **action** edge from parent (t r b l) | 4 4 4 59.5 | 4 4 4 48.27 | — | — |
| **action** edge from shell (t r b l) | 4 4 4 59.5 | 4 4 4 48.27 | — | — |
| **action** padding | 0 | 2 | — | — |
| **action** border | 0 | 0 | — | — |
| **action** radius | 9999px | 9999px | — | — |
| **action** display / direction | flex | flex | — | — |
| **action** align / justify | center · center | center · center | — | — |
| **media** size | — | — | 16 × 16 | 16 × 16 |
| **media** edge from parent (t r b l) | — | — | 4 98.39 4 4 | 4 52.27 4 4 |
| **media** edge from shell (t r b l) | — | — | 4 98.39 4 4 | 4 52.27 4 4 |
| **media** padding | — | — | 0 | 0 |
| **media** border | — | — | 0 | 0 |
| **media** radius | — | — | 9999px | 9999px |
| **media** display / direction | — | — | flex | block |
| **media** font | — | — | 14px/20px 500 Geist |  |
| **media** color | — | — | rgb(40, 40, 40) |  |

Sources:
- area · dismissible · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.816Z, dpr 2, zoom 1.48) — area--dismissible--rest--light.json
- uui · close-md · rest · light: https://www.untitledui.com/react/components/badges (captured 2026-09-25T20:31:43.082Z, dpr 2, zoom 1.48) — uui--close-md--rest--light.json
- area · avatar · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.822Z, dpr 2, zoom 1.48) — area--avatar--rest--light.json
- uui · avatar-md · rest · light: https://www.untitledui.com/react/components/badges (captured 2026-09-25T20:31:43.083Z, dpr 2, zoom 1.48) — uui--avatar-md--rest--light.json

### Treatments

| slot · property | area · soft-neutral · rest · light | area · outline-neutral · rest · light | area · solid-neutral · rest · light | area · color-success · rest · light | area · modern-success · rest · light | uui · color-md · rest · light | uui · modern-md · rest · light |
|---|---|---|---|---|---|---|---|
| **shell** size | 66.38 × 24 | 66.38 × 24 | 66.38 × 24 | 73.73 × 24 | 73.73 × 24 | 52.27 × 24 | 52.27 × 24 |
| **shell** padding | 0 9 0 9 | 0 9 0 9 | 0 9 0 9 | 0 9 0 9 | 0 9 0 9 | 2 8 2 8 | 2 8 2 8 |
| **shell** border | 1 solid rgba(0, 0, 0, 0) | 1 solid color(srgb 0.886275 0.886275 0.886275) | 1 solid rgba(0, 0, 0, 0) | 1 solid rgb(208, 230, 218) | 1 solid rgb(243, 243, 243) | 0 | 0 |
| **shell** radius | 9999px | 9999px | 9999px | 9999px | 9999px | 6px | 6px |
| **shell** display / direction | flex | flex | flex | flex | flex | flex | flex |
| **shell** align / justify | center · center | center · center | center · center | center · center | center · center | center | center |
| **shell** gap (row / column) | 4px / 4px | 4px / 4px | 4px / 4px | 4px / 4px | 4px / 4px |  |  |
| **shell** font | 14px/20px 500 Geist | 14px/20px 500 Geist | 14px/20px 500 Geist | 14px/20px 500 Geist | 14px/20px 500 Geist | 14px/20px 500 Inter | 14px/20px 500 Inter |
| **shell** color | rgb(40, 40, 40) | rgb(40, 40, 40) | rgb(250, 250, 250) | rgb(0, 119, 52) | rgb(40, 40, 40) | lab(27.036 0 0) | lab(27.036 0 0) |
| **shell** background | rgb(247, 247, 247) |  | rgb(40, 40, 40) | rgb(237, 245, 237) | rgb(255, 255, 255) | lab(98.26 0 0) | rgb(255, 255, 255) |
| **shell** shadow |  |  |  |  | rgba(0, 0, 0, 0.06) 0px 0.5px 1px -0.5px | lab(90.952 0 -0.0000119209) 0px 0px 0px 1px inset | lab(84.92 0 -0.0000119209) 0px 0px 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px 0px |
| **shell** text cap top / baseline from shell |  |  |  |  |  | cap +7.31 · baseline −6.5 · start +8 · end −8 | cap +7.31 · baseline −6.5 · start +8 · end −8 |
| **shell** text cap / x height |  |  |  |  |  | 10.19 / 7.64 | 10.19 / 7.64 |
| **text** size | 46.38 × 16.94 | 46.38 × 16.94 | 46.38 × 16.94 | 53.73 × 16.94 | 53.73 × 16.94 | — | — |
| **text** edge from parent (t r b l) | 3.53 10 3.53 10 | 3.53 10 3.53 10 | 3.53 10 3.53 10 | 3.53 10 3.53 10 | 3.53 10 3.53 10 | — | — |
| **text** edge from shell (t r b l) | 3.53 10 3.53 10 | 3.53 10 3.53 10 | 3.53 10 3.53 10 | 3.53 10 3.53 10 | 3.53 10 3.53 10 | — | — |
| **text** padding | 3.5 0 3.5 0 | 3.5 0 3.5 0 | 3.5 0 3.5 0 | 3.5 0 3.5 0 | 3.5 0 3.5 0 | — | — |
| **text** border | 0 | 0 | 0 | 0 | 0 | — | — |
| **text** radius | 0px | 0px | 0px | 0px | 0px | — | — |
| **text** display / direction | block | block | block | block | block | — | — |
| **text** font | 14px/20px 500 Geist | 14px/20px 500 Geist | 14px/20px 500 Geist | 14px/20px 500 Geist | 14px/20px 500 Geist | — | — |
| **text** color | rgb(40, 40, 40) | rgb(40, 40, 40) | rgb(250, 250, 250) | rgb(0, 119, 52) | rgb(40, 40, 40) | — | — |
| **text** text cap top / baseline from shell | cap +7.03 · baseline −7.03 · start +10 · end −10 | cap +7.03 · baseline −7.03 · start +10 · end −10 | cap +7.03 · baseline −7.03 · start +10 · end −10 | cap +7.03 · baseline −7.03 · start +10 · end −10 | cap +7.03 · baseline −7.03 · start +10 · end −10 | — | — |
| **text** text cap / x height | 9.94 / 7.45 | 9.94 / 7.45 | 9.94 / 7.45 | 9.94 / 7.45 | 9.94 / 7.45 | — | — |

Sources:
- area · soft-neutral · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.795Z, dpr 2, zoom 1.48) — area--soft-neutral--rest--light.json
- area · outline-neutral · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.807Z, dpr 2, zoom 1.48) — area--outline-neutral--rest--light.json
- area · solid-neutral · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.804Z, dpr 2, zoom 1.48) — area--solid-neutral--rest--light.json
- area · color-success · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.809Z, dpr 2, zoom 1.48) — area--color-success--rest--light.json
- area · modern-success · rest · light: http://localhost:4400/gallery-components.html (captured 2026-09-25T20:28:24.812Z, dpr 2, zoom 1.48) — area--modern-success--rest--light.json
- uui · color-md · rest · light: https://www.untitledui.com/react/components/badges (captured 2026-09-25T20:31:43.078Z, dpr 2, zoom 1.48) — uui--color-md--rest--light.json
- uui · modern-md · rest · light: https://www.untitledui.com/react/components/badges (captured 2026-09-25T20:31:43.079Z, dpr 2, zoom 1.48) — uui--modern-md--rest--light.json

## Decisions

Pass 2 (2026-09-25) values. The Measurements tables above are the pass-1 audit; the
current build is re-captured in `area--*` (80 files, one per gallery tile) and checked
by `node scripts/validate-badge.mjs`. Pass-1 Area captures are in `before/`.

| Slot · property | Area value | Basis | Reason when it differs from the basis |
|---|---|---|---|
| shell · height sm/md/lg | **16 / 20 / 24** | Owner (2026-09-25: "do what you recommend") | Replaces 20 / 24 / 28. 16 and 20 are Area's existing inline-chrome heights (Kbd small/normal 16/20, Indicator count 16); the products' badges are 16–22 (ChatGPT 16 and 22, Notion 20, Figma 16 and 18). 28 equalled the small button and read as a control |
| shell · default size | **md 20** | Owner | A 20px badge fills the 20px line of 14/20 text exactly, so it sits in a sentence, a table cell or a 32px nav row (6px above and below) without moving the line |
| shell · radius | pill (the Pills list's default), shared with Count since 2026-11-07 | Owner (pill-only; one shape for marks on one line) | Products use 4–5px for select tags and labels; Notion status (the dot composition) is a pill; 8 of 14 design systems draw status as a pill |
| shell · text gutter sm/md/lg | (h − 6) / 2 from the outer edge, border counted once: 4 / 6 / 8 at type 13 (14 / 18 / 22), 5 / 7 / 9 at 16 / 20 / 24 | Marks on one line (owner 2026-11-07): Count's side too; GitLab and Fluent 6 on 20; about 0.3 of the height (docs/research/count-badge-2026-11-07) | Was (h − 4) / 2, 6 / 8 / 10 at 16 / 20 / 24 (ChatGPT "Paid" 8 at 14px text, Untitled's pill): the roomy end of the pill systems, 7 on an 18 with 11px text |
| shell · border (soft) | 1px transparent | Target products: Notion, ChatGPT "Paid" have no border on a filled badge | Untitled rings every badge (inset box-shadow); not adopted for soft |
| shell · border (soft), current | transparent; soft Badge is out of the Tags stroke group | Owner (2026-12-22); the reference's soft has no edge | It drew the Tags group's hairline (10%), which read as an outline round every tint. Count, Tag and Kbd keep the group |
| text · ink, soft and color in dark | the tone's vivid ink (success #02de68, danger #fe999e, warning #fe9f53; 7.3:1 or more on the tint) | Owner (2026-12-22); the reference's dark soft words are saturated (danger rgb(250 66 62)) | The text ink read pastel (danger #ffc1c3). Light keeps the text ink (5.0 to 6.0) |
| shell · border (outline, neutral) | `edge-control` rgb(226) | Figma "AI" border rgb(230) | Within 4 levels; kept |
| text · size / line | **12/16 sm and md; 14/20 lg** | Owner (2026-09-27), after viewing md labels on Card; Untitled sm (12px in a 20–22px pill); Figma 11px in 16–18 | Notion (14 in 20) and ChatGPT (14 in 22) set badge text at body size; beside a 14px description that made the label as large as the text it annotates and heavier. lg keeps 14/20 so the size steps stay distinct |
| text · size / line, at type 13 (current) | **11/14 sm; 12/16 md; 13/18 lg** in 14 / 18 / 22 | Owner (2026-12-22): the reference's text size. Scaled from its type 14 to 13, its Small is 11.1 in 18.6 and its Medium 13 in 20.4 | md takes the small text (text-sm), a step over the mark text Count, Tag and Kbd keep at 18; sm and lg are the mark recipe's |
| text · weight | 500 | Type ramp (badge labels are one of the 500 roles); Untitled 500; Notion board tags 500 | Notion table cells, ChatGPT "Paid" and Figma "AI" use 400; recorded, not adopted |
| text · ink, neutral soft | **`fg-default`** rgb(40) light, rgb(238) dark (12.9:1, 14.9:1) | Owner (2026-12-22), the reference's neutral soft rgb(40) on an 8% plate | A neutral status is still a status. It was `fg-muted` (2026-09-25) |
| text · ink, neutral tone | **`fg-muted`** rgb(102) light, rgb(197) dark | Target-product agreement: ChatGPT "Paid" rgb(93), Figma "AI" 50% black | Applies to neutral outline, color (soft takes the text ink since 2026-12-22; see the row above) and dot badges; solid keeps its on-solid ink and modern keeps `fg-default`. Contrast ≈ 5.04:1 on the soft plate over white (arithmetic; 5.36:1 on the former #f7) and 5.74:1 (outline) light, 8.54:1 and 9.77:1 dark |
| shell · fill, neutral soft | **Count's translucent plate `light-dark(rgb(0 0 0 / 0.06), rgb(255 255 255 / 0.1))`** ≈ rgb(240) on white; hover 0.107 / 0.226, active 0.123 / 0.279 (badge.css:17, 58-60) | Audit S6a (owner 2026-09-30); Count soft (count.css:68); between Untitled lab 98.3 and ChatGPT rgb(243) | Was `bg-component` rgb(247): on a hovered #f3 row it read as a lighter hole. Hover and press lay the bg-hover / bg-active wash over the 6% plate |
| text · vertical position | cap centred (cap-height box) | `inset.css` rule | Better centred than Untitled's line box |
| dot · slot / disc / start / gap | 8 / 6 / 4·6·8 / 4·4·6 | Owner (6px disc); start equals the slot's vertical inset | Notion paints an 8px dot with a 5px gap |
| icon · slot / inset | 12 at sm; 16 at md, lg; inset (height − slot) / 2 = 2 / 2 / 4 | Owner (16px Fluent at md and above); sm uses native 12px cuts | Callers pass 12px artwork at sm; no current composition uses sm with an icon |
| icon · gap | **2 at every size**, box to box: about 4 ink to ink (4 from 2026-10-30, 6.2 ink to ink; before that 1 / 3 / 4 at type 13) | DESIGN_SYSTEM.md Icon-to-label gap (4 at xs and compact) read as the ink apart; Untitled sm gap-0.5, md gap-1 | owner, 2026-11-01: "the gap between the icon and text in badge looks too large" |
| media, dismiss · box | 12 at sm; 16 at md, lg | Untitled 16 (md); sm follows the icon slot | — |
| media · start / gap | 2 / 2 / 4; gap 4 / 4 / 6 | Equal inset, as for icons | Pass 1 used 3px at the 20px size |
| dismiss · gap to text | **2 at every size** | Untitled `gap-0.5` (badges.tsx L346–L351) | The dismiss box holds 2px of air around its 12px glyph, so the visible gap is 4px. A dismissible badge uses the 2px gap for every pair of items |
| uppercase | **removed** | Owner (2026-09-25) | Only ChatGPT's 8px "NEW" pill is uppercase; at 12–14px it reads louder than its neighbours. Callers can pass uppercase text |
| truncate | kept, as a behaviour; gallery tile renamed "Behavior / truncation" | Notion truncates status tags with an ellipsis | A long label is a verification case, not a variant (Components guide) |
| tone paint | semantic surface/fg roles | Owner (Area semantic counterparts) | Notion's tones are alpha tints (0.14–0.28) with a desaturated dark ink; recorded for the colour phase |

### Baseline of composed badges (fixed 2026-09-25)

A badge is `inline-flex`, so inside text it takes its baseline from its first item. For
a text-only badge that is the label, which sits exactly on the surrounding baseline. When
a dot, icon, avatar or flag came first, the browser synthesised the baseline from that
slot's bottom edge: in the gallery table the dot badge sat 2px low (row 39px), and in a
14/20 sentence the composed badges opened the line to 25px.

Fix (`badge.css`, inside `@supports (text-box: trim-both cap alphabetic)`): the label is
the badge's only baseline participant (`align-self: baseline`), so it carries the
baseline whatever comes first. A sole baseline participant is placed at the top of the
content box, so the label is padded to the full content height,
`(height − 2 × border − 1cap) / 2` per side (4.03px at md), which puts the cap exactly
where centring put it. Measured after: label bottom minus text bottom is 0.00px for plain,
dot, leading icon, avatar, flag, dismissible, lg and truncated badges in a 14/20 sentence
(−0.5px for sm, whose 12px label shares the line's baseline to the rounding); the line
stays 20px; table cell text and badge label end at the same 27.5px. The validator checks
that every label fills the content box (1px top and bottom insets).

## States

| State | Slot · property changes | Evidence |
|---|---|---|
| rest | as above | all captures |
| hover (link only) | fill → `_bg-hover`; border → `_border-hover`; ink unchanged | No product badge is interactive; Figma's "AI" label is inside a link but has no hover paint of its own. Not captured |
| pressed (link or button) | fill → the paint's own pressed step; it does not give (a word in a line of text stays still); its dismiss gives | owner, 2026-12-30 (C7B-12) |
| focus-visible (link, dismiss) | focus ring, offset | Area convention; not captured |
| truncate | ellipsis on the label, full text in `title` | Notion status truncates the same way |

## Behavior and accessibility

Native `span`, or a native `a` when `as="a"`. Icon-only and dot-only badges require an
accessible name and render `role="img"`. Dismiss is a native button with a required
`dismissLabel`; links cannot contain it. The link hit area is at least 24px (44px on
coarse pointers) through `::after`; so is the dismiss button's, centred on its visible box,
which stays the badge's media square (`badge.css:195-197`, audit C-5). Forced colors: Canvas/CanvasText with a CanvasText
border. RTL uses logical properties throughout. Not verified in this pass: screen
readers, forced colors execution, cross-engine rendering.

## Peers and consistency

| Peer | Shared role | Area value in peer | This component | Match / reason |
|---|---|---|---|---|
| Kbd | inline chrome height | small 16, normal 20 | sm 16, md 20 | match |
| Indicator | count height | 16 | sm 16 | match; counts attach to owners, badges stand alone |
| Indicator | dot disc | 6px | 6px | match |
| Indicator | label weight | 500 | 500 | match |
| Nav, Tabs | row | 32 | md 20, 6px above and below | centred (captured) |
| Button | label weight | 500 | 500 | match |
| Button | icon viewport | 16 | 16 at md, lg | match |
| Chip | shape | pill | pill | match; Chip is the interactive choice |
| Chip remove | pill close (audit S9) | concentric circle, Area `dismiss` glyph, `currentColor` 12% plate; `onDismiss` + `dismissLabel` | circle (`_badge-radius` full), Area `dismiss` glyph 12, hover `currentColor` 12% (`badge.css:191-194`, audit S9); `onDismiss` + `dismissLabel` | match |
| Count soft, Chip input | neutral soft plate | `light-dark(rgb(0 0 0 / 0.06), rgb(255 255 255 / 0.1))` (count.css:68, chip.css:80) | same | match (audit S6a) |

Baseline checks: small chrome labels are 16–22px in the products (ChatGPT 16 and 22,
Notion 20, Figma 16 and 18). Area's 16 / 20 / 24 spans that range; the default sits in it.

## Visual pass

Pass reviews were removed at the owner's request; Badge is inspected in the grouped
gallery, one variant per tile (the "Dot only" tile was added in the third pass). The
2026-09-25 findings below came from the before/after review of that pass.

- Neutral soft and outline badges on `fg-muted` read as metadata beside body text, the
  way ChatGPT's "Paid" and Figma's "AI" do; toned badges are unchanged, so tone now
  carries more of the emphasis. Icons follow the label ink (`currentColor`).
- With a 2px gap the dismiss glyph reads as part of the label.
- At 20px the default badge sits inside a line of 14/20 text without opening the line;
  24px pushed the line apart.
- 2026-09-28, Claude in Chrome (batch 5), zoomed: the default Badge beside Figma's "AI" label
  (outline, small) and Notion's select tags (tinted, radius 3-4, 14px). Figma's label is
  Badge `outline`; Notion's tags are Badge `soft` with a tone, set larger and squarer than
  Area's 12/16 pill (the owner's 2026-09-27 md size). No change.
- 2026-09-28, second pass (Figma file browser: "Free" plan badge 16 tall, 11/16 500, radius 4, 6
  sides, pale blue tint; "AI" 18 tall, 1px #e6 outline, 11/16 400, 50% ink; `figma--plan-badge`,
  `figma--ai-badge`): the avatar badge's two initials ("IY", 12px) filled its 16px disc edge to edge
  and read as loose text. A 16px avatar holds one initial (Figma's 16px team avatar does the same),
  so the demo shows "I"; an image is the usual content (Untitled's avatar badge). Pill kept.
- Not yet compared: dark theme in the products.

## Verification

- Reference captures: 22 (plus the ChatGPT "NEW" pill from the Indicator pass).
- Area captures: 80, one per gallery tile, after pass 2. `node scripts/validate-badge.mjs`
  checks height per size, square icon/dot-only forms, cap centring, text start and end
  per composition, slot sizes and vertical insets, dot position, and neutral ink:
  80 checked, 0 failing. Run against the 19 pass-1 captures it reports all 19 failing,
  which confirms it tests the new values.
- Checks: `npm run build`, `build:docs` (docs audit), `lint:manifest`, `test:badge` (9),
  `test:contracts` (14), `typecheck`, `npm test` (token math and contrast),
  `test:preview`, `test:consumer`, `git diff --check`: all pass.
- Unverified: dark theme in every product (needs the owner's go-ahead to switch), Figma
  editor badges, hover/focus captures (no product badge is interactive), sm with icons
  (no composition uses it), browsers without `text-box` (they keep the previous centring
  and its baseline behaviour).

## Motion and interaction, 2026-10-07

Contract: `docs/MOTION.md`. Research: `docs/research/motion-2026-10-07/crispness-and-current-state.md`.


| Interaction | Before | After |
|---|---|---|
| Link / overflow-button hover | `--area-transition` both ways (100ms in) | **instant in** (`transition-duration: 0s` on `:hover`), `fast` ease-out out |
| Dismiss plate hover | no transition: snapped in and out | instant in, `background-color` `fast` `--area-ease-out` out |
| Focus ring | outline, never transitioned | unchanged |

No press colour exists, so there is no press rule; foreground stays fixed. Crispness: the dismiss
and link hit targets centre with `translate: -50% -50%` on invisible boxes only (24 and 44, even),
so nothing painted moves. Verified on `/badge.html` with a real pointer hover: dismiss
`transition-duration` 0s and the 12% plate at full strength at once; at rest the transition is
`background-color 0.1s`.

## Review note, 2026-10-11

- **What changed:** badges with an icon have more room between the icon and the badge's rounded end; avatars and
  flags are unchanged.
- **Why:** you said the icons sat too close to the side. Untitled UI sets a badge's icon 2 inside its text side
  (6 against 8); Area now does the same at every size.

## Review note, 2026-10-11 (round 9)

- **What changed:** badge icons are smaller (12 at every size), and the icon now sits centred in the badge's rounded end, so
  badges with an icon are narrower than in round 8.
- **Why:** you said there was too much spacing at the sides and asked for smaller icons. Untitled UI uses 12 icons in all
  its badge sizes.

## Review note, 2026-10-12 (consistency pass)

- **What changed:** the modern badge's outline is one step firmer (#e2, was the faint #f3; dark #333, was #282828), and a linked one steps to #d4 on hover.
- **Why:** a modern badge is a white raised plate, like the Segmented thumb and a selected soft Toggle group item, which draw #e2 with the same small shadow; on white the #f3 edge all but disappeared. Untitled UI's modern badge, its reference, draws #d5.

## Review note, 2026-10-15

- **What changed:** a new `onColor` option for a badge drawn on a colour (the Color tab's contrast badge): the colour's
  own ink on a faint plate of the opposite ink, with a thin line. Every other badge is unchanged.
- **Why:** the Color tab drew its own badge in app CSS, and 34 of the 345 colour steps fell under readable contrast
  (worst 3.68:1). The new badge keeps every step at 5.25:1 or more.
- **Not a new component:** it is an option on Badge.

## Review note, 2026-10-16

- **What changed:** the badge on a colour is one colour now: the colour's own text ink and a thin line of it, no
  plate. Same size as every other badge (the Color tab uses the small one).
- **Why:** you asked to simplify it. With nothing behind the text, it has exactly the contrast the badge prints
  (4.61:1 or better on every step).

## Interaction polish, 2026-10-16

An interactive Badge presses with the hover wash laid once more over its hover fill; dismiss presses at 20% of its ink (hover 12%) and does not press the badge. See [interaction polish](../research/interaction-polish-2026-10-16.md).

## Feedback log

- 2026-10-11 · owner: "the icons seem too close to the horizontal side of the container. the avatar, flag look okay
  its just the icons" → the icon side of a badge is now the text side less 2 (inset.css: icon box = text box + 4):
  sm 3 / md 5 / lg 7 padding (outer 4 / 6 / 8 with the border) where it was 1 / 1 / 3; text sides unchanged (5 / 7 / 9);
  icons keep their native 16 (12 at sm). Basis: Untitled UI md, icon side 6 and text side 8 (`uui--icon-leading-md`).
  Measured in the gallery at 1:1: md icon 6 from the end, label 8. Back to In review.

- 2026-09-25 · owner: "I like where Badge is; open to suggestions from the new process" →
  audit only; three proposals → captures listed in Sources.
- 2026-09-25 · owner: open to 20px as the default and to a more consistent scale; asked
  whether truncation and uppercase are needed; wants each pass shown before/after, above
  the variants and at scale → 16 / 20 / 24 scale with md 20 default, neutral ink, 2px
  dismiss gap, uppercase removed, truncation kept as a behaviour, Pass review container
  → 80 Area captures, validator 0 failing.
- 2026-09-25 · owner: "make the updates to badge" → baseline fix for composed badges and
  a Pass review row showing it in a sentence → 80 captures re-taken, validator (now also
  checking the label fills the content box) 0 failing.
- 2026-09-25 · owner accepted Badge → Complete in `component-status.mjs`.
- 2026-09-26 · second pass (Notion, Figma; owner: decide all open items) → evidence added,
  no change: the re-captured board, select and status tags match the 2026-09-25 values →
  `badge/notion--status-dot`, `chip/notion--board-tag`, `chip/notion--select-tag`.
- 2026-09-27 · third pass → "Dot only" tile added; Pass review note replaced by the grouped
  gallery → [cohesion audit](../research/cohesion-audit.md#third-pass-the-questions-the-evidence-left-open).
- 2026-09-28 · batch 5 Claude in Chrome side by side (Figma "AI" label, Notion tags) → no change.
- 2026-09-28 · owner: approved (batch 5).
- 2026-09-28 · second pass → avatar badge demo shows one initial in its 16px disc (owner approved
  the recommendation) → `figma--plan-badge`, `figma--ai-badge`, `area--avatar` re-captured.
- 2026-09-30 · audit S6a (owner) → neutral soft plate is Count's translucent 6% black / 10% white (was `bg-component` #f7, a lighter hole on a hovered #f3 row); hover 0.107 / 0.226, active 0.123 / 0.279 → badge.css:17, 58-60.
- 2026-09-30 · audit S9 (owner) → pills close with a concentric circle and the Area glyph, and every dismiss uses `onDismiss` + `dismissLabel`; Badge already did, no code change. Its hover plate is the badge's `--_bg-hover`, not Chip's 12% ink (`badge.css:193`).
- 2026-09-30 · audit S9 (owner) → the dismiss hovers to 12% of its ink, the pill close recipe (was the badge's own hover plate) (badge.css:194).
- 2026-09-30 · audit S17 (API vocabulary, slice 2, H-13) → tone `inverted` renamed `inverse`, Avatar's word (`.area-badge--inverse`, badge.css:151; manifest.ts:319); React accepts `tone="inverted"` as a deprecated alias (`Badge.tsx:10`, :33). The Variants row also drops `accent`, removed earlier with the emphasis roles.
- 2026-10-01 · audit C-5 → the dismiss keeps its visible media-square box but gains an invisible 24px hit target (44 on coarse pointers) through `::after` → badge.css:193-197.
- 2026-10-01 · compact pass (owner: smallest components first) → the mark ladder steps down at compact (sm 16, md 16, lg 20) and every inner value (gutter, icon gutter, icon, media, gaps) is a function of the height that restates the 16 / 20 / 24 rows exactly, so compact md is drawn as default sm. Default identical (168 instances snapshotted); docs/research/compact-pass-2026-10-01.md.
- 2026-10-02 · compact pass round 9 → BadgeGroup and its overflow popover gaps 6 × 8 → 4 × 6 at compact. docs/research/compact-pass-2026-10-01.md (round 9).
- 2026-10-03 · one corner setting (owner: one radius setting, Sharp and Pill as ends; "every control is a pill") → a pill by default; `pill={false}` (`--rounded`) takes the radius setting's corner for its height (4 at the default, square at Sharp) (`badge.css`, `Badge.tsx`). `docs/research/radius-audit-2026-10-03.md`, "One corner setting".
- 2026-10-04 · pill shapes and list rows (owner) → the pill is the `badge` entry of data-area-pills (default on); `pill` is three-way: unset follows the list, true `--pill`, false `--rounded` (`badge.css`). `docs/research/radius-audit-2026-10-03.md`, "Pill shapes and list rows".
- 2026-10-07 · owner: make interactions professional, intentional, subtle; components look pixelated → hover arrives at once and fades out on fast (links, overflow button); the dismiss plate gains the fade-out (it snapped) → badge.css. See "Motion and interaction, 2026-10-07".
- 2026-10-11 · owner, review round 8 (rethink): "maybe too much spacing on the sides of the badges, can the icons be smaller?" → icon slot 12 at sm / md / lg (`icon-xs`; Untitled UI: 12 at every size), avatars, flags and dismiss keep 12 / 16 / 16; the round-8 "+4" icon side reverted, so the icon centres in the pill end: md icon 4 from the end (round 8: 6), label side 8, a 58-wide "Open" (measured). The 16 pilot drawings are scaled to 12 (no native 12 cuts yet; icon session gap).
- 2026-10-12 · owner, review round 9: approved → Complete in `component-status.mjs`.
- 2026-10-12 · consistency pass (owner: "a consistency and cohesion pass on all the components ... stroke values and how they are used") → modern's edge is the raised plate's `edge-selected` (was `border-decorative`), hover `edge-control-hover` (was `edge-control`) (badge.css). (docs/research/consistency-audit-2026-10-12.md)
- 2026-10-12 · owner, 2026-10-12: "go with your recommendations" (consistency pass) → the dismiss's focus ring sits at 0, a control nested in its host (O1; was `focus-offset`, outside the badge); the soft plate reads `bg-mark` / `bg-mark-hover` (O5, same paint) (badge.css). (docs/research/consistency-audit-2026-10-12.md)
- 2026-10-12 · owner, review round 21 → approved on the review page, round 21 (components21) → Complete in `component-status.mjs`. (docs/research/consistency-audit-2026-10-12.md)
- 2026-10-12 · type size and density split (owner) → text-label marks follow the small-text line: `mark-label-sm` is its leading (14 at type 12 … 20 at 16), md and lg add the density's room (`emit/base.ts`); small text is base − 2, floor 10 (owner, 2026-10-12). `docs/research/ui-size-scale-2026-10-12.md`.
- 2026-10-15 · PRODUCT_UI.md open gap ("An on-colour Badge: colour cards draw their contrast badge in app CSS"), owner: "merge it, then continue working" → `onColor` (`area-badge--on-color`): Code's on-colour chip (docs/specs/code.md, 2026-10-15), the ground's own ink, a plate of 8% of the ink's opposite and a 20% line of the ink; overrides variant and tone. Basis: the badge's text contrast over the 345 colour steps with their own ink. The Color tab's badge (a 12% wash of the ink, app CSS) left 34 steps under 4.5:1, worst Warm 500 at 3.68:1 (bare 4.64); the opposite plate keeps every step at 5.25:1 or more (worst Orange 600). The line marks the chip on the lightest steps, where the plate barely shows. The Color tab's cards use `<Badge size="sm" onColor>`: same 14 tall and 11/14 text; visible changes: Badge's pill corner (the pills setting) for the 4 corner, the plate's direction and the line. Gallery: Ground / on colour, Ground / on a light colour.
- 2026-10-16 · owner, review round 27 (components27) → rethink `onColor`: "simplify it the colors, is it based on the badge dimensions?" → open.
- 2026-10-16 · from the owner's "simplify it the colors" → `onColor` is one colour: the ground's own ink for the text and a 20% line of it (32% on hover), no plate (badge.css). With nothing under the text its contrast is the ground's own: 4.61:1 or more over the 345 colour steps (worst Red 500 with white, Orange 600 with black; computed from area.css), the very number the Color tab's badge prints. The plate (8% of the ink's opposite) had raised the floor to 5.25 but darkened some steps and lightened others. Dimensions: Badge's own sizes, unchanged (the Color tab uses `sm`, 14 tall; the gallery tiles show `md`). Code's on-colour chip keeps its plate for now (a separate family).
- 2026-10-16 · owner, review round 28 (components28) → approved (`onColor`, one colour) → Complete again in `component-status.mjs`.

## Spacing audit (2026-10-17)

10px icons at Compact (owner: "go with 10px icons, draw the cuts"): the icon box is at most the plate less 4 (`--_icon`), as the media, so 12 at 16, 20 and 24 and 10 in Compact's 14, where icons and the dismiss glyph draw their 10px cuts (`--_glyph-cut10`; docs/specs/icons.md "10px cuts"). Supersedes the open note below.

Optical centre: the label sits a quarter of the cap–x-height gap above the cap centre (`--_optical-lift`, inset.css "Marks: optical centre"; 0.5 at 11px, 0.54 at 12), shared with Tag and Citation, so lowercase labels read centred beside a dot, flag, icon or × (they sat about 1px low at Compact 14). Text sides already follow the height (8 at 20, 5 at 14). Open: icons stay 12 in Compact's 14 (1 from the edge) while avatars and flags take the height less 4; 10px cuts would be needed. Measured in `docs/research/spacing-2026-10-17/` (review: https://claude.ai/artifact/JtDZ9LNfutFyfdkGUvQzL2).


## Review note, 2026-10-18 (round 48)

- **What changed:** The label's baseline now sits a whole pixel from the plate's top. Before, the same badge drew its
  text 10 or 11 device pixels down depending on where it landed on the page; now every badge of a size matches at
  100%.
- **Why:** You saw the text centring differ between two badges. The cause was a fractional offset (4.21 + a cap of
  8.4 at 12px) that the plate and the glyphs rounded to pixels separately. In the gallery's 90% Auto zoom a few still
  differ by half a pixel, since zoom makes any whole pixel fractional again.

## Review note, 2026-10-27 (round 79)

- **What changed:** the gallery's Modern tone tiles and the Tone Matrix's modern row carry the dot, so each tone shows;
  the component is unchanged. The Documentation entry says to give a modern Badge a dot or an icon when its tone matters.
- **Why:** owner, round 76 (approved): without an add-on all eight Modern tone tiles read as the same plate, because
  modern colours only its add-on.

## Review note, 2026-10-28 (dark soft tones)

- **What changed:** soft, colour and dot-soft badges in a tone (and Badge group's) in dark are quieter: each tone's soft surface is the neutral control fill of the same state in the
  tone's hue at chroma 0.05 / 0.06 / 0.07 (danger rest #3d1d1f, was #820022). Inks and light are unchanged; the ink
  reads better (Delete's label 7.34:1 → 10.38:1).
- **Why:** ChatGPT, Notion and Figma paint dark soft tones at chroma 0.04–0.07; Area's palette rungs carried up to 0.15
  and read almost solid. A token change (DESIGN_SYSTEM.md, Colour: dark soft tones;
  docs/research/dark-soft-tones-2026-10-28).
- **Verdict:** approved by the owner on the dark soft tones review page, 2026-10-28 (option A, every family approved).

### 2026-10-30 · Icon gap floor

- **What changed:** a leading or trailing icon keeps 4 from the label at every size (`--_gap` set to `space-4` when an icon
  slot is present, icon-only badges excepted); dots, media and the dismiss keep their gaps. At type 13 the gap was 1 / 3 / 4
  (sm / md / lg), 2 / 4 / 4 at type 14.
- **Why:** the status badges (Soft + icon with a progress mark; https://claude.ai/artifact/13nEjv8rCm2eHZyYDnHXoM): at sm the
  mark sat 1px from its word. DESIGN_SYSTEM.md's icon-to-label gap is 4 at its smallest (xs and compact); the height-derived
  gap went under it. The 12px icon slot (review round 8) is unchanged.
- **Verdict:** in review.

### 2026-11-01 · Plain variant

- **What changed:** `variant="plain"`: no plate, no edge and text sides 0, so the mark starts on the column of the text it
  annotates; the leading or trailing icon and the dot take the tone's ink (`--_tone-fg`), the label `fg-muted` at weight
  400 (Count plain's weight). A plain link underlines its label on hover. Plain inverse uses the inverse background as its
  ink, as outline does. The desktop app's project status (published: the check circle, success; draft: the dashed circle,
  caution; the tag until the same evening) uses it.
- **Why:** the owner, 2026-11-01, pointing at Claude Code's sidebar (a purple merge glyph beside each session's muted
  name): "i kinda like the merge icons with the colors, no backplate". On a card's caption the soft plate added a second
  shape under the name; the colour on the glyph alone carries the status.
  This brings back the `plain` the 2026-09-24 separation removed (with ghost, custom and the rounded shape, when badges
  were pill-only); ghost stays removed. Its old meaning (an unfilled pill) is not this one: plain now has no shape at all.
- **Verdict:** in review.

### 2026-11-01 · Icon gap 2

- **What changed:** a leading or trailing icon sits 2 from its label, box to box, at every size (was 4 from 2026-10-30).
- **Why:** the owner: "the gap between the icon and text in badge looks too large". Measured in the app at type 13 (plain
  Published and Draft): the 12 slot's 16-grid glyph leaves about 1.2 of its box empty and the label's first letter starts
  about 1 inside its own, so the 4 box gap drew 6.2 ink to ink. At 2 the ink sits about 4 apart, the icon-to-label floor
  as it is seen; the 2026-10-30 problem (a mark touching its word at 1, in the sm plate) does not return.
- **Verdict:** in review.

### 2026-11-01 · Marks centre on the label; plain takes the tone in its words

- **What changed:** a leading or trailing icon and the dot centre on the label's cap, not the plate: they move by the
  label's optical lift and its whole-pixel rounding (`translate`, inside the `text-box` support block; icon-only and
  dot-only stay centred). Plain's words take the tone's text colour (were `fg-muted`); its icon and dot take the tone's
  text colour in light and its solid in dark (`light-dark()`); neutral plain stays muted throughout.
- **Why:** the owner: "the text doesnt seem vertically aligned with the icon". Measured at type 13 (plain Published and
  Draft, 18 high): the cap's middle sat 0.9 above the icon's (lift 0.5, rounding 0.4); the x-height's middle 0.1 below.
  Status words begin with a capital and most carry ascenders, so the cap is the line read. On the review page the owner
  asked "colored text?" and picked the icon colour recommended there: the solids fail 3:1 on a light page for caution
  (1.74) and warning (2.08) and pass on a dark one (4.37 and up).
- **Verdict:** in review.

### 2026-11-01 · Cap centred in the plate; brighter plain marks

- **What changed:** the label's cap centres in the plate (the optical lift no longer applies to Badge; Tag and Citation
  keep it), and the icon and dot follow it. Plain's mark takes, in light, the palette step of most chroma that clears 3:1
  on white (green 500, yellow 500, orange 500, red 450, blue 450, purple 450) and, in dark, the tone's vivid ink; its words
  the vivid ink in light and the text ink in dark. The app's Draft mark is the empty ring (`EllipseIcon`), not the dashed
  circle.
- **Why:** the owner, on the live sheet (https://claude.ai/artifact/R5WRGDZRsypsQiawvYgtnq): "the vertical alignment of
  these badges is off" and "can you make the light mode colors more vibrant?". Measured at type 13: the cap and icon sat
  0.9 above the plate's middle at sm and md, 0.6 at lg; centred, every type (12 to 16) and density lands within 0.45
  (0.10 at 13). The light marks were the text rungs (5.6 to 8.3, darker and greyer than a graphic needs). The dashed
  circle drew 23 units of ink in the 16 grid beside the check circle's 125 (the ring: 47); "the dashed circle looks too
  faint".
- **Open:** no semantic role sits at 3:1, so the light marks are palette steps in Badge; a `fg-<tone>-mark` role solved at
  3:1 would carry them through the Status setting's Match.
- **Verdict:** in review.

### 2026-11-02 · Icons take the words' colour

- **What changed:** in plain, outline, soft and color badges a leading or trailing icon (an arrow, a check circle, a
  ring) takes the words' ink instead of the bright mark (`--_mark`, `--_mark-tint`). The dot keeps the bright mark.
  Modern keeps its marked icon (its words are the default ink, so the icon is the only place its tone shows); solid
  keeps its on-solid ink.
- **Why:** the owner, on a delta badge in the data views review: "i also dont like how different in color the arrow
  icons are from the text color, can they be closer in color if not the same?", then "Icons take the words' colour:
  arrows and status marks alike". The words clear 4.5:1, past an icon's 3:1.
- **Verdict:** in review.

## Review note, 2026-11-07 (marks on one line)

- **What changed:** the text sits (h − 6) / 2 from the outer edge, 4 at sm and 6 at md at type 13 (was 5 and 7), the
  side Count now shares. Shape (a pill), height, text, weight, paint, icon side and gaps are unchanged. In the app's
  Components overview, the status beside a family's count is centred on the title's cap as the count is (it sat 1.3
  lower) and follows the count by the same gap.
- **Why:** the owner, on "Button 44 ✓ Complete": "why are count and badge so stylistically and scale wise different",
  then "is there too much horizontal padding on the textside?" A count and a status on one line share one height, text,
  shape and side in the systems surveyed; the side runs about 0.3 of the height, which Area's Badge exceeded (0.36 /
  0.39) and its Count fell short of (0.21). DESIGN_SYSTEM.md, Optical insets, "Marks on one line";
  docs/research/count-badge-2026-11-07.
- **Follow-up, 2026-11-07 (vertical):** Badge's whole-pixel cap centre is now the marks' rule: Count and Tag take the
  same formula (count.css, tag.css; cohesion.test.mjs), so marks of one height and text share a pixel row. Badge
  itself is unchanged.

## Review note, 2026-11-11 (type rules, plan A9)

- **What changed:** the plain badge's hover underline reads `underline-offset` (0.08em, was 0.2em), Link's (plan A9.10).
- **Why:** the system evaluation's type rules (docs/research/system-evaluation-2026-11-11, section 5, A9), owner-approved
  2026-11-11; the rules are in DESIGN_SYSTEM.md ("Ink and weight", "Size and shape", "Text pairs") and the type skill.

## Review note, 2026-11-11 (focus and targets, plan A6, A11.2)

- **What changed:** A solid Badge link's ring takes the solid placement, as a solid Button (A6.1).
- **Why:** the system evaluation's focus, forced colours and hit target items (docs/research/system-evaluation-2026-11-11, section 5), owner-approved 2026-11-11; the rules are in DESIGN_SYSTEM.md ("The focus ring", "Targets") and CONTRAST.md (Focus).

### 2026-11-11 · Ink, dark and colour (system plan, Phase 1)

- **What changed:** The Tags stroke group's default is 4 (10%, plan A10.3), was 3 (7.5%): an outline mark's ring vanished on near black.
- **Why:** docs/research/system-evaluation-2026-11-11 (README §5); the owner took every recommendation on 2026-11-11.
- **Verdict:** awaiting the owner.

## One mark, 2026-11-13

Plan B5.1 (and B5.2, B5.3 where they apply; docs/research/system-evaluation-2026-11-11): the family moved onto the shared mark recipe in inset.css and its own copy of the side, baseline, corner and text was removed. Values above, under Measurements.

## Motion pass, 2026-12-08

- Badge's remove gives under a pointer press as a small Button does (`give.css`; the glyph keeps its size), and its plate leaves on `quick` (docs/MOTION.md, "Hover plate"; docs/research/motion-2026-12-08).

## Review note, 2026-12-22 (reference badges)

- **What changed:** soft badges have no edge; a neutral soft badge's words are the text ink; Medium's words are 12 (were 11) in the same 18 plate; in dark, soft and color badges' words are the tone's vivid ink.
- **Why:** the owner pointed at the reference badges ("i like how … badges look, the colors, the size of the text"). Measured (captures/badge/chatkit--sizes-and-tones--rest--light-dark.json): its soft is a 13 to 16% tint with no edge, near-black neutral words, text at 12 in 20 and 14 in 22, and saturated words in dark. Area's heights, sides and icon insets already matched it scaled to type 13, so those did not move.
- **Affects:** every soft Badge in the app and in systems built on Area (the family status beside a title, table and card statuses). Medium no longer shares the mark text with Count, Tag and Kbd at 18. The Tags stroke group no longer reaches soft Badge.
- **Not changed:** icons stay 12 with a 2 gap (owner, 2026-11-01, 2026-10-11); Small (14) stays for dense rows though the reference has no such size; light tints stay on the Tone tint setting (a little paler than the reference's).

### Feedback log, 2026-12-22

- owner: "i like how openai chatgpt chatkit badges look, the colors, the size of the text" → sheet of reference, Area and a proposed row sent; owner: "Apply all four" → the four changes above. Measured after in the gallery at zoom 100%, light and dark: md 18 tall, 12/16 500, sides 6; soft edge transparent; neutral soft rgb(40) / rgb(238); dark success rgb(2 222 104), danger rgb(254 153 158), warning rgb(254 159 83).

### 2026-12-22 · Forced colours, one pass (SF-24)

- What stands on the system selection is HighlightText; colour that is the content keeps its paint with a CanvasText edge; a frame or line drawn as a fill comes back at one width; disabled is GrayText at full strength; invalid is a dashed CanvasText edge. The rules: docs/CONTRAST.md, "State and forced colors".

### 2026-12-22 · Text that cannot fit (SF-26)

- Text is cut or wrapped, never spilled: docs/DESIGN_SYSTEM.md, "Text that cannot fit".

### 2026-12-23 · Press roles, one dark edge (C-09, C-10, SF-13)

- A Badge link or button presses on its paint's own pressed step (`bg-mark-pressed`, `<tone>-surface-active`, `<tone>-solid-pressed`; Modern `bg-component-pressed`); it laid the hover wash over the hover fill.
- Modern takes `shadow-control-framed`: in dark a second line, the shadow's rim, stood outside its edge. Light is unchanged.
- An outline link's hover and press take 50% and 75% of the tone's tint in light: on the whole tint its vivid words measured 4.39 (danger), 4.46 (info) and 4.49 (discovery) to 1. Dark keeps the whole steps.
- The dismiss button's plates are the shared on-colour pair (`--_on-color-hover`, `--_on-color-pressed`), the same 12% and 20%.
- Audited after the 2026-12-22 pass and left: its words stand on the row's baseline in tables and text, so a 12 word's capitals centre 0.36 under a 13 word's (D-20); a bright dot beside words may dip under 3:1 on a hovered row, since the words carry the status, and a dot alone takes the text ink (C-20).

### 2026-12-23 · Tone edges follow Edge contrast (ST-15, D-08)

- A toned outline Badge's edge reads `<tone>-border`, which now scales with Edge contrast as the neutral edges do: unchanged at the default 4, gone at 0,
  twice as far from the ground at 8. It stayed at 1.4:1 at every setting while the neutral edge moved from 1.07 to 1.59.

### 2026-12-23 · `overColor` (K-11, D-51)

- The boolean for a painted ground is `overColor`; `onColor` read as a handler and stays as a deprecated alias. The class
  (`--on-color`) and the paint are unchanged.

### 2026-12-23 · Forced colours: the words hide no edge (S4-06)

- A `plain` badge has no edge: a transparent border is drawn in the text's colour there, so it takes the page's.
- The plate a browser puts behind forced text is a line tall and covered a small mark's top and bottom edge. The words name the system colours themselves and have no plate.

### 2026-12-27 · An avatar's letter fits its disc (ST-26)

- The letter is the smaller of the xs text and 0.7 of the disc, the side of the square a circle holds (1 / √2). It was the xs text at every size: 11 in a disc of 10 at sm and 14 at md, so a "W" (10.7) was wider than the sm disc. At type 13 it is 7 / 9.8 / 11 at sm / md / lg; at type 16, 11.2 / 14 / 14. lg keeps the xs text at every type but 14, where 12 becomes 11.2.

### 2026-12-27 · On a colored ground: the ring and the line (C5B-17, C5B-31)

- The focus ring of an `onColor` link and of its remove is the ground's own ink (6.39:1 on #0b57d0; the page's ring was 2.31:1).
- Its line steps from 20% to 80% of the ink under increased contrast (32% to 92% hovered).

### 2026-12-28 · Words centred exactly (P3-19)

- The capitals stand on the plate's centre, `(H − 1cap) / 2` above and below; they stood on a whole-pixel baseline (2026-11-07), up to 0.48 off centre over types 12 to 16 and the three densities, now within 0.02. At type 13: sm 0.10, md 0.28 and lg 0.39 off, now 0.02 at most. Heights, sides and the shared baseline of marks of one height are unchanged.
- The owner took the recommendation on 2026-12-28. Held by the behaviour `surfaces-rows` suite and `cap-centring.mjs`.

### 2026-12-28 · A small badge's avatar has no letter (RV-09)

- At sm the letter was 7 tall, under any size that reads. The avatar keeps its plate or its picture and the badge its width; md and lg keep the letter (9.8 and 11 at type 13). The avatar was already hidden from assistive tech, so the badge is named by its label as before. The owner took the recommendation on 2026-12-28. Held by the behaviour `surfaces-rows` suite.

## A gray link's words darken while pressed, 2026-12-28 (P3-12)

- A neutral `color` Badge that is a link or a button read 4.22:1 while pressed in light, under the 4.5 floor (5.27 at rest, 4.73
  hovered). While it is held its words take `fg-default`: 10.34:1. In dark they stay, at 5.32:1. The plate is unchanged, so the
  press still reads. This is the one place a Badge's words change with its state; hover never moves them.

### 2026-12-28 · A held link on a colored ground (RV2-02)

- The darker held words of P3-12 are for the gray tint alone. With `overColor` they turned near black on the color in light (white at rest, `fg-default` held, on #0b57d0); they keep the ground's ink now.
- The held plate over a color is 12% of the ink's opposite, as a key's on a colored solid; it was 12% of the ink, which takes white on a ground at 4.61:1 to under 4.5. The words now gain contrast while held, on any ground. Hover (the line alone) and rest are unchanged.
- Held by the behaviour `fit-rows` suite, six variants on four grounds, light and dark.

### 2026-12-30 · A Badge that is a link does not give (C7B-12)

- A Badge that is a link or a button shows a press by its fill alone and keeps its size: it stands in lines of text, where a word would move. Its remove is a small plate button and still gives. The owner took the recommendation. Nothing changed on screen.
