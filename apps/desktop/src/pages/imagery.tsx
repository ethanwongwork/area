/**
 * Imagery: images in organized folders (owner, 2026-10-18: "an organized place in the electron browser called brand,
 * where i can explore things in organized folders"; renamed 2026-10-24: "dont associate them just with brand"), from
 * the Pinterest board oval / brand, downloaded to the app's own data folder (~/Library/Application Support/Area/Brand,
 * the library's own name, kept), never into the repository.
 *
 * Assets and groups (owner, 2026-10-18: "the gallery for brand to just be a bunch of containers ... they are
 * essentially all assets, then you can group assets together in a group ... a 2x2 grid with each asset scaled down",
 * after Figma's file browser): every image is an asset in an Asset card, its name and detail line under the container;
 * a group (the library's folders) is an Asset card holding a 2 x 2 mosaic of its first four. A group's assets show as a
 * grid, a waterfall that hugs each asset (owner, 2026-10-19: "potentially a waterfall view that hugs the size of
 * assets") or a list. Containerless is tried on Components first (owner, 2026-10-19), not here. The groups in the
 * Sidebar; on the Canvas an AssetGrid of groups, a group's assets, or one asset at full size; the chosen one in the
 * Inspector. Folder, File page and File tile stay in the library for file browsers.
 *
 * Images (owner, 2026-10-24: "make the images themselves fill the full width of the card, and also have names/titles appear
 * on hover"): each image is an Asset card, basic with the overlay caption, so the image is the whole card and its name
 * shows on it under the pointer or with focus; a group is the layered (framed) card, its mosaic inside the card's inset
 * and its name below. Both hold the gallery cards' look
 * (tile.tsx, CARD_SCOPE).
 *
 * References (owner, 2026-10-31; Inspiration until then): the page is Saved at its root, the library's folders its
 * collections and then everything saved; Discover and Following, what others share, are their own views and hold nothing
 * until sharing exists. The folders are collections because a collection is what you gather around a look (owner: "collect
 * a bunch of sources, images, ui examples, components, typefaces, colors, and create an entire collection").
 *
 * Electron serves the library as area-brand://library/ (electron/main.cjs); the browser preview as /__brand/
 * (scripts/dev.mjs). Location: #references/<collection>, #references/<collection>/<image> for the design viewer.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { MenuItem, Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Button, Code, ColorSwatch, Count, EmptyState, PanelSection, Spinner, Table, TableCell } from "@area/react";
import { GridIcon, OpenIcon } from "@area/icons";
import { Collage, copyText, GalleryCard, GalleryGrid } from "../gallery-card.tsx";
import { linkOf } from "../links.ts";
import { SidebarList, SidebarTree, useStudio, Workspace } from "../studio.tsx";
import { appScale } from "../app-scale.ts";
import { hrefOf, referenceView } from "../places.ts";
import { CanvasSection, FEED_TABLE } from "../tile.tsx";
import { useViewOption, ViewControls, ViewLead, ViewSwitch, type GalleryMode } from "../view-controls.tsx";
import { useDesignViewer } from "../design-viewer.tsx";
import { openDesign, useCardArrival } from "../morph.ts";
import { CanvasSettings } from "../canvas-settings.tsx";
import { Facts } from "../facts.tsx";
import { Preview, Selection } from "../inspector.tsx";
import { matches } from "../search.ts";

export interface BrandFolder { id: string; name: string; description: string }
export interface BrandItem {
  id: string; order: number; folder: string; title: string; alt: string; source: string; link: string; color: string;
  width: number; height: number; file: string; thumb: string; kind: string; pin: string; video?: string;
}
export interface Library { name: string; source: string; fetched: string; folders: BrandFolder[]; items: BrandItem[] }

/** Where the library is served: Electron's protocol, or the dev server's route in a browser. */
const BASE = typeof window !== "undefined" && window.areaDesktop ? "area-brand://library/" : "/__brand/";
export const url = (path: string) => BASE + path;
/* A pin's title, else Pinterest's description of it ("A poster with …"), else where it came from. */
export const nameOf = (item: BrandItem) => item.title || (item.alt ? item.alt[0]!.toUpperCase() + item.alt.slice(1) : "") || item.source || "Untitled";
/** A picture's shape, within 1:2 and 2:1 so a waterfall stays readable. */
export const shapeOf = (item: BrandItem) => Math.min(2, Math.max(0.5, item.width && item.height ? item.width / item.height : 1));
const kindLabel = (item: BrandItem) => item.kind === "jpeg" ? "JPG" : item.kind.toUpperCase();


