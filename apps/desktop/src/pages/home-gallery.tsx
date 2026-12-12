/**
 * Home's gallery (owner, 2026-12-05, the app's mock: Home as one gallery of the Library's cards, "Area" over it): what is
 * in the workspace, newest first, each in the app's one card (src/gallery-card.tsx). It mixes what the mock mixes, each
 * read from the workspace's own records, never made up:
 *
 *   a setting      the open system's density, as its Slider (a theme's setting, opening Themes on it)
 *   systems        each system's chosen theme as published (Systems' card)
 *   projects       each project in the theme it uses (Projects' card)
 *   references     the newest saved pictures, each whole at its own shape in a waterfall, and the first collection as
 *                  a collage
 *   foundations    the open system's palette, type, icons and accent, each opening its page
 *   release notes  the open system's live version: its kind, note and themes, as a page of text
 *
 * The References and the projects come and go with the workspace; the foundations are always there, so a new workspace
 * still shows what Area is.
 */
import { useMemo, type ReactNode } from "react";
import { Badge, MenuItem, Slider } from "@area/react";
import { AddIcon, BookmarkIcon, CopyIcon, FolderIcon, GridIcon, HistoryIcon, LinkIcon, OpenIcon, SettingsIcon, SystemIcon } from "@area/icons";
import { canvasAttributes, useStudio } from "../studio.tsx";
import { activeTheme, asLive, liveOf, RELEASE_KIND_LABEL } from "../systems.ts";
import type { Project } from "../projects.ts";
import { linkOf } from "../links.ts";
import { hrefOf, type Place } from "../places.ts";
import { Collage, copyText, GalleryCard, GalleryGrid, Sheet, sorted, type useGalleryView } from "../gallery-card.tsx";
import { ProjectCard, SystemCard } from "./workspace-lists.tsx";
import { nameOf, shapeOf, url, useLibrary } from "./imagery.tsx";

/** How many saved pictures Home shows; References holds the rest. */
const PICTURES = 4; /* pick */
/** A screen's room, as Systems' and Projects' cards. */
const SCREEN = 16 / 10;
const SQUARE = 1;
/** The glyphs a type card sets: a sign, a lower case, capitals, a figure, punctuation, the descender. */
const GLYPHS = ["&", "a", "K", "F", "5", "m", "!", "{", "g"];
/** The palette card's hues: the accents a system starts with. */
const HUES = ["blue", "red", "orange", "green", "purple"];

interface Entry { key: string; at: number; name: string; ratio: number; card: ReactNode }

/** The links a foundation card opens and copies. */
const opens = (system: string, page: Place["page"]): Place => ({ page, system });

