/**
 * Icons: the categories in the Sidebar, every Area icon on the Canvas as one wall in the curated order, or grouped by
 * category or status (filtered by the Titlebar search, which also reads each icon's keywords and its names in other
 * libraries), drawn in the style and at the size the Canvas's header sets. The Inspector shows the chosen
 * icon (its drawing, Copy SVG, Download, Copy name and import, its facts and search words from
 * @area/icons/meta), else the Sidebar's category, else the set. Icons, categories and batches come from
 * @area/icons; the SVG export and CopyButton are ../copy.tsx.
 *
 * A double-click or Enter opens the icon in the design viewer (src/design-viewer.tsx, 2026-10-31) on its 16 grid: fitted
 * up to 2400%, zoomed to 6400% with a pixel grid from 800%, in Light, Dark or both, ← and → stepping through the wall.
 * Its place is #system/<system>/icons/<category, or all>/<icon>.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactElement } from "react";
import { Button, Code, CopyButton as AreaCopyButton, Count, EmptyState, PanelSection, Segmented, Select, Table, TableCell, TableLink } from "@area/react";
import { batches as ICON_BATCHES, categories as ICON_CATEGORIES, icons as ICON_META } from "@area/icons/meta";
import * as APPROVED from "@area/icons";
import * as IN_REVIEW from "@area/icons/review";
import { CheckIcon, CopyIcon, DownloadIcon, StarFilledIcon, StarIcon } from "@area/icons";
import { CopyButton, standaloneSvg } from "../copy.tsx";
import { GlyphCell, GlyphGrid, GlyphSheet } from "../glyph-sheet.tsx";
import { SidebarList, SidebarTree, useStudio, Workspace } from "../studio.tsx";
import { hrefOf } from "../places.ts";
import { Specimen } from "../specimen-scope.tsx";
import { CanvasSection, FEED_TABLE, StatusBadge, Tile, TileGrid } from "../tile.tsx";
import { useFeedLayout, useViewOption, ViewControls, ViewFilter, ViewLead, ViewSwitch, type ViewMode } from "../view-controls.tsx";
import { CanvasSettings } from "../canvas-settings.tsx";
import { useDesignViewer } from "../design-viewer.tsx";
import { openDesign, useCardArrival } from "../morph.ts";
import { Facts } from "../facts.tsx";
import { CodeWell, Preview, Selection } from "../inspector.tsx";
import { matches } from "../search.ts";
import { sentenceName } from "../names.ts";
import { readStored, writeStored } from "../storage.ts";
import { ArrangeMenu, groupBy, PinButton, PinMenu, sortBy, useArrangement, usePins } from "../organize.tsx";

type Mode = "outline" | "filled";
type IconComponent = (props: APPROVED.IconProps) => ReactElement;
/** One icon as the page draws it: its record in @area/icons/meta and its two components (approved icons from the
 *  main entry, the rest from @area/icons/review). */
type Entry = (typeof ICON_META)[number] & { Icon: IconComponent; Filled: IconComponent };
const COMPONENTS: Record<string, IconComponent> = { ...IN_REVIEW, ...APPROVED } as unknown as Record<string, IconComponent>;
const BY_NAME = new Map<string, Entry>(ICON_META.map(meta => [meta.name, { ...meta, Icon: COMPONENTS[meta.component]!, Filled: COMPONENTS[meta.filledComponent]! }]));
const CATEGORY_OF = new Map(ICON_CATEGORIES.flatMap(category => category.icons.map(name => [name, category] as const)));
const BATCH_TITLE = new Map(ICON_BATCHES.map(batch => [batch.id, batch.title]));
/** An icon's review status, from its batch (a variant shares its base icon's); none when it was never put in one. */
const statusOf = (name: string) => { const entry = BY_NAME.get(name); return entry?.batch ? entry.status : undefined; };
/** An icon's review status as every status reads (tile.tsx `STATUS`): done when approved, else in review. */
const IconStatus = ({ name }: { name: string }) => statusOf(name) === "approved"
  ? <StatusBadge size="sm" status="published">Live</StatusBadge>
  : <StatusBadge size="sm" status="review">Review</StatusBadge>;