/** The Library's file (library.json), read once; Home shows its groups as boards. */
/** The one read every page shares: Home, a project page and References each ask, and the file is several hundred rows. */
let reading: Promise<Library> | undefined;
export function useLibrary() {
  const [state, setState] = useState<{ library?: Library; error?: string }>({});
  useEffect(() => {
    let live = true;
    (reading ??= fetch(url("library.json"))
      .then(response => { if (!response.ok) throw new Error(String(response.status)); return response.json() as Promise<Library>; })
      // A failed read is tried again by the next page that asks.
      .catch(error => { reading = undefined; throw error; }))
      .then(library => { if (live) setState({ library }); })
      .catch(error => { if (live) setState({ error: String(error) }); });
    return () => { live = false; };
  }, []);
  return state;
}

const NO_FOLDERS: BrandFolder[] = [];

export function ImageryPage() {
  const { library, error } = useLibrary();
  const { item, select, query, theme, navigate } = useStudio();
  // Discover and Following are views of their own; anything else is Saved's: a collection, and an image in it.
  const view = referenceView(item);
  const [folderId, openedId] = view ? [] : (item ?? "").split("/");
  // Waterfall first (owner, 2026-12-05: "the references page should be a waterfall?"): each picture whole at its own shape.
  // A new key, so the old saved Grid doesn't hold the new default back.
  const [mode, setMode] = useViewOption<GalleryMode>("references:mode", "waterfall", ["waterfall", "grid", "list"]);
  const [chosen, setChosen] = useState<string | null>(null);
  const canvas = useRef<HTMLDivElement>(null);

  const folders = library?.folders ?? NO_FOLDERS;
  const byFolder = useMemo(() => {
    const map = new Map<string, BrandItem[]>();
    for (const entry of library?.items ?? []) map.set(entry.folder, [...(map.get(entry.folder) ?? []), entry]);
    return map;
  }, [library]);
  const folder = folders.find(entry => entry.id === folderId);
  const searching = query.trim().length > 0;
  // The images the Canvas lists: the folder's, or every folder's while searching.
  const shown = useMemo(() => {
    const scope = folder ? byFolder.get(folder.id) ?? [] : searching ? library?.items ?? [] : [];
    return searching ? scope.filter(entry => matches(query, [entry.title, entry.alt, entry.source, folders.find(f => f.id === entry.folder)?.name ?? ""].join(" "))) : scope;
  }, [folder, byFolder, searching, query, library, folders]);
  const opened = openedId ? library?.items.find(entry => entry.id === openedId) : undefined;
  const selected = library?.items.find(entry => entry.id === (opened?.id ?? chosen)) ?? null;

  // A new folder starts with nothing chosen, at the top.
  useEffect(() => { setChosen(null); canvas.current?.scrollTo({ top: 0 }); }, [folderId]);

  const openFolder = (id: string) => select(id);
  const openImage = (entry: BrandItem) => { setChosen(entry.id); openDesign(`image:${entry.id}`); select(`${entry.folder}/${entry.id}`); };
  const closeViewer = () => select(opened?.folder ?? folderId ?? "");
  // The viewer steps through the list it was opened from (the folder, or the search's results).
  const siblings = opened ? (shown.some(entry => entry.id === opened.id) ? shown : byFolder.get(opened.folder) ?? []) : [];
  const step = (by: number) => {
    if (!opened || !siblings.length) return;
    const index = siblings.findIndex(entry => entry.id === opened.id);
    const next = siblings[(index + by + siblings.length) % siblings.length]!;
    setChosen(next.id);
    select(`${next.folder}/${next.id}`, { replace: true });
  };
  // The image in the design viewer (src/design-viewer.tsx, 2026-10-31): at its own size, fitted, on the viewer's ground.
  const viewed = opened ?? library?.items[0];
  const viewer = useDesignViewer({
    active: Boolean(opened), design: `image:${viewed?.id ?? ""}`, label: viewed ? nameOf(viewed) : "Image",
    width: viewed?.width || 1200, height: viewed?.height || 900, selfScaled: true, themed: false, frame: "bare", appMode: theme,
    render: () => viewed ? <img className="studio-viewer__image" src={url(viewed.file)} alt={viewed.alt || nameOf(viewed)} style={{ background: viewed.color }} /> : null,
    back: { label: `Back to ${folder?.name ?? "Saved"}`, onBack: closeViewer },
    step: { index: opened ? siblings.findIndex(entry => entry.id === opened.id) : -1, count: siblings.length, noun: "image", onStep: step },
  });
  useCardArrival();

  const total = library?.items.length ?? 0;
  const viewName = view === "discover" ? "Discover" : view === "following" ? "Following" : "Saved";
  const trail = (
    // The Canvas bar's path, as Components' (one line, the app's scale, starting on the feed's margin; styles/canvas.css).
    <Breadcrumb nowrap aria-label="Location" className="studio-canvas__crumbs" {...appScale()}>
      <BreadcrumbList>
        <BreadcrumbItem>{folder || opened ? <BreadcrumbLink href={hrefOf({ page: "references" })} onClick={event => { event.preventDefault(); select(""); }}>Saved</BreadcrumbLink> : <BreadcrumbPage>{viewName}</BreadcrumbPage>}</BreadcrumbItem>
        {folder ? <>
          <BreadcrumbSeparator />
          <BreadcrumbItem>{opened ? <BreadcrumbLink href={hrefOf({ page: "references", item: folder.id })} onClick={event => { event.preventDefault(); closeViewer(); }}>{folder.name}</BreadcrumbLink> : <BreadcrumbPage>{folder.name}</BreadcrumbPage>}</BreadcrumbItem>
        </> : null}
        {opened ? <><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>{nameOf(opened)}</BreadcrumbPage></BreadcrumbItem></> : null}
      </BreadcrumbList>
    </Breadcrumb>
  );

  const imageGrid = (entries: BrandItem[], label: string) => mode === "list" ? (
    <Table wrapperProps={FEED_TABLE} size="md" interactive aria-label={label}>
      <thead><tr><th scope="col">Image</th><th scope="col">Name</th><th scope="col">Source</th><th scope="col">Size</th></tr></thead>
      <tbody>
        {entries.map(entry => (
          <tr key={entry.id} data-selected={entry.id === chosen ? "" : undefined} onClick={() => setChosen(entry.id)} onDoubleClick={() => openImage(entry)}>
            <TableCell fit><img className="studio-imagery__row-thumb" src={url(entry.thumb)} alt="" loading="lazy" decoding="async" /></TableCell>
            <td><a href={hrefOf({ page: "references", item: `${entry.folder}/${entry.id}` })} onClick={event => { event.preventDefault(); openImage(entry); }}>{nameOf(entry)}</a></td>
            <td><span className="studio-muted">{entry.source || "—"}</span></td>
            <td><span className="studio-muted">{entry.width} × {entry.height}</span></td>
          </tr>
        ))}
      </tbody>
    </Table>
  ) : (
    // The app's one card (src/gallery-card.tsx, owner 2026-12-05): the name, its source and the collection along the head,
    // the picture whole under it; Waterfall at each picture's own shape, Grid at the grid's one.
    <GalleryGrid label={label} layout={mode === "grid" ? "grid" : "waterfall"} ratios={entries.map(shapeOf)}>
      {entries.map(entry => (
        <GalleryCard key={entry.id} name={nameOf(entry)} detail={entry.source || kindLabel(entry)} ratio={shapeOf(entry)} kind="fill"
          selected={entry.id === chosen}
          onCopy={() => void copyText(`${nameOf(entry)} (Area reference): ${linkOf({ page: "references", item: `${entry.folder}/${entry.id}` })}`)}
          more={<>
            <MenuItem icon={<OpenIcon />} onClick={() => openImage(entry)}>Open</MenuItem>
            <MenuItem onClick={() => navigate({ page: "references", item: `${entry.folder}/${entry.id}` }, { newTab: true })}>Open in a new tab</MenuItem>
            <MenuItem onClick={() => setChosen(entry.id)}>Show in the Inspector</MenuItem>
            {entry.link ? <MenuItem onClick={() => window.open(entry.link, "_blank")}>Open the source</MenuItem> : null}
          </>}
          onOpen={how => how.newTab ? navigate({ page: "references", item: `${entry.folder}/${entry.id}` }, { newTab: true }) : openImage(entry)}>
          <img className="studio-gallery-card__image" src={url(entry.thumb)} alt="" loading="lazy" decoding="async" data-design={`image:${entry.id}`} style={{ background: entry.color }} />
        </GalleryCard>
      ))}
    </GalleryGrid>
  );

  let body;
  // What others share arrives with sharing; until then each view says what it will hold.
  if (view === "discover") body = <EmptyState title="Nothing shared yet" description="Collections, systems and designs that people share appear here, chosen by people rather than gathered by a crawler." />;
  else if (view === "following") body = <EmptyState title="Not following anyone yet" description="Collections and people you follow appear here as they add to them." />;
  else if (error) body = <EmptyState title="No saved references" description="Saved references are read from ~/Library/Application Support/Area/Brand/library.json, which is missing or unreadable." />;
  else if (!library) body = <div className="studio-imagery__loading"><Spinner size="md" label="Loading the image library" /></div>;
  else if (opened) body = viewer.stage;
  else if (folder || searching) body = shown.length ? (
    <CanvasSection id="brand-images" title={searching ? <>{folder ? `${folder.name}: ` : ""}{shown.length} results</> : undefined}>{imageGrid(shown, folder?.name ?? "Results")}</CanvasSection>
  ) : <EmptyState title="Nothing found" description={`Nothing matches “${query}”.`} />;
  else body = <div className="studio-sections">
    <CanvasSection id="brand-groups" title="Collections" count={folders.length}>
      <GalleryGrid label="Collections">
        {folders.map(entry => {
          const pictures = byFolder.get(entry.id) ?? [];
          return (
            <GalleryCard key={entry.id} name={entry.name} detail={`${pictures.length} references`} kind="fill" selected={entry.id === chosen}
              onCopy={() => void copyText(`${entry.name} (Area collection): ${linkOf({ page: "references", item: entry.id })}`)}
              more={<>
                <MenuItem icon={<OpenIcon />} onClick={() => openFolder(entry.id)}>Open</MenuItem>
                <MenuItem onClick={() => navigate({ page: "references", item: entry.id }, { newTab: true })}>Open in a new tab</MenuItem>
                <MenuItem onClick={() => setChosen(entry.id)}>Show in the Inspector</MenuItem>
              </>}
              onOpen={how => how.newTab ? navigate({ page: "references", item: entry.id }, { newTab: true }) : openFolder(entry.id)}>
              <Collage cells={pictures.slice(0, 4).map(asset => <img key={asset.id} src={url(asset.thumb)} alt="" loading="lazy" />)} />
            </GalleryCard>
          );
        })}
      </GalleryGrid>
    </CanvasSection>
    {/* Everything saved, newest first as the library keeps it, whichever collection holds it. */}
    <CanvasSection id="brand-saved" title="All saved" count={total}>{imageGrid(library.items, "All saved")}</CanvasSection>
  </div>;

  const chosenFolder = !opened && !folder ? folders.find(entry => entry.id === chosen) : undefined;
  return (
    <Workspace
      sidebar={<SidebarList>
        <SidebarTree label="Collections" count={total} current={folder?.id} onSelect={openFolder} all={false}
          groups={[{ id: "groups", label: "Collections", items: folders.map(entry => ({ id: entry.id, label: entry.name, icon: <GridIcon />, trailing: <Count size="sm" count={byFolder.get(entry.id)?.length ?? 0} max={9999} /> })) }]} />
      </SidebarList>}
      canvasLead={opened ? <ViewLead>{viewer.lead}</ViewLead> : <div className="studio-canvas__lead">{trail}</div>}
      canvasTitle={opened ? nameOf(opened) : folder?.name ?? viewName}
      canvasRef={canvas}
      // A wall of images takes the feed's tight Gallery margin (owner, 2026-11-01: "Yes, use Gallery"; styles/feed.css);
      // the design viewer keeps its own ground.
      canvasScope={opened ? undefined : { "data-feed": "gallery" }}
      canvasActions={
        <ViewControls>
          {opened ? viewer.controls : view ? null : <>
            <ViewSwitch waterfall value={mode} onChange={setMode} />
          </>}
        </ViewControls>
      }
      canvas={opened ? body : <div className="studio-imagery">{body}</div>}
      inspector={{
        theme: <CanvasSettings axes={["type", "density"]} />,
        // An image library: what is chosen, and no code.
        design: <>
          {selected ? (
            <>
              <Selection preview={<Preview label={nameOf(selected)} paint={selected.color}><img className="studio-imagery__preview" src={url(selected.thumb)} alt="" /></Preview>}>
                {!opened ? <Button variant="outline" size="sm" fullWidth onClick={() => openImage(selected)}>Open</Button> : null}
                <Button variant="outline" size="sm" fullWidth icon={<OpenIcon />} onClick={() => window.open(selected.pin, "_blank")}>Pinterest</Button>
                {selected.link ? <Button variant="outline" size="sm" fullWidth icon={<OpenIcon />} onClick={() => window.open(selected.link, "_blank")}>Source</Button> : null}
                {window.areaDesktop?.revealBrand ? <Button variant="outline" size="sm" fullWidth onClick={() => window.areaDesktop?.revealBrand?.(selected.file)}>Show in Finder</Button> : null}
              </Selection>
              <PanelSection heading="Asset">
                <Facts label="Asset" items={[
                  ["Name", nameOf(selected)],
                  ["Group", folders.find(entry => entry.id === selected.folder)?.name],
                  selected.source ? ["Source", selected.source] : null,
                  ["Size", `${selected.width} × ${selected.height}`],
                  ["Format", kindLabel(selected)],
                  ["Color", <span className="studio-imagery__colour"><ColorSwatch color={selected.color} size="sm" aria-hidden="true" /><Code>{selected.color}</Code></span>],
                  selected.alt && selected.title ? ["Description", selected.alt] : null,
                ]} />
              </PanelSection>
            </>
          ) : library && !view ? (
            <PanelSection heading={chosenFolder ?? folder ? "Collection" : "Saved"}>
              <Facts label="Saved" items={chosenFolder ?? folder ? [
                ["Name", (chosenFolder ?? folder)!.name],
                ["Assets", byFolder.get((chosenFolder ?? folder)!.id)?.length ?? 0],
                ["Holds", (chosenFolder ?? folder)!.description],
              ] : [
                ["Assets", total],
                ["Collections", folders.length],
                ["From", "Pinterest, oval / brand"],
                ["Saved", new Date(library.fetched).toLocaleDateString()],
                ["Stored in", <Code>Application Support/Area/Brand</Code>],
              ]} />
            </PanelSection>
          ) : null}
        </>,
      }}
    />
  );
}