export function HomeGallery({ view }: { view: ReturnType<typeof useGalleryView> }) {
  const { systems, projects, openSystem, theme, navigate, select, item } = useStudio();
  const { library } = useLibrary();
  const live = asLive(openSystem);
  const release = liveOf(openSystem);
  const used = activeTheme(live);
  const at = (iso: string | undefined) => (iso ? Date.parse(iso) : 0) || 0;
  const go = (place: Place) => (how: { newTab: boolean }) => navigate(place, how);
  const linkMenu = (place: Place, label: string) => <>
    <MenuItem icon={<OpenIcon />} onClick={() => navigate(place)}>Open</MenuItem>
    <MenuItem onClick={() => navigate(place, { newTab: true })}>Open in a new tab</MenuItem>
    <MenuItem icon={<LinkIcon />} onClick={() => void copyText(linkOf(place))}>Copy link to {label}</MenuItem>
  </>;
  const inSystem = <Badge variant="soft" size="sm" tone="success">In system</Badge>;
  const projectScope = (entry: Project) => {
    const system = systems.find(other => other.id === entry.system);
    const usedTheme = system ? asLive(system).themes.find(other => other.id === entry.theme) ?? activeTheme(asLive(system)) : null;
    return usedTheme ? { ...canvasAttributes(usedTheme.canvas, usedTheme.material), "data-area-theme": theme } : { "data-area-theme": theme };
  };

  const entries = useMemo<Entry[]>(() => {
    const list: Entry[] = [];
    const sys = openSystem.id;
    const published = at(release.at);
    // A setting of the open theme, as it is set.
    const density = Number(used.canvas.density) || 32;
    list.push({ key: "setting", at: published + 3, name: "Density", ratio: SQUARE, card: (
      <GalleryCard name="Density" detail={used.name} status={inSystem} ratio={SQUARE} kind="fill"
        onCopy={() => void copyText(`Density ${density} (${openSystem.name}, ${used.name}): ${linkOf({ page: "themes", system: sys, item: "density" })}`)}
        more={linkMenu({ page: "themes", system: sys, item: "density" }, "the setting")} onOpen={go({ page: "themes", system: sys, item: "density" })}>
        <span className="studio-gallery-card__setting">
          <Slider label="Density" labelPosition="top" min={28} max={36} step={4} value={density} startLabel="Low" endLabel="High" readOnly aria-readonly />
        </span>
      </GalleryCard>
    ) });
    for (const system of systems) list.push({ key: `system:${system.id}`, at: at(liveOf(system).at) + 2, name: system.name, ratio: SCREEN, card: (
      <SystemCard system={system} selected={item === system.id} onSelect={() => select(system.id, { replace: true })} onOpen={go({ page: "themes", system: system.id })} />
    ) });
    for (const project of projects) list.push({ key: `project:${project.id}`, at: at(project.created), name: project.name, ratio: SCREEN, card: (
      <ProjectCard project={project} scope={projectScope(project)} selected={item === project.id} onSelect={() => select(project.id, { replace: true })} onOpen={go({ page: "project", project: project.id })} />
    ) });
    // The newest saved pictures, then the first collection's collage.
    const saved = library?.items ?? [];
    const fetched = at(library?.fetched);
    const newest = [...saved].sort((a, b) => a.order - b.order).slice(0, PICTURES);
    newest.forEach((picture, index) => list.push({ key: `ref:${picture.id}`, at: fetched - index, name: nameOf(picture), ratio: shapeOf(picture), card: (
      <GalleryCard name={nameOf(picture)} detail={picture.source || picture.kind.toUpperCase()} ratio={shapeOf(picture)} kind="fill"
        status={<Badge variant="soft" size="sm" tone="info">Reference</Badge>}
        onCopy={() => void copyText(`${nameOf(picture)} (Area reference): ${linkOf({ page: "references", item: `${picture.folder}/${picture.id}` })}`)}
        more={linkMenu({ page: "references", item: `${picture.folder}/${picture.id}` }, "the reference")} onOpen={go({ page: "references", item: `${picture.folder}/${picture.id}` })}>
        <img className="studio-gallery-card__image" src={url(picture.thumb)} alt="" loading="lazy" />
      </GalleryCard>
    ) }));
    const collection = library?.folders[0];
    if (collection) {
      const pictures = saved.filter(entry => entry.folder === collection.id);
      list.push({ key: `collection:${collection.id}`, at: fetched - PICTURES, name: collection.name, ratio: SQUARE, card: (
        <GalleryCard name={collection.name} detail={`${pictures.length} references`} ratio={SQUARE} kind="fill"
          status={<Badge variant="soft" size="sm" tone="info">Collection</Badge>}
          onCopy={() => void copyText(`${collection.name} (Area collection): ${linkOf({ page: "references", item: collection.id })}`)}
          more={linkMenu({ page: "references", item: collection.id }, "the collection")} onOpen={go({ page: "references", item: collection.id })}>
          <Collage cells={pictures.slice(0, 4).map(entry => <img key={entry.id} src={url(entry.thumb)} alt="" loading="lazy" />)} />
        </GalleryCard>
      ) });
    }
    // The open system's foundations.
    list.push({ key: "palette", at: published + 1, name: "Palette", ratio: SQUARE, card: (
      <GalleryCard name="Palette" detail={`${HUES.length} hues`} status={inSystem} ratio={SQUARE} kind="fill"
        onCopy={() => void copyText(`${openSystem.name} palette: ${linkOf(opens(sys, "color"))}`)} more={linkMenu(opens(sys, "color"), "Color")} onOpen={go(opens(sys, "color"))}>
        <Collage count={5} cells={HUES.map(hue => <span key={hue} className="studio-gallery-card__paint" style={{ background: `var(--area-hue-${hue}-accent)` }} />)} />
      </GalleryCard>
    ) });
    list.push({ key: "release", at: published, name: `Version ${release.version}`, ratio: SQUARE, card: (
      <GalleryCard name={`Version ${release.version}`} detail={openSystem.name} ratio={SQUARE} kind="fill"
        status={<Badge variant="soft" size="sm" tone="success">Live</Badge>}
        onCopy={() => void copyText(`${openSystem.name} ${release.version}: ${RELEASE_KIND_LABEL[release.kind]}. ${release.note}`)}
        more={linkMenu({ page: "history", system: sys, item: release.version }, "the version")} onOpen={go({ page: "history", system: sys, item: release.version })}>
        <span className="studio-gallery-card__page">
          <span className="studio-gallery-card__page-title">{release.version}</span>
          <ul>
            <li>{RELEASE_KIND_LABEL[release.kind]}</li>
            {release.note && release.note !== RELEASE_KIND_LABEL[release.kind] ? <li>{release.note}</li> : null}
            <li>{release.themes.length === 1 ? "One theme" : `${release.themes.length} themes`}: {release.themes.map(entry => entry.name).join(", ")}</li>
            <li>Published {new Date(release.at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</li>
          </ul>
        </span>
      </GalleryCard>
    ) });
    list.push({ key: "type", at: published - 1, name: "Typography", ratio: SQUARE, card: (
      <GalleryCard name="Typography" detail="Area Serif" status={inSystem} ratio={SQUARE} kind="fill"
        onCopy={() => void copyText(`${openSystem.name} typography: ${linkOf(opens(sys, "typography"))}`)} more={linkMenu(opens(sys, "typography"), "Typography")} onOpen={go(opens(sys, "typography"))}>
        <Sheet cells={GLYPHS.map(glyph => <span key={glyph} className="studio-gallery-card__glyph">{glyph}</span>)} />
      </GalleryCard>
    ) });
    list.push({ key: "icons", at: published - 2, name: "Icons", ratio: SQUARE, card: (
      <GalleryCard name="Icons" detail="Outline" status={inSystem} ratio={SQUARE} kind="fill"
        onCopy={() => void copyText(`${openSystem.name} icons: ${linkOf(opens(sys, "icons"))}`)} more={linkMenu(opens(sys, "icons"), "Icons")} onOpen={go(opens(sys, "icons"))}>
        <Sheet cells={[<SystemIcon key="a" />, <FolderIcon key="b" />, <BookmarkIcon key="c" />, <GridIcon key="d" />, <HistoryIcon key="e" />, <SettingsIcon key="f" />, <CopyIcon key="g" />, <LinkIcon key="h" />, <AddIcon key="i" />]} />
      </GalleryCard>
    ) });
    list.push({ key: "accent", at: published - 3, name: "Accent", ratio: SQUARE, card: (
      <GalleryCard name="Accent" detail={used.name} status={inSystem} ratio={SQUARE} kind="color" color="var(--area-accent-bg, var(--area-hue-blue-accent))"
        onCopy={() => void copyText(`${openSystem.name} accent: ${linkOf(opens(sys, "color"))}`)} more={linkMenu(opens(sys, "color"), "Color")} onOpen={go(opens(sys, "color"))} />
    ) });
    return list;
  }, [systems, projects, openSystem, library, item, theme]); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = sorted(entries, view.sort, entry => entry.name, entry => entry.at);
  return (
    <GalleryGrid label="Home" layout={view.layout} ratios={shown.map(entry => entry.ratio)}>
      {shown.map(entry => <div key={entry.key} className="studio-gallery__slot">{entry.card}</div>)}
    </GalleryGrid>
  );
}


export const homeHref = hrefOf({ page: "home" });
