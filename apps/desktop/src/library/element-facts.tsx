/**
 * What an element's page says under its stage, beyond its sub-elements (owner, 2026-12-08: "for each component and each
 * variant ... what information, documentation, props, token information, code information, and visual data can and
 * should be included below the full screen design part ... the layers tab should show the current component variant in
 * the context of other variants, or related components"). Every row comes from a source the system already keeps
 * (family-tabs.tsx): the manifest, the React props, the stylesheet, the spec and the Documentation entries. Nothing is
 * written here twice.
 *
 *   Layers   the variant the stage shows among its siblings on the same axis, then the components that sit nearest it
 *            (the Documentation entry's "use something else", else its folder's neighbours)
 *   Docs     a component's usage (purpose, what to use instead, do and don't, anatomy, states, keys, ARIA), its motion
 *            read off its stylesheet, then the files kept with it
 *   Info     what the stage shows now (the variant, its classes, its box), props, classes, state attributes, the
 *            tokens it reads with their values here, and its measurements
 *   Code     the shown variant's code, then every file that makes the component
 */
import { useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { Code } from "@area/react";
import SOURCES from "virtual:component-sources";
// @ts-expect-error — the documentation content is authored in JavaScript.
import { DOCUMENTATION } from "../content/documentation.mjs";
import { ApiTab, CodeTab, DataTable, DocumentationTab, FactTable, Section, stylesheetOf, type FamilyInfo } from "../family-tabs.tsx";
import { SpecsTab } from "../specs-tab.tsx";
import { Demo, familyInfo, familyName, familyTiles } from "../pages/components.tsx";
import { ElementCard, type DrawContext, type ElementItem } from "../element-kit.tsx";
import { SubGroup, type SubEntries, type SubEntry } from "../library-parts.tsx";
import { TileGrid } from "../tile.tsx";
import { element, folder, locationOf, parentOf } from "./catalog.ts";
import { go, itemOf } from "./store.ts";

/** The family a component element draws, as its tabs read it; nothing for any other kind. */
export function familyOfElement(id: string, item: ElementItem): FamilyInfo | undefined {
  return element(id)?.kind === "component" && typeof item.state.family === "string" ? familyInfo(item.state.family) : undefined;
}

const componentId = (slug: string) => `c-${slug}`;
const openFamily = (slug: string) => { if (element(componentId(slug))) go(locationOf(componentId(slug))); };

/* --- Layers ------------------------------------------------------------------------------------------------------- */

/** The variant the stage shows: the one picked, else the element's current one, else its first. */
export const shownVariant = (subs: SubEntries, shown: string | null): SubEntry | undefined =>
  subs.variants.find(entry => entry.id === shown) ?? subs.variants.find(entry => entry.current) ?? subs.variants[0];

/** The elements nearest this one: a component's documented alternatives first, then its folder's other elements. */
function relatedTo(id: string, family: FamilyInfo | undefined): string[] {
  const instead: Array<[string, string[], string]> = family ? DOCUMENTATION[family.slug]?.instead ?? [] : [];
  const named = instead.flatMap(([, slugs]) => slugs.map(componentId)).filter(other => element(other));
  const up = parentOf(id);
  const beside = up ? folder(up)?.elements ?? [] : [];
  return [...new Set([...named, ...beside])].filter(other => other !== id).slice(0, 12); /* pick: two rows of cards at the panel's widths */
}

export function LayersBody({ id, item, subs, shown, onShow, context }: { id: string; item: ElementItem; subs: SubEntries; shown: string | null; onShow: (id: string | null) => void; context: DrawContext }) {
  const family = familyOfElement(id, item);
  const now = shownVariant(subs, shown);
  // Its siblings: the variants in its group ("Sizes"). A variant alone in its group (Default, Pill) sits with the other
  // lone ones, as the Variants tab's first row; every other group is the Variants tab's.
  const groupSize = (group: string | undefined) => subs.variants.filter(entry => entry.group === group).length;
  const alone = !now?.group || groupSize(now.group) === 1;
  const hasGroups = subs.variants.some(entry => entry.group);
  const siblings = !hasGroups ? subs.variants : alone
    ? subs.variants.filter(entry => groupSize(entry.group) === 1).map(entry => entry.group && entry.group !== "Default" ? { ...entry, name: `${entry.group}: ${entry.name}` } : entry)
    : subs.variants.filter(entry => entry.group === now!.group);
  const related = useMemo(() => relatedTo(id, family), [id, family]);
  const documented = family ? new Set(((DOCUMENTATION[family.slug]?.instead ?? []) as Array<[string, string[], string]>).flatMap(([, slugs]) => slugs.map(componentId))) : new Set<string>();
  return (
    <section className="el-subs el-layers" aria-label="Layers">
      {siblings.length > 1 && now ? (
        <SubGroup title={alone || !now.group ? "Variants" : now.group} item={item} entries={siblings} context={context} marked={now.id} onShow={onShow} />
      ) : subs.variants.length > 1 ? null : <p className="el-subs__empty">It ships in one form.</p>}
      {related.length ? (
        <div className="el-subs__group" role="group" aria-label="Related">
          <p className="el-subs__group-name">Related {related.length}</p>
          <TileGrid span="wide" cards min={180}>
            {related.map(other => {
              const entry = itemOf(other);
              return entry ? (
                <div key={other} className="el-subs__card">
                  <ElementCard item={entry} context={context} detail={documented.has(other) ? "Use instead" : ""} opens whole onSelect={() => go(locationOf(other))} />
                </div>
              ) : null;
            })}
          </TileGrid>
        </div>
      ) : null}
    </section>
  );
}

/* --- Motion, read off the stylesheet ------------------------------------------------------------------------------ */

interface Rule { where: string; media: string[]; declarations: Array<[string, string]> }

/** A stylesheet's rules, flat: each rule's own selector, the at-rules around it and its declarations. */
function rulesOf(text: string): Rule[] {
  const css = text.replace(/\/\*[\s\S]*?\*\//g, "");
  const out: Rule[] = [];
  const walk = (from: number, to: number, where: string, media: string[]) => {
    const rule: Rule = { where, media, declarations: [] };
    let at = from;
    while (at < to) {
      const open = css.indexOf("{", at), end = css.indexOf(";", at);
      if (end >= 0 && end < to && (open < 0 || end < open)) {
        const [name, ...value] = css.slice(at, end).split(":");
        if (name?.trim() && value.length) rule.declarations.push([name.trim(), value.join(":").trim().replace(/\s+/g, " ")]);
        at = end + 1;
        continue;
      }
      if (open < 0 || open >= to) break;
      let depth = 1, close = open + 1;
      while (close < to && depth) { const char = css[close++]; if (char === "{") depth++; else if (char === "}") depth--; }
      const prelude = css.slice(at, open).trim().replace(/\s+/g, " ");
      if (prelude.startsWith("@")) walk(open + 1, close - 1, where, /^@(media|supports|starting-style)/.test(prelude) ? [...media, prelude] : media);
      else walk(open + 1, close - 1, prelude, media);
      at = close;
    }
    if (rule.declarations.length && where) out.push(rule);
  };
  walk(0, css.length, "", []);
  return out;
}

/** A value's parts at its top level: "a b(c d) e" by spaces, or by commas. */
function parts(value: string, by: "," | " "): string[] {
  const out: string[] = [];
  let depth = 0, from = 0;
  for (let at = 0; at <= value.length; at++) {
    const char = value[at];
    if (char === "(") depth++;
    else if (char === ")") depth--;
    else if (at === value.length || (!depth && char === by)) { const part = value.slice(from, at).trim(); if (part) out.push(part); from = at + 1; }
  }
  return out;
}

const isTime = (part: string) => /^(var\(--area-(duration|fade|hover|press)|var\(--_[\w-]*(duration|exit|delay|clock|time)|calc\(|[\d.]+m?s$)/.test(part);
const isCurve = (part: string) => /^(var\(--area-ease|var\(--_[\w-]*(ease|move|curve)|linear|cubic-bezier|steps)/.test(part);
const shortToken = (part: string) => part.match(/^var\((--area-|)([\w-]+)\)$/)?.[2]?.replace(/^(duration|ease)-/, "") ?? part;
/** The shared transition (emit/base.ts `--area-transition`), as its parts. */
const SHARED = "background-color var(--area-duration-quick) var(--area-ease-effects), border-color var(--area-duration-quick) var(--area-ease-effects), color var(--area-duration-quick) var(--area-ease-effects), box-shadow var(--area-duration-quick) var(--area-ease-effects), scale var(--area-duration-fast) var(--area-ease-out)";

interface Move { where: string; what: string; time: string; curve: string; note: string }

/** Each thing a stylesheet moves: where, which properties, on which clock and curve. */
function movesOf(text: string, block: string | undefined): Move[] {
  const moves: Move[] = [];
  for (const rule of rulesOf(text)) {
    const reduced = rule.media.some(query => query.includes("prefers-reduced-motion"));
    const note = reduced ? "Reduced motion" : rule.media.some(query => query.includes("starting-style")) ? "Entering" : "";
    // The first selector says where; the rest are the same rule on other hosts.
    const [first = "", ...more] = parts(rule.where, ",");
    const short = block ? first.replaceAll(`.${block}`, "&") : first;
    const where = more.length ? `${short} +${more.length}` : short;
    const get = (name: string) => rule.declarations.findLast(([key]) => key === name)?.[1];
    const shorthand = get("transition") ?? get("animation");
    if (shorthand && shorthand !== "none") {
      const groups = new Map<string, string[]>();
      for (const part of parts(shorthand.replace("var(--area-transition)", SHARED), ",")) {
        const words = parts(part, " ");
        const time = words.find(isTime) ?? "", curve = words.find(isCurve) ?? "";
        const what = words.find(word => !isTime(word) && !isCurve(word) && !/^(allow-discrete|infinite|both|forwards|normal)$/.test(word)) ?? "all";
        const key = `${time}|${curve}`;
        groups.set(key, [...(groups.get(key) ?? []), what]);
      }
      for (const [key, whats] of groups) {
        const [time = "", curve = ""] = key.split("|");
        moves.push({ where, what: whats.join(", "), time, curve, note });
      }
      continue;
    }
    if (shorthand === "none") { moves.push({ where, what: "Nothing", time: "", curve: "", note: note || "Lands at once" }); continue; }
    const time = get("transition-duration") ?? get("animation-duration"), curve = get("transition-timing-function") ?? get("animation-timing-function");
    if (time || curve) moves.push({ where, what: get("transition-property") ?? "The same properties", time: time ?? "", curve: curve ?? "", note: note || (/:hover|:active/.test(first) ? "Arriving" : "") });
  }
  return moves;
}

/** A clock as the stage's settings resolve it, in milliseconds ("fast, 140 ms"); the words alone where it can't be read. */
function useTimes(expressions: string[], key: string): Map<string, string> {
  const [times, setTimes] = useState(() => new Map<string, string>());
  useLayoutEffect(() => {
    const scope = document.querySelector<HTMLElement>("#library-element .el-stage") ?? document.body;
    const box = document.createElement("div");
    box.style.cssText = "position: absolute; visibility: hidden; pointer-events: none; inline-size: 0; block-size: 0; overflow: hidden";
    const probes = expressions.map(expression => {
      const probe = document.createElement("span");
      // A private clock (`--_overlay-duration`) is the component's own and has no value outside it.
      if (!expression.includes("--_")) probe.style.transitionDuration = parts(expression, ",")[0] ?? "";
      box.append(probe);
      return [expression, probe] as const;
    });
    scope.append(box);
    const next = new Map<string, string>();
    for (const [expression, probe] of probes) {
      const read = getComputedStyle(probe).transitionDuration.split(",")[0]!.trim();
      const ms = read.endsWith("ms") ? parseFloat(read) : parseFloat(read) * 1000;
      if (probe.style.transitionDuration && Number.isFinite(ms)) next.set(expression, `${Math.round(ms)} ms`);
    }
    box.remove();
    setTimes(next);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return times;
}

const muted = (text: string) => <span className="studio-muted">{text}</span>;

/** A component's motion: each transition and animation its stylesheet declares, with the clock's length at the stage's settings. */
export function MotionSection({ family }: { family: FamilyInfo }) {
  const sheet = stylesheetOf(family.slug, family.manifest?.block);
  const moves = useMemo(() => sheet ? movesOf(SOURCES.css[sheet]!, family.manifest?.block) : [], [sheet, family.manifest?.block]);
  const times = useTimes(useMemo(() => [...new Set(moves.map(move => move.time).filter(Boolean))], [moves]), family.slug);
  const clock = (move: Move): ReactNode => {
    if (!move.time) return muted("—");
    const names = parts(move.time, ",").map(shortToken).join(", ");
    return <>{names.length > 28 ? <Code>{names}</Code> : names}{times.get(move.time) && !/^[\d.]+m?s$/.test(names) ? <> {muted(times.get(move.time)!)}</> : null}</>;
  };
  return (
    <Section id="doc-motion" title="Motion" count={moves.length || undefined} lede="What moves, on which clock and curve, from its stylesheet. Times are at the stage's Speed.">
      {moves.length ? (
        <DataTable label="Motion" head={["Where", "What moves", "Clock", "Curve", ""]} fit={[2, 3, 4]}
          rows={moves.map(move => [
            <Code>{move.where}</Code>, move.what,
            clock(move), move.curve ? parts(move.curve, ",").map(shortToken).join(", ") : muted("—"), move.note ? muted(move.note) : null,
          ])} />
      ) : <p className="el-subs__empty">Nothing in its own stylesheet moves. The components it is built from keep their own motion.</p>}
    </Section>
  );
}

/* --- Docs --------------------------------------------------------------------------------------------------------- */

export function DocsBody({ family, files }: { family: FamilyInfo | undefined; files: ReactNode }) {
  if (!family) return <>{files}</>;
  return (
    <div className="el-facts">
      <DocumentationTab family={family} onOpenFamily={openFamily} familyName={familyName} />
      <div className="studio-sections"><MotionSection family={family} /></div>
      <div className="studio-sections"><Section id="doc-files" title="Files" lede="Guidelines, research, data and code kept with it. They travel with it to every agent.">{files}</Section></div>
    </div>
  );
}

/* --- Info --------------------------------------------------------------------------------------------------------- */

/** What the stage draws now, read off it: the shown variant, the classes on the component's root and its box. */
function OnStage({ family, variant, stamp }: { family: FamilyInfo; variant: SubEntry | undefined; stamp: unknown }) {
  const block = family.manifest?.block;
  const [read, setRead] = useState<{ classes: string[]; box: string } | null>(null);
  useLayoutEffect(() => {
    // After the stage's own paint (it follows a change by a frame, shown.tsx).
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => {
      const root = block ? document.querySelector<HTMLElement>(`#library-element .${block}`) : null;
      if (!root) { setRead(null); return; }
      // The stage may be zoomed: the box is the component's own CSS pixels.
      setRead({ classes: [...root.classList].filter(name => name.startsWith(block!)), box: `${Math.round(root.offsetWidth * 100) / 100} × ${Math.round(root.offsetHeight * 100) / 100}` });
    }));
    return () => cancelAnimationFrame(frame);
  }, [block, variant?.id, stamp]);
  return (
    <Section id="info-stage" title="On the stage" lede="The variant shown now, the classes on its root and its box.">
      <FactTable label="On the stage" rows={[
        variant ? ["Variant", variant.group && variant.group !== "Default" ? `${variant.group} / ${variant.name}` : variant.name] : null,
        read?.classes.length ? ["Classes", <span className="studio-doc__links">{read.classes.map(name => <Code key={name}>{`.${name}`}</Code>)}</span>] : null,
        read ? ["Box", <span className="studio-tabular">{read.box}</span>] : null,
      ]} />
    </Section>
  );
}

export function InfoBody({ family, variant, item }: { family: FamilyInfo; variant: SubEntry | undefined; item: ElementItem }) {
  const tiles = useMemo(() => [...familyTiles(family.slug)], [family.slug]);
  return (
    <div className="el-facts">
      <div className="studio-sections"><OnStage family={family} variant={variant} stamp={item.state} /></div>
      <ApiTab family={family} onOpenFamily={openFamily} familyName={familyName} />
      <SpecsTab family={family} tiles={tiles} renderDemo={demo => <Demo name={demo} />} />
    </div>
  );
}

/* --- Code --------------------------------------------------------------------------------------------------------- */

export function CodeBody({ family, usage }: { family: FamilyInfo | undefined; usage: ReactNode }) {
  if (!family) return <>{usage}</>;
  return (
    <div className="el-facts">
      <div className="studio-sections"><Section id="code-usage" title="Usage" lede="The variant on the stage, as you would write it.">{usage}</Section></div>
      <CodeTab family={family} />
    </div>
  );
}
