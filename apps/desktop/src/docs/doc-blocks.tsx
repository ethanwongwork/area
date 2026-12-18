/**
 * The document blocks (docs/research/doc-blocks-2026-12-15): what a design document, a handoff or a chat's reply is
 * composed from. Every block is a composition of Area's own components (GOVERNANCE.md, rung 3), on the Feed kit's and
 * the Chat kit's rules (PRODUCT_UI.md, "Type and rhythm in the kits"), so a document, a feed and a reply read as one.
 *
 *   Markdown     title, heading, text, list, quote, table (Table), code (Code block), picture, rule
 *   frame        one design in the boxed frame (Design card, `caption="head"`): a live component, a picture or a color,
 *                its versions in the head's dropdown
 *   do           frames side by side, each marked Do or Don't with its reason
 *   variations   small frames in a grid (Design card, `caption="stack"`)
 *   bento        cells on four columns, each a design, a number, a color or words; a cell may span
 *   chart        Chart in a card, its rows written as a table
 *   stats        numbers in cards (Card's value)
 *   facts        terms and values (Description list)
 *   note         a callout (Alert)
 *   diagram      boxes and arrows; choosing a box lights its arrows and shows its note
 *   steps        an ordered run (Timeline)
 *   colors       swatches (Design card, `kind="color"`)
 *
 * Two containers only: the boxed frame for a design, and Card for data. Both take the document's corner, inset and edge.
 */
import { Fragment, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Alert, Badge, Button, Card, CardDescription, CardHeader, CardTitle, CardValue, Chart, CodeBlock, DescriptionList, DescriptionListItem, DesignCard, Menu, MenuItem, Table, TableCell, TableHeaderCell, Timeline, TimelineItem, useToaster, type BadgeProps, type ChartKind } from "@area/react";
import { ArrowDownIcon, ArrowUpIcon, CheckIcon, ChevronDownIcon, CopyIcon, DismissIcon, MoonIcon, MoreHorizontalIcon, SunIcon } from "@area/icons";
import SNIPPETS from "virtual:demo-snippets";
import { DEMOS } from "../content/registry.tsx";
import { parse, type Block } from "../chat/markdown-parse.ts";
import { inline } from "../chat/markdown.tsx";
import { appScale } from "../app-scale.ts";
import { specimenScope } from "../specimen-scope.tsx";
import { CARD_SCOPE, FEED_CODE, FEED_TABLE } from "../tile.tsx";
import { Demo, familyTiles } from "../pages/components.tsx";
import { areaBlock, headingOf, imageOf, isDivider, type AreaBlock, type DocItem } from "./doc-parse.ts";

/* --- Shared ------------------------------------------------------------------------------------------------------- */

const TONES = new Set(["neutral", "info", "success", "warning", "caution", "danger", "discovery"]);
const toneOf = (value: string | undefined, fallback: BadgeProps["tone"] = "neutral") => (value && TONES.has(value) ? value : fallback) as BadgeProps["tone"];
/** "16/9", "3/2", "2.4" as a number. */
function ratioOf(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const [a, b] = value.split("/").map(part => Number(part.trim()));
  const ratio = b ? a! / b : a!;
  return Number.isFinite(ratio) && ratio > 0 ? ratio : fallback;
}
/** A color written as a token's name ("action-solid") or as any CSS color. */
const colorOf = (value: string) => /^[a-z][a-z0-9-]*$/.test(value) && !CSS.supports("color", value) ? `var(--area-${value})` : value;

/** How many cells a grid holds across: what the block says, else as many as it has, four at most, so a row of two or
 *  three fills the column rather than leaving empty tracks. Past four they wrap, as many as fit. */
const columnsOf = (block: AreaBlock) => Number(block.props.columns) || (block.items.length <= 4 ? Math.max(1, block.items.length) : "auto");

