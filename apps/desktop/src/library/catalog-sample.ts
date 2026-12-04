/**
 * The Library's sample folders (docs/research/companion-layer-2026-11-22/library-plan.md): Project one, Campaign one,
 * References (saved inspiration, in boards) and Context (research, data, guidelines and instructions for agents). Plain
 * data, one `Catalog` a top folder; src/library/catalog.ts joins them with Area's folder (catalog-area.ts) under the
 * Library's root.
 *
 * Each folder is a believable working folder: what a project, a campaign, a board and an agent's context hold. Every
 * document has a `load` that answers its short text, so it opens in the element's reader.
 *
 * Ids are prefixed by their folder (`p1.`, `c1.`, `ref.`, `ctx.`) so they never meet an id in Area's catalog. Ids that
 * existed before stay, so what the owner kept, changed or opened still finds them.
 *
 * Project one's Explorations hold the elements with alternates, versions and files (Button, Logo, Blue 500, App icon,
 * Hero): they show alternates, versions and Add to system.
 *
 * `state.image` names a picture of the saved references (pages/imagery.tsx) for a photo kind; the element kit draws a
 * kind's own picture until it reads it.
 */
import type { ElementState } from "../element-kit.tsx";
import type { Catalog, LibraryElement, LibraryFile } from "./model.ts";

/** A file with its text: it opens in the reader. */
const doc = (id: string, kind: string, name: string, meta: string, text: string, language = "markdown"): LibraryFile =>
  ({ id, kind, name, meta, language, load: () => Promise.resolve(text) });
const el = (id: string, kind: string, name: string, state: ElementState = {}, extra: Partial<LibraryElement> = {}): LibraryElement =>
  ({ id, kind, name, state, files: [], ...extra });
/** A document element: its card draws its kind, its file holds its words. */
const paper = (id: string, kind: string, name: string, meta: string, text: string, state: ElementState = {}, language?: string) =>
  el(id, kind, name, state, { files: [doc(`${id}:text`, FILE_KIND[kind] ?? kind, name, meta, text, language)] });
/** The file kind of a words element's text (element-kinds.ts file kinds). */
const FILE_KIND: Record<string, string> = { voice: "guideline", copy: "data" };

/* --- Project one ------------------------------------------------------------------------------------------------- */

const BRIEF = `# Brief

## Goal
Help a team find what changed in its work this week, without opening every page.

## Who it is for
Teams of three to twelve people who share one workspace.

## What done looks like
- The workspace opens on what changed since the last visit.
- Analytics shows the same numbers the weekly review uses.
- Sign up takes three screens or fewer.

## Out of scope
Billing, and anything that needs an admin.`;

const INTERVIEWS = `# Interview notes

Six interviews, 30 minutes each, with people who run a weekly review.

## What we heard
- "I open six pages before the meeting to see what moved." (4 of 6)
- Numbers are copied by hand into a slide. (5 of 6)
- People trust a number more when they can see where it came from. (3 of 6)

## What we will try
1. A "since you were last here" list at the top of the workspace.
2. A link from every number to its source.`;

const PRINCIPLES = `# Principles

1. Show what changed first.
2. One number, one source.
3. Fewer screens: a step that asks nothing is cut.`;

