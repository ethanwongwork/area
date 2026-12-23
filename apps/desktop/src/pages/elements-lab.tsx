/**
 * Labs › Elements (owner, 2026-11-23: "i think components, logos, icons, typography, color, etc should all have their own
 * container style, please look at utilizing the area feed kit and chat kit for reference, but see if there are ways to
 * align/create more consistent patterns for the different types of elements. maybe come up with a list of all the
 * different elements there can possibly be … build kits that contain all the possible containers"): every element kind
 * (src/element-kinds.ts) in its container (src/element-kit.tsx), one section a group, on the Feed kit's spacing.
 *
 * The page is its own key. It opens on the two rules every card follows (three sizes, nine contents), then every group's
 * kinds, each card named after its kind with its contents after the name, then the parts every element shares: its
 * sub-elements and its files. Choosing a card shows the kind's facts in the Inspector.
 *
 * Location: #labs/elements.
 */
import { useMemo, useState } from "react";
import { PanelSection, Segmented, Table, TableCell, TableHeaderCell } from "@area/react";
import type { CSSProperties } from "react";
import { useStudio, Workspace } from "../studio.tsx";
import { CanvasSection, FEED_TABLE, TileGrid } from "../tile.tsx";
import { Facts } from "../facts.tsx";
import { url, useLibrary, type Library } from "./imagery.tsx";
import { drawItem, ElementCard, ElementCells, ElementFigure, KIT_CELLS, KIT_ITEMS, shapeOf, type DrawContext, type ElementItem } from "../element-kit.tsx";
import { CONTENTS, GROUPS, KIND, KINDS, SOURCES, SUBS } from "../element-kinds.ts";
import { FileRows, SubStrip, type ElementFile, type SubEntries } from "../library-parts.tsx";
import type { SubId } from "../element-kinds.ts";

/** A card's least width: the feed's card grid (260), four across a wide Canvas. */
const CARD_MIN = 220; /* pick: four across the Canvas at 1440 with both panels */

const SIZES = [
  { id: "cell", name: "Cell", rule: "64 square, in a sheet, named on hover", kinds: KINDS.filter(kind => kind.size === "cell") },
  { id: "card", name: "Card", rule: "Square, on the card grid, the name under it", kinds: KINDS.filter(kind => kind.size === "card") },
  { id: "wide", name: "Wide", rule: "16:9 on the same columns, for windows, pages and video", kinds: KINDS.filter(kind => kind.size === "wide") },
] as const;

const BUTTON: ElementItem = { id: "kit-button", kind: "component", name: "Button", state: {} };
const BUTTON_SUBS: SubEntries = {
  variants: [{ id: "v-sm", name: "Small", state: { size: "sm" } }, { id: "v-md", name: "Medium", state: { size: "md" }, current: true }, { id: "v-lg", name: "Large", state: { size: "lg" } }],
  alternates: [{ id: "a-soft", name: "Soft", state: { variant: "soft" } }, { id: "a-outline", name: "Outline", state: { variant: "outline" } }],
  versions: [{ id: "h-2", name: "Today", state: {}, current: true }, { id: "h-1", name: "Yesterday", state: { variant: "soft", tone: "neutral" } }],
};
const BUTTON_FILES: readonly ElementFile[] = [
  { id: "f-1", kind: "guideline", name: "Button", meta: "Edited today" },
  { id: "f-2", kind: "research", name: "Measured", meta: "3 sources" },
  { id: "f-3", kind: "code", name: "Button.tsx", meta: "React" },
  { id: "f-4", kind: "data", name: "tokens.csv", meta: "12 rows" },
  { id: "f-5", kind: "instructions", name: "For agents", meta: "Edited yesterday" },
];

const NO_ITEMS: Library["items"] = [];