/** A design by reference: "button/size-small" (a family and its tile), "button" (its first tile) or a demo's own name. */
export function demoOf(ref: string | undefined): { demo: string; label: string } | null {
  if (!ref) return null;
  const [family, tile] = ref.split("/");
  const tiles = familyTiles(family!);
  const found = tile ? tiles.find(entry => entry.id === tile) : tiles[0];
  if (found) return { demo: found.demo, label: found.label };
  return ref in DEMOS ? { demo: ref, label: ref } : null;
}

/** What a frame, a cell or a variation holds: a live component, a picture, a color or words. */
type Held = { kind: "demo"; demo: string } | { kind: "image"; src: string; alt: string } | { kind: "color"; color: string } | { kind: "text"; text: string } | { kind: "missing"; ref: string } | { kind: "none" };
function heldOf(item: DocItem): Held {
  if (item.demo) { const found = demoOf(item.demo); return found ? { kind: "demo", demo: found.demo } : { kind: "missing", ref: item.demo }; }
  if (item.image) return { kind: "image", src: item.image, alt: item.alt ?? item.label ?? item.title ?? "" };
  if (item.color ?? item.token) return { kind: "color", color: colorOf((item.color ?? item.token)!) };
  if (item.text) return { kind: "text", text: item.text };
  return { kind: "none" };
}
function Held({ held }: { held: Held }) {
  switch (held.kind) {
    case "demo": return <Demo name={held.demo} />;
    case "image": return <img className="studio-doc__picture" src={held.src} alt={held.alt} />;
    case "text": return <p className="studio-doc__held-text">{inline(held.text)}</p>;
    case "missing": return <p className="studio-doc__missing">No design named {held.ref}</p>;
    default: return null;
  }
}

/** A status as its Badge: the tone from the word when the block gives none. */
const STATUS_TONE: Record<string, BadgeProps["tone"]> = { complete: "success", approved: "success", published: "success", "in review": "info", review: "info", draft: "neutral", "in progress": "warning", blocked: "danger", deprecated: "danger", new: "discovery" };
function StatusBadge({ label, tone }: { label: string | undefined; tone?: string }) {
  if (!label) return null;
  return <Badge variant="soft" size="sm" tone={toneOf(tone, STATUS_TONE[label.toLowerCase()] ?? "neutral")}>{label}</Badge>;
}

/* --- The boxed frame ---------------------------------------------------------------------------------------------- */

interface FrameProps {
  title?: string;
  meta?: string;
  badge?: ReactNode;
  /** The head's end: a dropdown, Copy, More. */
  end?: ReactNode;
  held: Held;
  /** The room's width over its height. */
  ratio: number;
  /** The frame's own light or dark, over the document's. */
  theme?: "light" | "dark";
  small?: boolean;
  label?: string;
  /** The name drawn with a mark before it (a verdict), in place of `title`. */
  titleNode?: ReactNode;
}

/** One design in Design card's boxed frame: the head (name, fact, status; controls at its end) over the room. A small
 *  frame stacks its name, fact and status under the room. The design is live: it takes the pointer and the keyboard. */
function Frame({ title, meta, badge, end, held, ratio, theme, small, label, titleNode }: FrameProps) {
  const scope = specimenScope();
  const fill = held.kind === "image" || held.kind === "color";
  return (
    <DesignCard {...CARD_SCOPE} className="studio-doc__frame" look="frame" ground="surface" room caption={small ? "stack" : "head"}
      kind={held.kind === "color" ? "color" : "part"} color={held.kind === "color" ? held.color : undefined} fill={fill} focus="whole"
      name={titleNode ?? title ?? null} detail={meta ?? null} actions={badge} controlsEnd={end} aria-label={label ?? title}
      style={{ "--area-design-card-ratio": ratio } as CSSProperties}
      designProps={{ ...scope, ...(theme ? { "data-area-theme": theme } : {}) } as Record<string, string | undefined>}
      {...(theme ? { "data-area-theme": theme } : {})}>
      <Held held={held} />
    </DesignCard>
  );
}