/* The package's record of each icon: its export names, and the names that draw the same icon. */
const META = new Map(ICON_META.map(entry => [entry.name, entry]));
const ALIASES = new Map<string, string[]>();
for (const entry of ICON_META) if (entry.aliasOf) ALIASES.set(entry.aliasOf, [...(ALIASES.get(entry.aliasOf) ?? []), entry.name]);
/** What the search reads besides the name: the icon's keywords and its names in other libraries. */
const searchWords = (name: string) => {
  const meta = META.get(name);
  return meta ? [...meta.keywords, ...Object.values(meta.names ?? {}).map(other => other.replaceAll("_", " "))] : [];
};
const LIBRARIES = [["lucide", "Lucide"], ["phosphor", "Phosphor"], ["fluent", "Fluent"], ["material", "Material"]] as const;
/** The import line: approved icons are in the main entry, the rest in @area/icons/review. */
const importLine = (name: string, style: "outline" | "filled") => {
  const meta = META.get(name);
  if (!meta) return undefined;
  return `import { ${style === "filled" ? meta.filledComponent : meta.component} } from "@area/icons${meta.status === "approved" ? "" : "/review"}";`;
};

/* Sort and group (src/organize.tsx). The default is one wall of every icon, ungrouped, in the curated order (each
   category's icons together, in the order it lists them), as Cursor's icon gallery (owner, 2026-10-23: "i kinda want
   icons to be organized in just a wall of icons, as the main gallery view. sorting by category can be another view").
   Group by Category gives each category its own titled sheet. */
const SORTS = [{ value: "category", label: "Category order" }, { value: "name", label: "Name" }] as const;
const GROUPS = [{ value: "none", label: "None" }, { value: "category", label: "Category" }, { value: "status", label: "Status" }] as const;
type Sort = (typeof SORTS)[number]["value"];
type Group = (typeof GROUPS)[number]["value"];
const ORDER = new Map(ICON_CATEGORIES.flatMap(category => category.icons).map((name, index) => [name, index] as const));
const STATUS_LABEL = (name: string) => statusOf(name) === "approved" ? "Live" : statusOf(name) === "review" ? "Review" : "New";

/* Sizes: the grid from Area's 12 floor to 32 in steps of 4, chosen in the Canvas's header; the preview
   at the icon browser's 128, the hover window's at 96 (three quarters of it, so the card stays a
   third of the Canvas or less). */
const SIZE = { min: 12, max: 32, initial: 16 } as const;
const SIZES = Array.from({ length: (SIZE.max - SIZE.min) / 4 + 1 }, (_, index) => SIZE.min + index * 4);
const PREVIEW = 128;
/** An icon's grid in the design viewer: the 16 it is drawn on (packages/icons/sources). */
const GRID = 16;
const CARD_PREVIEW = 96;
/** An icon in the full container (the Cards view): 48, the largest size the set is checked at. */
const CARD_ICON = 48;