export const PROJECT: Catalog = {
  root: "project",
  folders: [
    { id: "project", name: "Project one", kind: "project", folders: ["p1.screens", "p1.flows", "p1.explorations"],
      elements: ["p1.brief", "p1.research", "p1.principles"],
      files: [doc("p1.brief-file", "brief", "Brief", "Ready", BRIEF), doc("p1.interviews", "research", "Interviews", "6 notes", INTERVIEWS)] },
    { id: "p1.screens", name: "Screens", kind: "folder", folders: [],
      elements: ["p1.workspace", "p1.analytics", "p1.template", "p1.docs", "p1.chat", "p1.today", "p1.email", "p1.slide"], files: [] },
    { id: "p1.flows", name: "Flows", kind: "folder", folders: [], elements: ["p1.sign-up", "p1.invite", "p1.review"], files: [] },
    { id: "p1.explorations", name: "Explorations", kind: "folder", folders: [], elements: ["p1.button", "p1.logo", "p1.blue", "p1.app-icon", "p1.hero"], files: [] },
  ],
  elements: [
    paper("p1.brief", "brief", "Brief", "Ready", BRIEF),
    paper("p1.research", "research", "Interview notes", "6 notes", INTERVIEWS),
    paper("p1.principles", "guideline", "Principles", "3 rules", PRINCIPLES, { body: "Show what changed first. One number, one source. Fewer screens: a step that asks nothing is cut." }),
    el("p1.workspace", "screen", "Workspace", { screen: "workspace" }, { alternates: [{ name: "Settings", state: { screen: "settings" } }], keywords: ["home", "desktop"] }),
    el("p1.analytics", "page", "Analytics", { screen: "analytics" }, { keywords: ["dashboard", "numbers"] }),
    el("p1.template", "template", "Settings", { screen: "settings" }),
    el("p1.docs", "screen", "Documents", { pattern: "product-docs" }),
    el("p1.chat", "screen", "Chat", { pattern: "product-chat" }),
    el("p1.today", "phone", "Today", { pattern: "mobile" }, { keywords: ["mobile", "phone"] }),
    el("p1.email", "email", "Weekly email"),
    el("p1.slide", "slide", "Title slide", { title: "Weekly review", text: "What changed, and what to do next" }),
    el("p1.sign-up", "flow", "Sign up", {}, { files: [doc("p1.sign-up:steps", "guideline", "Steps", "3 screens", "# Sign up\n\n1. Name and email.\n2. Make a workspace.\n3. Invite the team (can be skipped).")] }),
    el("p1.invite", "flow", "Invite the team"),
    el("p1.review", "flow", "Weekly review"),
    el("p1.button", "component", "Button", { variant: "solid", tone: "action", size: "md", label: "Button" }, {
      alternates: [{ name: "Soft", state: { variant: "soft" } }, { name: "Outline", state: { variant: "outline", tone: "neutral" } }],
      past: [{ name: "Last week", state: { variant: "soft", tone: "neutral" } }],
      files: [
        doc("p1.button.g", "guideline", "Button", "Edited today", "# Button\n\nUse one solid button for the main action of a page. Name it with a verb: \"Add page\", not \"OK\"."),
        doc("p1.button.r", "research", "Measured", "3 sources", "# Measured\n\n| Part | Value |\n|---|---|\n| Height | 32 |\n| Corner | 10 |\n| Label | 13 / 18 |"),
        doc("p1.button.c", "code", "Button.tsx", "React", "import { Button } from \"@area/react\";\n\nexport function Example() {\n  return <Button>Button</Button>;\n}", "tsx"),
        doc("p1.button.d", "data", "tokens.csv", "12 rows", "token,value\ncontrol-md,32\nradius-control,10\ntext-base-size,13", "text"),
        doc("p1.button.i", "instructions", "For agents", "Edited yesterday", "# For agents\n\nWhen you change Button, check Input and Select at every size. Keep labels in sentence case."),
      ],
    }),
    el("p1.logo", "logo", "Logo", { layout: "lockup", tone: "ink" }, {
      alternates: [{ name: "In blue", state: { tone: "action" } }],
      past: [{ name: "October", state: { layout: "wordmark" } }],
      files: [doc("p1.logo.g", "guideline", "Clear space", "Edited today", "# Clear space\n\nKeep the mark's own height clear on every side."),
        doc("p1.logo.i", "instructions", "For agents", "Never stretch the mark", "# For agents\n\nNever stretch the mark. Use the lockup on light grounds and the mark alone under 24 px.")],
    }),
    el("p1.blue", "color", "Blue 500", { hue: "blue", level: "500" }, {
      alternates: [{ name: "Brighter", state: { level: "400" } }], past: [{ name: "Last week", state: { level: "600" } }],
      files: [doc("p1.blue.g", "guideline", "Using blue", "Edited today", "# Using blue\n\nBlue marks the one action a person is most likely to take. Never use it for text longer than a link.")],
    }),
    el("p1.app-icon", "app-icon", "App icon", { hue: "blue", corner: "22" }, { alternates: [{ name: "Squarer", state: { corner: "12" } }] }),
    el("p1.hero", "gradient", "Hero", { from: "blue", to: "violet", angle: "135" }, { alternates: [{ name: "Warm", state: { from: "orange", to: "pink" } }] }),
  ],
};

/* --- Campaign one ------------------------------------------------------------------------------------------------ */