/** `area:frame`: a design with its name, fact and status. Rows are its versions, chosen in the head's dropdown. */
function FrameBlock({ block, source }: { block: AreaBlock; source: string }) {
  const { title, meta, badge, tone, caption } = block.props;
  const versions = block.items.length ? block.items : [block.props];
  const [at, setAt] = useState(0);
  const [theme, setTheme] = useState<"light" | "dark" | undefined>(block.props.theme === "dark" ? "dark" : block.props.theme === "light" ? "light" : undefined);
  const shown = versions[Math.min(at, versions.length - 1)]!;
  const held = heldOf(shown);
  const toast = useToaster();
  const code = held.kind === "demo" ? SNIPPETS[held.demo] : undefined;
  const copy = async (text: string, said: string) => { try { await navigator.clipboard.writeText(text); toast.show({ message: said }); } catch { toast.show({ message: "Could not copy", tone: "danger" }); } };
  const name = title ?? "Design";
  const end = (
    <>
      {versions.length > 1 ? (
        <Menu aria-label={`${name} version`}
          trigger={<Button size="sm" variant="ghost" tone="neutral" trailingIcon={<ChevronDownIcon />}>{shown.label ?? `Version ${at + 1}`}</Button>}>
          {versions.map((entry, index) => <MenuItem key={index} radio checked={index === at} onClick={() => setAt(index)}>{entry.label ?? `Version ${index + 1}`}</MenuItem>)}
        </Menu>
      ) : null}
      <Button size="sm" variant="ghost" tone="neutral" iconOnly icon={<CopyIcon />} aria-label={`Copy ${name}`} title={code ? "Copy code" : "Copy"} onClick={() => void copy(code ?? source, code ? "Code copied" : "Block copied")} />
      <Menu aria-label={`${name} actions`} tooltip="More" align="end"
        trigger={<Button size="sm" variant="ghost" tone="neutral" iconOnly icon={<MoreHorizontalIcon />} aria-label={`More for ${name}`} />}>
        <MenuItem icon={theme === "dark" ? <SunIcon /> : <MoonIcon />} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Light stage" : "Dark stage"}</MenuItem>
        <MenuItem icon={<CopyIcon />} onClick={() => void copy(source, "Block copied")}>Copy block</MenuItem>
      </Menu>
    </>
  );
  return (
    <figure className="studio-doc__figure">
      <Frame title={name} meta={shown.meta ?? meta} badge={<StatusBadge label={shown.badge ?? badge} tone={shown.tone ?? tone} />} end={end} held={held}
        ratio={ratioOf(shown.ratio ?? block.props.ratio, 5 / 2) /* pick: a control or a row with room around it in a 768 column (307 tall) */} theme={theme} />
      {caption ? <figcaption className="studio-doc__caption">{inline(caption)}</figcaption> : null}
    </figure>
  );
}