/** Saves an icon's SVG as a file (the browser's download; Electron asks where). */
function download(svg: string, name: string) {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: `${name}.svg` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/*
 * The Canvas's icons: the shared glyph sheet (src/glyph-sheet.tsx), which a typeface's Glyphs tab uses too. The hover
 * window (owner, 2026-10-12, after Cursor's icon gallery): the icon's name and category, the icon large, and Copy SVG
 * over Download, stacked across the card at Button's default size (owner, 2026-10-17: stack them, drop one copy). Copy
 * name went: the name is printed on the card, and the Inspector keeps Copy name and Copy import. The download says
 * "Download" (its neighbour names the format).
 */
function IconCell({ entry, style, size }: { entry: Entry; style: Mode; size: number }) {
  const preview = useRef<HTMLSpanElement>(null);
  const Glyph = style === "filled" ? entry.Filled : entry.Icon;
  const svg = () => {
    const node = preview.current?.querySelector("svg");
    return node ? standaloneSvg(node, entry.name) : "";
  };
  return (
    <GlyphCell value={entry.name} label={sentenceName(entry.name)} data={{ "data-icon": entry.name }} design={`icon:${entry.name}`}
      card={() => ({
        name: entry.name,
        meta: CATEGORY_OF.get(entry.name)?.name,
        preview: <span ref={preview} className="studio-glyphs__specimen"><Glyph size={CARD_PREVIEW} aria-hidden="true" /></span>,
        actions: <>
          <CopyButton label="Copy SVG" icon={<CopyIcon />} fullWidth size="md" value={() => svg()} />
          <Button variant="outline" fullWidth icon={<DownloadIcon />} onClick={() => download(svg(), entry.name)}>Download</Button>
        </>,
      })}>
      <Glyph size={size} aria-hidden="true" />
    </GlyphCell>
  );
}

export function IconsPage() {
  const { query, item, select, theme, navigate } = useStudio();
  const [style, setStyle] = useState<Mode>(() => (readStored<string>("iconMode", "outline") === "filled" ? "filled" : "outline"));
  const [size, setSize] = useState<number>(() => {
    const saved = Number(readStored("iconSize", SIZE.initial));
    return saved >= SIZE.min && saved <= SIZE.max ? saved : SIZE.initial;
  });
  useEffect(() => { writeStored("iconMode", style); writeStored("iconSize", size); }, [style, size]);

  // The Sidebar's choice (All, or one category) and the Inspector's (one icon, until the Sidebar's
  // choice changes; with none, the category or the set).
  const [scopeSlug, openedName] = (item ?? "").split("/");
  const view = ICON_CATEGORIES.find(category => category.slug === scopeSlug);
  const opened = openedName ? BY_NAME.get(openedName) : undefined;
  const [selected, setSelected] = useState<string>();
  useEffect(() => setSelected(undefined), [scopeSlug]);
  const choose = (name: string) => setSelected(name);
  const icon = opened ?? (selected ? BY_NAME.get(selected) : undefined);
  const [mode, setMode] = useViewOption<ViewMode | "cards">("icons", "grid", ["grid", "cards", "list"]);
  const feed = useFeedLayout();
  const [status, setStatus] = useViewOption<"all" | "approved" | "review">("icons-status", "all", ["all", "approved", "review"]);
  // A new key (was "icons", grouped by category), so the wall is what every saved arrangement opens on.
  const arrangement = useArrangement<Sort, Group>("icons-wall", { sort: "category", descending: false, group: "none" }, SORTS, GROUPS);
  const pins = usePins("icons");
  const filtered = useMemo(() => ICON_CATEGORIES.map(category => ({
    ...category,
    shown: category.icons.filter(name => matches(query, name, category.name, BY_NAME.get(name)?.derivedFrom, ...searchWords(name))
      && (status === "all" || statusOf(name) === status)),
  })), [query, status]);
  const listed = filtered.filter(section => section.shown.length);
  // The Canvas's sections: one category (the Sidebar's choice), or every icon arranged.
  const order = (names: readonly string[]) => arrangement.sort === "name"
    ? sortBy(names, name => name, arrangement.descending)
    : sortBy(names, name => ORDER.get(name) ?? 0, arrangement.descending);
  const sections = useMemo(() => {
    if (view) return filtered.filter(section => section.slug === view.slug).map(section => ({ ...section, shown: order(section.shown) }));
    const every = order([...new Set(listed.flatMap(section => section.shown))]);
    if (arrangement.group === "status") return groupBy(every, STATUS_LABEL, ["Live", "Review", "New"]).map(([name, shown]) => ({ slug: name.toLowerCase().replace(/\s+/g, "-"), name, shown }));
    if (arrangement.group === "none") return every.length ? [{ slug: "all", name: "All icons", shown: every }] : [];
    const categories = arrangement.sort === "name" ? sortBy(listed, section => section.name, arrangement.descending) : arrangement.descending ? [...listed].reverse() : listed;
    return categories.map(section => ({ ...section, shown: order(section.shown) }));
  }, [filtered, view, arrangement.sort, arrangement.descending, arrangement.group]); // eslint-disable-line react-hooks/exhaustive-deps -- listed comes from filtered, and order from the arrangement, both in the list
  const onCanvas = sections;
  const total = onCanvas.reduce((sum, section) => sum + section.shown.length, 0);
  const pinned = pins.pins.filter(name => BY_NAME.has(name));

  // The viewer: the icon opened, stepping through the wall in its order; back leaves it chosen on the wall.
  const wall = useMemo(() => [...new Set(onCanvas.flatMap(section => section.shown))], [onCanvas]);
  const at = opened ? wall.indexOf(opened.name) : -1;
  const openIcon = (name: string, newTab = false) => {
    const item = `${view?.slug ?? "all"}/${name}`;
    if (newTab) { navigate({ page: "icons", item }, { newTab: true }); return; }
    setSelected(name);
    openDesign(`icon:${name}`);
    select(item);
  };
  const viewed = opened ?? BY_NAME.get(wall[0] ?? "") ?? BY_NAME.values().next().value!;
  const Viewed = style === "filled" ? viewed.Filled : viewed.Icon;
  const viewer = useDesignViewer({
    active: Boolean(opened), design: `icon:${viewed.name}`, label: sentenceName(viewed.name), width: GRID, height: GRID, appMode: theme,
    frame: "bare", maxFit: 24, max: 64, pixelGrid: true,
    render: mode => <Specimen className="studio-viewer__design studio-viewer__design--icon" data-area-theme={mode}><Viewed size={GRID} aria-hidden="true" /></Specimen>,
    back: { label: `Back to ${view?.name ?? "All icons"}`, onBack: () => { setSelected(viewed.name); select(view?.slug ?? ""); } },
    step: { index: at, count: wall.length, noun: "icon", onStep: by => { if (at < 0) return; const next = wall[(at + by + wall.length) % wall.length]!; setSelected(next); select(`${view?.slug ?? "all"}/${next}`, { replace: true }); } },
  });
  useCardArrival();

  // Keep the selected icon in view when it changes from the Sidebar or a link.
  const canvas = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (icon) canvas.current?.querySelector<HTMLElement>(`[data-icon="${CSS.escape(icon.name)}"]`)?.scrollIntoView({ block: "nearest" });
  }, [icon?.name]); // eslint-disable-line react-hooks/exhaustive-deps -- scrolls when the chosen icon changes, which its name says

  const preview = useRef<HTMLDivElement>(null);
  const svg = () => {
    const node = preview.current?.querySelector("svg");
    return node && icon ? standaloneSvg(node, icon.name) : "";
  };
  const Draw = icon ? (style === "filled" ? icon.Filled : icon.Icon) : undefined;
  const iconStatus = icon?.batch ? { status: icon.status, batch: BATCH_TITLE.get(icon.batch) ?? icon.batch } : undefined;
  const category = icon ? CATEGORY_OF.get(icon.name) : undefined;
  const meta = icon ? META.get(icon.name) : undefined;
  const aliases = icon ? [...(ALIASES.get(icon.name) ?? []), ...(meta?.aliasOf ? [meta.aliasOf] : [])] : [];
  // The overview counts what the Sidebar's choice holds: the category, or every icon.
  const scope = view ? view.icons : ICON_META.map(entry => entry.name);
  const approved = scope.filter(name => statusOf(name) === "approved").length;
  const inReview = scope.filter(name => statusOf(name) === "review").length;

  return (
    <Workspace
      sidebar={<SidebarList><PinMenu pins={pins} label="Icons">
        {/* A tree (studio.tsx, SidebarTree): Pinned icons (`pin:` rows, which the context menu unpins and which choose the
            icon), then the categories in the Canvas's order (product UI rule 7): A to Z under Name, reversed under
            descending; the curated order otherwise. */}
        <SidebarTree label="Icon categories" count={listed.reduce((sum, section) => sum + section.shown.length, 0)} current={view?.slug}
          onSelect={id => id.startsWith("pin:") ? choose(id.slice(4)) : select(id)}
          groups={[
            { id: "pinned", label: "Pinned", items: pinned.map(name => {
              const entry = BY_NAME.get(name)!;
              const Glyph = style === "filled" ? entry.Filled : entry.Icon;
              return { id: `pin:${name}`, label: sentenceName(name), icon: <Glyph size={16} aria-hidden="true" /> };
            }) },
            { id: "categories", label: "Categories", items: (arrangement.sort === "name" ? sortBy(listed, section => section.name, arrangement.descending) : arrangement.descending ? [...listed].reverse() : listed)
              .map(section => ({ id: section.slug, label: section.name, trailing: <Count count={section.shown.length} /> })) },
          ]} />
      </PinMenu></SidebarList>}
      canvasTitle={opened ? sentenceName(opened.name) : view ? view.name : "All icons"}
      canvasRef={canvas}
      canvasLead={opened ? <ViewLead>{viewer.lead}</ViewLead> : undefined}
      canvasActions={opened ? (
        <ViewControls>
          <Segmented size="sm" iconOnly aria-label="Style" value={style} onValueChange={value => setStyle(value as Mode)}
            items={[{ value: "outline", label: "Outline", icon: <StarIcon /> }, { value: "filled", label: "Filled", icon: <StarFilledIcon /> }]} />
          {viewer.controls}
        </ViewControls>
      ) : (
        <ViewControls>
          <ViewFilter label="Status" value={status} onChange={setStatus}
            options={[{ value: "all", label: "All statuses" }, { value: "approved", label: "Live" }, { value: "review", label: "Review" }]} />
          <ArrangeMenu arrangement={arrangement} sorts={SORTS} groups={view ? undefined : GROUPS}
            directions={arrangement.sort === "name" ? ["A to Z", "Z to A"] : ["First to last", "Last to first"]} />
          {/* How the icons are drawn, as Components' zoom: the style, then the size (product UI
              rule 14: display settings in the Canvas's header, after the filters and the sort). */}
          <Segmented size="sm" iconOnly aria-label="Style" value={style} onValueChange={value => setStyle(value as Mode)}
            items={[{ value: "outline", label: "Outline", icon: <StarIcon /> }, { value: "filled", label: "Filled", icon: <StarFilledIcon /> }]} />
          <Select size="sm" variant="soft" aria-label="Size" value={String(size)} onChange={event => setSize(Number(event.currentTarget.value))}
            style={{ "--area-select-inline-size": "calc(var(--area-space-64) + var(--area-space-8))" } as CSSProperties /* pick: 72, "32 px" and the chevron */}>
            {SIZES.map(value => <option key={value} value={value}>{value} px</option>)}
          </Select>
          <ViewSwitch cards value={mode} onChange={setMode} />
          {feed.control}
        </ViewControls>
      )}
      canvasScope={opened ? undefined : feed.scope}
      canvas={opened ? viewer.stage : total ? (
        <PinMenu pins={pins} label="Icon">
        <GlyphSheet grid={mode !== "list"} label="Icons" value={icon?.name ?? null} onChoose={choose} onOpen={openIcon} size={size}>
          {onCanvas.map(section => (
            <CanvasSection key={section.slug} role={mode === "list" ? undefined : "group"} id={`icons-${section.slug}`} title={view || onCanvas.length === 1 ? undefined : section.name} count={section.shown.length}>
              {mode === "list" ? (
                // List: one row per icon in the framed Table, drawn at the
                // chosen size, with its facts.
                <Table wrapperProps={FEED_TABLE} size="md" interactive aria-label={section.name}>
                  <thead><tr><th scope="col">Icon</th><th scope="col">Name</th><th scope="col">Keyline</th><th scope="col">Status</th></tr></thead>
                  <tbody>
                    {section.shown.map(name => {
                      const entry = BY_NAME.get(name);
                      if (!entry) return null;
                      const Glyph = style === "filled" ? entry.Filled : entry.Icon;
                      return (
                        <tr key={name} data-selected={name === icon?.name ? "" : undefined}>
                          <TableCell fit><Specimen as="span" className="studio-glyphs__glyph" data-icon={name}><Glyph size={size} aria-hidden="true" /></Specimen></TableCell>
                          <td><TableLink href={hrefOf({ page: "icons" })} onClick={event => { event.preventDefault(); choose(name); }}><Code>{name}</Code></TableLink></td>
                          <td><span className="studio-muted">{entry.keyline}</span></td>
                          <td>{statusOf(name) ? <IconStatus name={name} /> : <span className="studio-muted">—</span>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              ) : mode === "cards" ? (
                // Cards: each icon in the one container, as every other page's cards (owner, 2026-12-19: "a larger
                // version that matches the others"): its name and status dot along the top, Copy SVG at the end, the
                // icon large in the room.
                <TileGrid span="unit">
                  {section.shown.map(name => {
                    const entry = BY_NAME.get(name);
                    if (!entry) return null;
                    const Glyph = style === "filled" ? entry.Filled : entry.Icon;
                    const state = statusOf(name);
                    return (
                      <Tile key={name} option={name} span="unit" stage="center" label={sentenceName(name)} data-design={`icon:${name}`}
                        status={state ? (state === "approved" ? "published" : "review") : undefined} value={state ? (state === "approved" ? "Live" : "Review") : undefined}
                        onOpen={how => openIcon(name, how.newTab)}
                        actions={<AreaCopyButton variant="soft" tone="neutral" size="sm" iconOnly label={`Copy ${sentenceName(name)} SVG`} icon={<CopyIcon />} copiedIcon={<CheckIcon />} value={() => { const node = document.querySelector(`[data-icon-card="${name}"] svg`); return node ? standaloneSvg(node as SVGSVGElement, name) : ""; }} />}>
                        <span className="studio-glyphs__specimen" data-icon-card={name}><Glyph size={CARD_ICON} aria-hidden="true" /></span>
                      </Tile>
                    );
                  })}
                </TileGrid>
              ) : (
                // Grid: label-free cells, each glyph on its own card (owner, 2026-11-02: "the glyphs can be in containers
                // like the rest of the cards"; bare on the Canvas from 2026-10-12); names in the hover window and the Inspector.
                <GlyphGrid>
                  {section.shown.map(name => {
                    const entry = BY_NAME.get(name);
                    return entry ? <IconCell key={name} entry={entry} style={style} size={size} /> : null;
                  })}
                </GlyphGrid>
              )}
            </CanvasSection>
          ))}
        </GlyphSheet>
        </PinMenu>
      ) : <EmptyState title="No icons" description={`Nothing matches “${query}”.`} />}
      inspector={{
        theme: <CanvasSettings axes={["type", "density"]} />,
        design: icon && Draw ? (
          <>
            <Selection preview={<Preview ref={preview} label={sentenceName(icon.name)}><Draw size={PREVIEW} aria-hidden="true" /></Preview>}>
              <Button variant="outline" size="sm" fullWidth icon={<DownloadIcon />} onClick={() => download(svg(), icon.name)}>Download</Button>
            </Selection>
            <PanelSection heading="Icon" actions={<PinButton name={sentenceName(icon.name)} pinned={pins.has(icon.name)} onToggle={() => pins.toggle(icon.name)} />}>
              <Facts label="Icon" items={[
                aliases.length ? [meta?.aliasOf ? "Same as" : "Also", aliases.join(", ")] : null,
                category ? ["Category", category.name] : null,
                icon.derivedFrom ? ["From", icon.derivedFrom] : null,
                ["Keyline", icon.keyline],
                meta ? ["Filled", meta.fill === "solid" ? "Solid body" : "Heavier outline"] : null,
                meta?.rtl ? ["Right to left", "Mirrors"] : null,
                meta?.cuts?.includes(12) ? ["At 12px", "Own drawing"] : null,
                meta?.source ? ["Ink from", `${LIBRARIES.find(([key]) => key === meta.source!.library)?.[1] ?? meta.source.library} ${meta.source.names[0]}`] : null,
                iconStatus ? ["Status", <IconStatus name={icon.name} />] : null,
                iconStatus ? ["Batch", iconStatus.batch] : null,
              ]} />
            </PanelSection>
            {meta?.keywords.length ? (
              <PanelSection heading="Search">
                <Facts label="Search" items={[["Keywords", meta.keywords.join(", ")]]} />
              </PanelSection>
            ) : null}
          </>
        ) : (
          <PanelSection heading={view ? "Category" : "Set"}>
            <Facts label={view ? "Category" : "Set"} items={[
              ["Icons", scope.length],
              ["Approved", approved],
              ["Review", inReview],
              scope.length - approved - inReview ? ["Not reviewed", scope.length - approved - inReview] : null,
              view ? null : ["Categories", ICON_CATEGORIES.length],
              ["Styles", "Outline, Filled"],
              ["Sizes", `${SIZE.min} to ${SIZE.max}`],
              ["12px cuts", scope.filter(name => META.get(name)?.cuts?.includes(12)).length],
            ]} />
          </PanelSection>
        ),
        code: icon && Draw ? (
          <>
            <Selection>
              <CopyButton label="Copy SVG" icon={<CopyIcon />} fullWidth value={() => svg()} />
              <CopyButton label="Copy name" icon={<CopyIcon />} fullWidth value={() => icon.name} />
              {importLine(icon.name, style) ? <CopyButton label="Copy import" icon={<CopyIcon />} fullWidth value={() => importLine(icon.name, style)!} /> : null}
            </Selection>
            {importLine(icon.name, style) ? <PanelSection heading="Import"><CodeWell code={importLine(icon.name, style)!} wrap /></PanelSection> : null}
            <PanelSection heading="Name">
              <Facts label="Name" items={[
                ["Name", <Code>{icon.name}</Code>],
                meta ? ["Component", <Code>{style === "filled" ? meta.filledComponent : meta.component}</Code>] : null,
                ...(meta ? LIBRARIES.map(([key, library]) => meta.names?.[key] ? [library, <Code>{meta.names[key]}</Code>] as const : null) : []),
              ]} />
            </PanelSection>
          </>
        ) : (
          <PanelSection heading="Package">
            <Facts label="Package" items={[["Package", <Code>@area/icons</Code>]]} />
          </PanelSection>
        ),
      }}
    />
  );
}