const CAMPAIGN_BRIEF = `# Brief

## Message
Everything your team made this year, in one place.

## Where it runs
Posters in two sizes, social posts and stories, one web banner, a short clip.

## Dates
Posters print on the 1st; social runs for two weeks after.

## Must have
The logo on every piece, the headline in the display face, one photo a piece.`;

const HEADLINES = `# Headlines

- Everything your team made, in one place.
- Find it again in a second.
- Your work, your references, your rules.`;

export const CAMPAIGN: Catalog = {
  root: "campaign",
  folders: [
    { id: "campaign", name: "Campaign one", kind: "campaign", folders: [],
      elements: ["c1.poster", "c1.poster-tall", "c1.social", "c1.story", "c1.banner", "c1.mockup", "c1.card", "c1.clip", "c1.headlines", "c1.brief"],
      files: [doc("c1.brief-file", "brief", "Brief", "Ready", CAMPAIGN_BRIEF)] },
  ],
  elements: [
    el("c1.poster", "poster", "Poster", { image: "14" }),
    el("c1.poster-tall", "poster", "Poster, tall", { image: "41" }),
    el("c1.social", "social", "Social post", { image: "15" }),
    el("c1.story", "social", "Story", { image: "52" }),
    el("c1.banner", "ad", "Banner", { image: "16" }),
    el("c1.mockup", "mockup", "Mockup", { image: "17" }),
    el("c1.card", "print", "Business card"),
    el("c1.clip", "video", "Clip", { image: "13" }),
    paper("c1.headlines", "copy", "Headlines", "3 lines", HEADLINES),
    paper("c1.brief", "brief", "Brief", "Ready", CAMPAIGN_BRIEF),
  ],
};

/* --- References -------------------------------------------------------------------------------------------------- */

const REFERENCE_IDS = [0, 1, 2, 3, 4, 5].map(index => `ref.${index + 1}`);
/** Pictures of the saved references, one a photo. */
const REFERENCE_IMAGES = ["7", "23", "31", "38", "47", "60"];

export const REFERENCES: Catalog = {
  root: "references",
  folders: [
    { id: "references", name: "References", kind: "board", folders: ["ref.photography", "ref.type", "ref.color", "ref.screens"], elements: ["ref.website"],
      files: [doc("ref.why", "guideline", "Why these", "Edited today", "# Why these\n\nWarm light, plain type, a lot of room. Each board holds what a piece of the work should feel like.")] },
    { id: "ref.photography", name: "Photography", kind: "board", folders: [], elements: REFERENCE_IDS, files: [] },
    { id: "ref.type", name: "Type", kind: "board", folders: [], elements: ["ref.serif", "ref.grotesk", "ref.headline", "ref.ampersand"], files: [] },
    { id: "ref.color", name: "Color", kind: "board", folders: [], elements: ["ref.warm", "ref.dusk", "ref.teal", "ref.series"], files: [] },
    { id: "ref.screens", name: "Screens", kind: "board", folders: [], elements: ["ref.dashboard", "ref.booking", "ref.finance", "ref.music"], files: [] },
  ],
  elements: [
    ...REFERENCE_IDS.map((id, index) => el(id, "photo", `Reference ${index + 1}`, { image: REFERENCE_IMAGES[index]! }, { keywords: ["photo", "picture"] })),
    el("ref.website", "link", "Website"),
    el("ref.serif", "typeface", "Display serif", { face: "instrument-serif", sample: "Aa" }, { keywords: ["type", "serif"] }),
    el("ref.grotesk", "typeface", "Grotesk", { face: "space-grotesk", sample: "Ag" }, { keywords: ["type", "sans"] }),
    el("ref.headline", "type-style", "Headline", { text: "Everything in one place" }),
    el("ref.ampersand", "glyph", "Ampersand", { char: "&", face: "fraunces" }),
    el("ref.warm", "gradient", "Warm light", { from: "orange", to: "pink", angle: "45" }),
    el("ref.dusk", "gradient", "Dusk", { from: "violet", to: "blue", angle: "180" }),
    el("ref.teal", "ramp", "Teal", { hue: "teal" }),
    el("ref.series", "palette", "Chart colors", { set: "series" }),
    el("ref.dashboard", "screen", "Dashboard", { pattern: "analytics" }),
    el("ref.booking", "screen", "Document workspace", { pattern: "product-docs" }),
    el("ref.finance", "illustration", "Finance home", { section: "phones", item: "finance" }),
    el("ref.music", "illustration", "Music card", { section: "vignettes", item: "music" }),
  ],
};