/** `area:do`: frames side by side, each marked Do or Don't, with why. */
function DoBlock({ block }: { block: AreaBlock }) {
  return (
    <div className="studio-doc__grid" data-columns="2">
      {block.items.map((item, index) => {
        const good = item.do !== undefined;
        return (
          <figure key={index} className="studio-doc__figure studio-doc__verdict" data-verdict={good ? "do" : "dont"}>
            <Frame held={heldOf(item)} ratio={ratioOf(item.ratio ?? block.props.ratio, 3 / 2)} label={good ? "Do" : "Don't"}
              titleNode={<span className="studio-doc__verdict-name"><span className="studio-doc__verdict-mark" aria-hidden="true">{good ? <CheckIcon /> : <DismissIcon />}</span>{good ? "Do" : "Don't"}</span>} />
            <figcaption className="studio-doc__reason">{inline(item.do ?? item.dont ?? "")}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}

/** `area:variations`: small frames in a grid, each with its name, fact and status under its room. */
function VariationsBlock({ block }: { block: AreaBlock }) {
  return (
    <div className="studio-doc__grid" data-columns={columnsOf(block)} role="list" aria-label={block.props.title ?? "Variations"}>
      {block.items.map((item, index) => (
        <div key={index} role="listitem" className="studio-doc__cell">
          <Frame small title={item.label ?? item.title} meta={item.meta} badge={<StatusBadge label={item.badge} tone={item.tone} />} held={heldOf(item)}
            ratio={ratioOf(item.ratio ?? block.props.ratio, 4 / 3)} theme={item.theme === "dark" ? "dark" : item.theme === "light" ? "light" : undefined} />
        </div>
      ))}
    </div>
  );
}

/** `area:colors`: swatches, a variation's frame painted with the color. */
function ColorsBlock({ block }: { block: AreaBlock }) {
  return (
    <div className="studio-doc__grid" data-columns={columnsOf(block)} data-size="sm" role="list" aria-label={block.props.title ?? "Colors"}>
      {block.items.map((item, index) => (
        <div key={index} role="listitem" className="studio-doc__cell">
          <Frame small title={item.label} meta={item.meta ?? item.token ?? item.color} held={heldOf(item)} ratio={ratioOf(block.props.ratio, 3 / 2)} />
        </div>
      ))}
    </div>
  );
}

/* --- Data --------------------------------------------------------------------------------------------------------- */

/** Card as the document's data frame. */
const DATA_CARD = { className: "studio-doc__card", ...CARD_SCOPE } as const;
const numberOf = (text: string) => { const value = Number(text.replace(/[,%$\s]/g, "")); return text.trim() && Number.isFinite(value) ? value : null; };

/** `reserve`: a card beside others that carry a change keeps the same lines, so every figure in the row sits at one height. */
function StatCard({ item, reserve }: { item: DocItem; reserve?: boolean }) {
  const change = item.change;
  const down = change?.trim().startsWith("-") || change?.trim().startsWith("−");
  return (
    <Card {...DATA_CARD}>
      <CardDescription>{item.label ?? item.title}</CardDescription>
      <CardValue>{item.value}</CardValue>
      {!change && !item.note && reserve ? (
        <CardDescription className="studio-doc__stat-note" aria-hidden="true" style={{ visibility: "hidden" }}><Badge variant="soft">0</Badge>{"\u00a0"}</CardDescription>
      ) : change || item.note ? (
        <CardDescription className="studio-doc__stat-note">
          {change ? <Badge variant="soft" tone={toneOf(item.tone, down ? "danger" : "success")} icon={down ? <ArrowDownIcon /> : <ArrowUpIcon />}>{change.replace(/^[+\-−]\s*/, "")}</Badge> : null}
          {item.note}
        </CardDescription>
      ) : null}
    </Card>
  );
}

/** `area:stats`: numbers in cards, as many across as fit. */
function StatsBlock({ block }: { block: AreaBlock }) {
  return <div className="studio-doc__grid" data-columns={columnsOf(block)} data-size="sm">{block.items.map((item, index) => <StatCard key={index} item={item} reserve={block.items.some(entry => entry.change || entry.note)} />)}</div>;
}

/** `area:chart`: its table's first column is x, each other column a series. */
function ChartBlock({ block }: { block: AreaBlock }) {
  const { title, caption } = block.props;
  const kind = (["bar", "line", "area", "donut"].includes(block.props.kind ?? "") ? block.props.kind : "bar") as ChartKind;
  const table = block.table;
  const data = useMemo(() => (table?.rows ?? []).map(row => Object.fromEntries(table!.head.map((name, column) => [name, column ? numberOf(row[column] ?? "") : row[0] ?? ""]))), [table]);
  if (!table || table.head.length < 2) return <p className="studio-doc__missing">A chart needs a table: a column of names, then a column for each series</p>;
  const series = table.head.slice(1).map(name => ({ key: name, label: name }));
  const size = (["sm", "md", "lg"].includes(block.props.size ?? "") ? block.props.size : "md") as "sm" | "md" | "lg";
  return (
    <figure className="studio-doc__figure">
      <Card {...DATA_CARD}>
        {title ? <CardHeader><CardTitle>{title}</CardTitle>{block.props.meta ? <CardDescription>{block.props.meta}</CardDescription> : null}</CardHeader> : null}
        <Chart kind={kind} data={data} series={series} x={table.head[0]!} label={title ?? "Chart"} size={size} stacked={block.props.stacked === "true" || block.props.stacked === "yes"} />
      </Card>
      {caption ? <figcaption className="studio-doc__caption">{inline(caption)}</figcaption> : null}
    </figure>
  );
}

/** `area:facts`: "Term: value" a line. A value that is a status word is drawn as its Badge. */
function FactsBlock({ block }: { block: AreaBlock }) {
  const rows = block.text.split("\n").map(line => line.match(/^([^:]+):\s*(.*)$/)).filter((match): match is RegExpMatchArray => Boolean(match));
  return (
    <DescriptionList className="studio-doc__facts" layout="columns">
      {rows.map(([, term, value], index) => (
        <DescriptionListItem key={index} term={term}>{STATUS_TONE[value!.toLowerCase()] ? <StatusBadge label={value} /> : inline(value!)}</DescriptionListItem>
      ))}
    </DescriptionList>
  );
}

/** `area:note`: a callout. */
function NoteBlock({ block }: { block: AreaBlock }) {
  return <Alert className="studio-doc__note" tone={toneOf(block.props.tone, "neutral") as "neutral"} layout="multiline" title={block.props.title}>{inline(block.text.replace(/\n/g, " "))}</Alert>;
}

/** `area:steps`: an ordered run, each step's words under its name. */
function StepsBlock({ block }: { block: AreaBlock }) {
  return (
    <Timeline className="studio-doc__steps" aria-label={block.props.title ?? "Steps"}>
      {block.items.map((item, index) => (
        <TimelineItem key={index} title={item.label ?? item.title} meta={item.meta} current={item.status === "current"}>{item.text ? inline(item.text) : null}</TimelineItem>
      ))}
    </Timeline>
  );
}

/** `area:bento`: cells on the document's columns. A cell holds a design (in the boxed frame), a number or words (in a
 *  card); `span` and `rows` make it wider or taller. */
function BentoBlock({ block }: { block: AreaBlock }) {
  return (
    <div className="studio-doc__bento" style={{ "--_columns": Number(block.props.columns) || 4 } as CSSProperties}>
      {block.items.map((item, index) => {
        const held = heldOf(item);
        const span = Math.max(1, Number(item.span) || 1), rows = Math.max(1, Number(item.rows) || 1);
        const place = { "--_span": span, "--_rows": rows } as CSSProperties;
        if (item.value !== undefined) return <div key={index} className="studio-doc__bento-cell" style={place}><StatCard item={{ ...item, label: item.title ?? item.label ?? "" }} /></div>;
        if (held.kind === "text" || held.kind === "none") return (
          <div key={index} className="studio-doc__bento-cell" style={place}>
            <Card {...DATA_CARD}>
              {item.title ? <CardTitle>{item.title}</CardTitle> : null}
              {item.text ? <CardDescription>{inline(item.text)}</CardDescription> : null}
            </Card>
          </div>
        );
        return (
          <div key={index} className="studio-doc__bento-cell studio-doc__bento-cell--frame" style={place}>
            <Frame small title={item.title ?? item.label} meta={item.meta ?? "\u00a0"} badge={<StatusBadge label={item.badge} tone={item.tone} />} held={held} ratio={1} />
          </div>
        );
      })}
    </div>
  );
}

/* --- Diagram ------------------------------------------------------------------------------------------------------ */

interface Line { from: string; to: string; d: string; label?: string; x: number; y: number }

/** `area:diagram`: boxes in ranks by their arrows (a box sits a rank past the furthest box that points at it), across a
 *  wide column and down a narrow one. Choosing a box lights its arrows and neighbours and shows its note. */
function DiagramBlock({ block }: { block: AreaBlock }) {
  const { title, caption } = block.props;
  const notes = useMemo(() => new Map(block.items.map(item => [item.id ?? item.label ?? "", item])), [block.items]);
  const ranks = useMemo(() => {
    const names: string[] = [];
    for (const edge of block.edges) for (const name of [edge.from, edge.to]) if (!names.includes(name)) names.push(name);
    for (const name of notes.keys()) if (name && !names.includes(name)) names.push(name);
    // An arrow back to a box already on the way here (a loop) does not push that box further: walking from each box in
    // the order written, such arrows are left out, then a box sits a rank past the furthest box that points at it.
    const forward: Array<[string, string]> = [];
    const state = new Map<string, "open" | "done">();
    const walk = (name: string) => {
      state.set(name, "open");
      for (const edge of block.edges) {
        if (edge.from !== name || edge.to === name || state.get(edge.to) === "open") continue;
        forward.push([edge.from, edge.to]);
        if (!state.has(edge.to)) walk(edge.to);
      }
      state.set(name, "done");
    };
    for (const name of names) if (!state.has(name)) walk(name);
    const rank = new Map(names.map(name => [name, 0]));
    for (let pass = 0; pass < names.length; pass++) {
      let moved = false;
      for (const [from, to] of forward) if (rank.get(from)! + 1 > rank.get(to)!) { rank.set(to, rank.get(from)! + 1); moved = true; }
      if (!moved) break;
    }
    const out: string[][] = [];
    for (const name of names) (out[rank.get(name)!] ??= []).push(name);
    return out.filter(Boolean);
  }, [block.edges, notes]);
  const [chosen, setChosen] = useState<string | null>(null);
  const plot = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const element = plot.current;
    if (!element) return;
    const measure = () => {
      const down = getComputedStyle(element).flexDirection === "column";
      const origin = element.getBoundingClientRect();
      // A box's place in the plot, whatever holds it.
      const box = (name: string) => {
        const rect = element.querySelector<HTMLElement>(`[data-node="${CSS.escape(name)}"]`)?.getBoundingClientRect();
        return rect ? { offsetLeft: rect.left - origin.left + element.scrollLeft, offsetTop: rect.top - origin.top + element.scrollTop, offsetWidth: rect.width, offsetHeight: rect.height } : null;
      };
      const next: Line[] = [];
      for (const edge of block.edges) {
        const a = box(edge.from), b = box(edge.to);
        if (!a || !b || edge.from === edge.to) continue;
        // An arrow against the reading direction (a loop back) leaves and arrives on the far sides.
        const back = down ? b.offsetTop < a.offsetTop : b.offsetLeft < a.offsetLeft;
        if (back) {
          const sx = down ? a.offsetLeft + a.offsetWidth : a.offsetLeft + a.offsetWidth / 2, sy = down ? a.offsetTop + a.offsetHeight / 2 : a.offsetTop + a.offsetHeight;
          const tx = down ? b.offsetLeft + b.offsetWidth + 5 : b.offsetLeft + b.offsetWidth / 2, ty = down ? b.offsetTop + b.offsetHeight / 2 : b.offsetTop + b.offsetHeight + 5;
          const sag = 28; /* pick: the loop's depth under the boxes */
          const d = down ? `M${sx},${sy} C${sx + sag},${sy} ${tx + sag},${ty} ${tx},${ty}` : `M${sx},${sy} C${sx},${sy + sag} ${tx},${ty + sag} ${tx},${ty}`;
          next.push({ from: edge.from, to: edge.to, d, label: edge.label, x: down ? Math.max(sx, tx) + sag * 0.75 : (sx + tx) / 2, y: down ? (sy + ty) / 2 : Math.max(sy, ty) + sag * 0.75 });
          continue;
        }
        const ax = down ? a.offsetLeft + a.offsetWidth / 2 : a.offsetLeft + a.offsetWidth, ay = down ? a.offsetTop + a.offsetHeight : a.offsetTop + a.offsetHeight / 2;
        const bx = down ? b.offsetLeft + b.offsetWidth / 2 : b.offsetLeft, by = down ? b.offsetTop : b.offsetTop + b.offsetHeight / 2;
        const HEAD = 5; /* pick: the arrow head's length, so the line ends at its base */
        const ex = down ? bx : bx - HEAD, ey = down ? by - HEAD : by;
        const mx = (ax + ex) / 2, my = (ay + ey) / 2;
        const d = down ? `M${ax},${ay} C${ax},${my} ${ex},${my} ${ex},${ey}` : `M${ax},${ay} C${mx},${ay} ${mx},${ey} ${ex},${ey}`;
        next.push({ from: edge.from, to: edge.to, d, label: edge.label, x: mx, y: my });
      }
      setLines(next);
      setSize({ width: element.clientWidth, height: element.clientHeight });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(element);
    return () => watch.disconnect();
  }, [block.edges, ranks]);
  const near = useMemo(() => {
    if (!chosen) return null;
    const set = new Set([chosen]);
    for (const edge of block.edges) { if (edge.from === chosen) set.add(edge.to); if (edge.to === chosen) set.add(edge.from); }
    return set;
  }, [chosen, block.edges]);
  const note = chosen ? notes.get(chosen) : undefined;
  const marker = `doc-arrow-${useMemo(() => Math.random().toString(36).slice(2, 8), [])}`;
  return (
    <figure className="studio-doc__figure">
      <Card {...DATA_CARD}>
        {title ? <CardHeader><CardTitle>{title}</CardTitle></CardHeader> : null}
        <div className="studio-doc__diagram" data-chosen={chosen ? "" : undefined}>
          <div ref={plot} className="studio-doc__diagram-plot">
            <svg className="studio-doc__diagram-lines" width={size.width} height={size.height} aria-hidden="true">
              <defs>
                <marker id={marker} viewBox="0 0 6 6" refX="1" refY="3" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0.5 L5,3 L0,5.5" fill="none" stroke="context-stroke" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" /></marker>
              </defs>
              {lines.map((line, index) => <path key={index} d={line.d} markerEnd={`url(#${marker})`} data-lit={chosen && (line.from === chosen || line.to === chosen) ? "" : undefined} />)}
            </svg>
            {ranks.map((rank, index) => (
              <div key={index} className="studio-doc__diagram-rank">
                {rank.map(name => {
                  const item = notes.get(name);
                  return (
                    <button key={name} type="button" className="studio-doc__node" data-node={name} data-tone={item?.tone && TONES.has(item.tone) ? item.tone : undefined}
                      data-dim={near && !near.has(name) ? "" : undefined} aria-pressed={chosen === name}
                      onClick={() => setChosen(chosen === name ? null : name)}>
                      {item?.label && item.id ? item.label : name}
                    </button>
                  );
                })}
              </div>
            ))}
            {lines.map((line, index) => line.label ? <span key={index} className="studio-doc__diagram-label" style={{ insetInlineStart: line.x, insetBlockStart: line.y }}>{line.label}</span> : null)}
          </div>
          {notes.size ? <p className="studio-doc__diagram-note" aria-live="polite">{note?.note ? <><strong>{chosen}</strong> {inline(note.note)}</> : "Choose a step to read about it"}</p> : null}
        </div>
      </Card>
      {caption ? <figcaption className="studio-doc__caption">{inline(caption)}</figcaption> : null}
    </figure>
  );
}

/* --- Markdown ----------------------------------------------------------------------------------------------------- */

/** A column of numbers is set as numbers (end-aligned, tabular). */
const numeric = (rows: string[][], column: number) => rows.length > 0 && rows.every(row => numberOf(row[column] ?? "") !== null);

function MarkdownBlock({ block }: { block: Block }) {
  switch (block.kind) {
    case "heading": {
      const level = Math.min(3, block.level);
      const H = `h${level}` as "h1";
      return <H className="studio-doc__heading" data-level={level}>{inline(block.text)}</H>;
    }
    case "paragraph": return <p className="studio-doc__text">{inline(block.text)}</p>;
    case "quote": return <blockquote className="studio-doc__quote">{inline(block.text)}</blockquote>;
    case "code": return <CodeBlock code={block.code} language={block.language === "text" ? undefined : block.language} lineNumbers={false} {...FEED_CODE} {...appScale()} />;
    case "table": {
      const numbers = block.head.map((_, column) => numeric(block.rows, column));
      return (
        <Table wrapperProps={FEED_TABLE} aria-label={block.head.join(", ")}>
          <thead><tr>{block.head.map((cell, column) => <TableHeaderCell key={column} numeric={numbers[column]}>{inline(cell)}</TableHeaderCell>)}</tr></thead>
          <tbody>{block.rows.map((row, r) => <tr key={r}>{block.head.map((_, column) => <TableCell key={column} numeric={numbers[column]} className={column && !numbers[column] ? "studio-muted" : undefined}>{inline(row[column] ?? "")}</TableCell>)}</tr>)}</tbody>
        </Table>
      );
    }
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List className="studio-doc__list">
          {block.items.map((item, index) => (
            <li key={index}>{inline(item.text)}{item.children.length ? <ul className="studio-doc__list">{item.children.map((child, c) => <li key={c}>{inline(child)}</li>)}</ul> : null}</li>
          ))}
        </List>
      );
    }
  }
}

/** One `area:` block. A name the kit does not draw shows as its source, so nothing written is lost. */
export function AreaBlockView({ block, source }: { block: AreaBlock; source: string }) {
  switch (block.name) {
    case "frame": return <FrameBlock block={block} source={source} />;
    case "do": return <DoBlock block={block} />;
    case "variations": return <VariationsBlock block={block} />;
    case "bento": return <BentoBlock block={block} />;
    case "chart": return <ChartBlock block={block} />;
    case "stats": return <StatsBlock block={block} />;
    case "facts": return <FactsBlock block={block} />;
    case "note": return <NoteBlock block={block} />;
    case "diagram": return <DiagramBlock block={block} />;
    case "steps": return <StepsBlock block={block} />;
    case "colors": return <ColorsBlock block={block} />;
    default: return <CodeBlock code={source} lineNumbers={false} {...FEED_CODE} {...appScale()} />;
  }
}

/** One chunk of a document, drawn. */
export function Chunk({ source }: { source: string }) {
  const area = areaBlock(source);
  if (area) return <AreaBlockView block={area} source={source} />;
  if (isDivider(source)) return <hr className="studio-doc__rule" />;
  const image = imageOf(source);
  if (image) return (
    <figure className="studio-doc__figure">
      <img className="studio-doc__image" src={image.src} alt={image.alt} />
      {image.caption ? <figcaption className="studio-doc__caption">{image.caption}</figcaption> : null}
    </figure>
  );
  return <>{parse(source).map((block, index) => <Fragment key={index}><MarkdownBlock block={block} /></Fragment>)}</>;
}

/** What a chunk is called in the editor. */
export function chunkName(source: string): string {
  const area = areaBlock(source);
  if (area) return ({ frame: "Frame", do: "Do and don't", variations: "Variations", bento: "Bento", chart: "Chart", stats: "Numbers", facts: "Facts", note: "Note", diagram: "Diagram", steps: "Steps", colors: "Colors" } as Record<string, string>)[area.name] ?? "Block";
  if (isDivider(source)) return "Rule";
  if (imageOf(source)) return "Picture";
  const heading = headingOf(source);
  if (heading) return heading.level === 1 ? "Title" : "Heading";
  const first = parse(source)[0]?.kind;
  return first === "table" ? "Table" : first === "code" ? "Code" : first === "list" ? "List" : first === "quote" ? "Quote" : "Text";
}
