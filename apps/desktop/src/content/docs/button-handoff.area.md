# Button

One action a person can take. This document hands the design over: what it is, how it varies, when to use it and what was measured.

```area:facts
Status: In review
Owner: David Tee
Updated: 15 December 2026
Source: `packages/react/src/components/Button.tsx`
```

## The design

```area:frame
title: Button
meta: Solid, neutral
badge: In review
- label: Default
  demo: button/default
- label: Leading icon
  demo: button/with-icon
  meta: With a leading icon
- label: Loading
  demo: button/loading
  meta: Busy
- label: Disabled
  demo: button/disabled
  meta: Unavailable
```

## Sizes

Three sizes, one for each control height. A row of controls keeps one size.

```area:variations
- label: Small
  meta: 24
  demo: button/size-small
- label: Medium
  meta: 28
  demo: button/size-medium
- label: Large
  meta: 32
  demo: button/size-large
```

## Use

```area:do
- do: Give a group one solid action. The others are soft or ghost.
  demo: button/default
- dont: Don't disable an action without saying why. Keep it available and explain on press.
  demo: button/disabled
```

```area:note
tone: info
title: A link that looks like a button
When the action goes to another page, use **Link** with the button look, so it opens in a new tab and copies as an address.
```

## Emphasis

```area:bento
- span: 2
  title: Solid
  meta: The one main action
  demo: button/tone-neutral-variant-solid
- title: Soft
  demo: button/tone-neutral-variant-soft
- title: Ghost
  demo: button/tone-neutral-variant-ghost
- title: Tones
  value: 7
- title: Action
  color: action-solid
- span: 2
  title: Outline
  meta: A second action on a filled ground
  demo: button/tone-neutral-variant-outline
```

## Measured

| Density | Small | Medium | Large |
| --- | --- | --- | --- |
| Compact | 24 | 28 | 32 |
| Default | 28 | 32 | 40 |

```area:chart
title: Buttons on each screen
meta: Sample data
kind: bar
caption: A screen holds one solid button at most; ghost buttons carry the rest.
| Screen | Solid | Soft | Ghost |
| --- | --- | --- | --- |
| Home | 1 | 2 | 9 |
| Library | 1 | 4 | 14 |
| Settings | 0 | 6 | 4 |
| Chat | 1 | 3 | 7 |
```

```area:stats
- label: Variants
  value: 28
- label: Sizes
  value: 3
- label: Tones
  value: 7
  change: +1
  note: since the last version
```

## States

```area:diagram
title: A press
Rest -> Hover: Pointer over
Hover -> Pressed: Pointer down
Pressed -> Loading: Action starts
Loading -> Rest: Action ends
Rest -> Focused: Tab
Focused -> Pressed: Enter or Space
- id: Rest
  note: The fill and label as designed. Nothing moves.
- id: Hover
  note: The fill steps once. The label keeps its color.
- id: Pressed
  note: The fill steps again while the pointer is down.
- id: Loading
  note: A spinner takes the icon's place and the button stays its width.
- id: Focused
  note: The focus ring, outside the edge.
```

## Handing over

```area:steps
- label: Read the spec
  text: `docs/specs/button.md` holds every measured value and its source.
- label: Use the component
  text: Import `Button` from `@area/react`. Don't restyle it.
  status: current
- label: Check both themes
  text: Open the screen in light and in dark before it ships.
```

```tsx
import { Button } from "@area/react";

<Button tone="neutral" variant="solid">Action</Button>
```

```area:colors
- label: Fill
  token: neutral-solid
- label: Label
  token: fg-on-neutral
- label: Action
  token: action-solid
- label: Danger
  token: danger-solid
```