/* --- Context ----------------------------------------------------------------------------------------------------- */

const VOICE = `# Voice

- Name an action with a verb.
- Use the shortest word that is right.
- Say what happened, then what to do.
- Sentence case everywhere. No exclamation marks.`;

const BUTTON_GUIDE = `# Button

Use one solid button for the main action of a surface. Others are soft or ghost.

- Name the action with a verb and its object: "Add page".
- Keep one primary action a group, last in reading order.
- Never disable a button for a reason the person can fix: say what is missing.`;

const MEASURED = `# Measured

Three products, measured at true size.

| Part | One | Two | Three |
|---|---|---|---|
| Height | 32 | 32 | 28 |
| Corner | 8 | 10 | 6 |
| Label | 13 / 18 | 14 / 20 | 13 / 16 |

Area uses 32, 10 and 13 / 18.`;

const TOKENS = `token,value,use
space-4,4,icon to label
space-8,8,controls in a row
space-12,12,cards in a feed
space-16,16,frame inset
radius-control,10,buttons and fields
radius-card,16,cards and frames`;

const FOR_AGENTS = `# For agents

Read this before you change anything.

1. Build from @area/react and the tokens. Never write a color or a length that is not a token.
2. Check light and dark, and type 12 and 16.
3. Copy follows the voice: sentence case, a verb on every button.
4. When you are unsure, write the question in the brief instead of guessing.`;

const CONTEXT_BRIEF = `# Brief

- Change: corner 10 to 16 on cards
- Applies to: Card, Asset card, Dialog
- Check: light and dark, Compact and Comfortable
- Not: buttons and fields keep 10`;

const USAGE = `week,people,pages opened,searches
1,214,3120,402
2,231,3384,451
3,248,3602,497
4,262,3911,530`;

const ACCESSIBILITY = `# Accessibility

- Text and icons meet 4.5:1 on their ground; large titles 3:1.
- Every control is reachable by keyboard, with a visible focus ring.
- Targets are at least 24 by 24.
- Motion follows Reduce motion.`;

const REVIEW = `# Review checklist

Before you hand work back:

- [ ] It opens and works in light and dark.
- [ ] Nothing changed outside what the brief names.
- [ ] Every new word follows the voice.
- [ ] The checks pass: types, styles, tests.`;

export const CONTEXT: Catalog = {
  root: "context",
  folders: [
    { id: "context", name: "Context", kind: "context", folders: [],
      elements: ["ctx.for-agents", "ctx.review", "ctx.brief", "ctx.voice", "ctx.button-guide", "ctx.accessibility", "ctx.measured", "ctx.interviews", "ctx.tokens", "ctx.usage"],
      files: [doc("ctx.voice-file", "guideline", "Voice", "Edited today", VOICE), doc("ctx.read-first", "instructions", "For agents", "Read first", FOR_AGENTS)] },
  ],
  elements: [
    paper("ctx.for-agents", "instructions", "For agents", "Read first", FOR_AGENTS),
    paper("ctx.review", "instructions", "Review checklist", "4 checks", REVIEW),
    paper("ctx.brief", "brief", "Brief", "Ready", CONTEXT_BRIEF),
    paper("ctx.voice", "voice", "Voice", "4 rules", VOICE),
    paper("ctx.button-guide", "guideline", "Button", "Edited today", BUTTON_GUIDE, { body: "Use one solid button for the main action of a surface. Name the action with a verb and its object." }),
    paper("ctx.accessibility", "guideline", "Accessibility", "4 rules", ACCESSIBILITY, { body: "Text meets 4.5:1 on its ground. Every control is reachable by keyboard, with a visible focus ring." }),
    paper("ctx.measured", "research", "Measured", "3 sources", MEASURED),
    paper("ctx.interviews", "research", "Interview notes", "6 notes", INTERVIEWS),
    paper("ctx.tokens", "data", "tokens.csv", "6 rows", TOKENS, {}, "text"),
    paper("ctx.usage", "data", "usage.csv", "4 weeks", USAGE, {}, "text"),
  ],
};

/** The sample folders, in the tree's order after Area. */
export const SAMPLES: readonly Catalog[] = [PROJECT, CAMPAIGN, REFERENCES, CONTEXT];