export function ElementsLabPage() {
  const { library } = useLibrary();
  const { theme } = useStudio();
  const items = library?.items ?? NO_ITEMS;
  const context = useMemo<DrawContext>(() => ({ image: index => items.length ? url(items[index % items.length]!.thumb) : undefined, theme }), [items, theme]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [cell, setCell] = useState<string | null>(null);
  const [tab, setTab] = useState<SubId>("variants");
  const [shown, setShown] = useState<string | null>(null);
  const chosenKind = chosen ? KIND.get(chosen.replace(/^kit-/, "")) : cell ? KIND.get(KIT_CELLS.find(item => item.id === cell)?.kind ?? "") : undefined;
  const contents = chosenKind ? CONTENTS.find(entry => entry.id === chosenKind.contents) : undefined;

  // The Library's three gallery views of every kind (library/gallery.tsx), to judge each kind's picture in each.
  const [view, setView] = useState<"grid" | "flow" | "plain">("grid");
  const card = (item: ElementItem) => {
    const contents = CONTENTS.find(entry => entry.id === KIND.get(item.kind)!.contents)!.name;
    const choose = () => { setChosen(item.id); setCell(null); };
    if (view === "grid") return <ElementCard key={item.id} item={item} context={context} detail={contents} selected={chosen === item.id} onSelect={choose} />;
    const ratio = shapeOf(item, context).ratio;
    if (view === "flow") return (
      <div key={item.id} className="lib-card" style={{ "--_r": ratio, "--area-design-card-ratio": ratio } as CSSProperties}>
        <div className="lib-card__hit"><ElementCard item={item} context={context} detail={contents} ratio={ratio} selected={chosen === item.id} onSelect={choose} /></div>
      </div>
    );
    return (
      <div key={item.id} className="lib-card lib-card--plain" style={{ "--_r": 5 / 4 } as CSSProperties}>
        <div className="lib-plain">
          <span className="lib-plain__slot"><span className="lib-plain__shape" data-type={shapeOf(item, context).type} style={{ "--_shape": ratio, "--area-design-card-ratio": ratio } as CSSProperties}><span className="lib-plain__figure"><ElementFigure item={item} context={context} /></span></span></span>
          <span className="lib-plain__name">{item.name}</span>
          <span className="lib-plain__fact">{drawItem(item, context).detail}</span>
          <button type="button" className="lib-plain__link" aria-label={item.name} aria-pressed={chosen === item.id} onClick={choose} />
        </div>
      </div>
    );
  };
  const grid = (items: ElementItem[]) => view === "grid"
    ? <TileGrid span="wide" cards min={CARD_MIN}>{items.map(card)}</TileGrid>
    : <div className="lib-grid">{items.map(card)}</div>;

  return (
    <Workspace
      canvasTitle="Elements"
      canvas={
        <div className="studio-sections studio-feed lib-gallery" data-mode={view} data-size="m" style={{ "--_cols": 5 } as CSSProperties}>
          <CanvasSection id="elements-views" title="Views">
            <Segmented size="sm" aria-label="View" value={view} onValueChange={next => setView(next as typeof view)}
              items={[{ value: "grid", label: "Grid" }, { value: "flow", label: "Flow" }, { value: "plain", label: "Plain" }]} />
          </CanvasSection>
          <CanvasSection id="elements-sizes" title="Sizes" count={SIZES.length}>
            <Table wrapperProps={FEED_TABLE} layout="fixed" aria-label="Sizes">
              <thead><tr><TableHeaderCell>Size</TableHeaderCell><TableHeaderCell>Rule</TableHeaderCell><TableHeaderCell>Kinds</TableHeaderCell></tr></thead>
              <tbody>{SIZES.map(size => (
                <tr key={size.id}><TableCell>{size.name}</TableCell><TableCell className="studio-muted">{size.rule}</TableCell><TableCell className="studio-muted">{size.kinds.map(kind => kind.name).join(", ")}</TableCell></tr>
              ))}</tbody>
            </Table>
          </CanvasSection>

          <CanvasSection id="elements-contents" title="Contents" count={CONTENTS.length}>
            <Table wrapperProps={FEED_TABLE} layout="fixed" aria-label="Contents">
              <thead><tr><TableHeaderCell>Contents</TableHeaderCell><TableHeaderCell>Rule</TableHeaderCell><TableHeaderCell>Placed by</TableHeaderCell><TableHeaderCell numeric fit>Kinds</TableHeaderCell></tr></thead>
              <tbody>{CONTENTS.map(entry => (
                <tr key={entry.id}><TableCell>{entry.name}</TableCell><TableCell className="studio-muted">{entry.rule}</TableCell><TableCell className="studio-muted">{entry.placed}</TableCell>
                  <TableCell numeric fit className="studio-muted">{KINDS.filter(kind => kind.contents === entry.id).length}</TableCell></tr>
              ))}</tbody>
            </Table>
          </CanvasSection>

          {GROUPS.map(group => {
            const kinds = KINDS.filter(kind => kind.group === group.id);
            const cards = KIT_ITEMS.filter(item => kinds.some(kind => kind.id === item.kind && kind.size === "card"));
            const wides = KIT_ITEMS.filter(item => kinds.some(kind => kind.id === item.kind && kind.size === "wide"));
            const cells = KIT_CELLS.filter(item => kinds.some(kind => kind.id === item.kind));
            return (
              <CanvasSection key={group.id} id={`elements-${group.id}`} title={group.name} count={kinds.length}>
                <div className="el-group">
                  {cards.length ? grid([...cards]) : null}
                  {wides.length ? grid([...wides]) : null}
                  {cells.length ? <ElementCells label={`${group.name} cells`} value={cell} onChoose={id => { setCell(id); setChosen(null); }} items={cells} context={context} /> : null}
                </div>
              </CanvasSection>
            );
          })}

          <CanvasSection id="elements-subs" title="Sub-elements" count={SUBS.length}>
            <SubStrip item={BUTTON} subs={BUTTON_SUBS} tab={tab} onTab={setTab} shown={shown} onShow={setShown} context={context} />
          </CanvasSection>

          <CanvasSection id="elements-files" title="Files" count={BUTTON_FILES.length}>
            <div className="studio-feed__column"><FileRows files={BUTTON_FILES} /></div>
          </CanvasSection>
        </div>
      }
      inspector={{
        design: (
          <PanelSection heading={chosenKind ? chosenKind.name : "Elements"}>
            {chosenKind && contents ? (
              <Facts label={chosenKind.name} note={contents.rule} items={[
                ["Group", GROUPS.find(group => group.id === chosenKind.group)!.name],
                ["Size", SIZES.find(size => size.id === chosenKind.size)!.name],
                ["Contents", contents.name],
                ["Placed by", contents.placed],
                ["Kept as", SOURCES[chosenKind.source]],
                ["Variants", chosenKind.variants.length ? chosenKind.variants.join(", ") : "None"],
              ]} />
            ) : (
              <Facts label="Elements" note="Every kind has one card: a frame, then its name and one fact. The kind sets only the size and what fills the frame." items={[
                ["Kinds", String(KINDS.length)], ["Groups", String(GROUPS.length)], ["Sizes", "Cell, Card, Wide"], ["Contents", String(CONTENTS.length)],
              ]} />
            )}
          </PanelSection>
        ),
      }}
    />
  );
}
