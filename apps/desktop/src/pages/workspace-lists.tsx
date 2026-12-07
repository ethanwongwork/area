/**
 * Projects and Systems (owner, 2026-11-01: "what if the top header portion has home references projects and systems"):
 * two of the Sidebar's four places, each a tab of its own as References is. Since 2026-12-05 each is a gallery of the
 * app's one card (src/gallery-card.tsx; owner: "the systems and projects pages should all be galleries too"): the name, its
 * fact and status along the head, a dropdown, Copy and More at its end, the picture under them. A card opens on a click
 * (⌘ in a tab of its own); More selects it for the Inspector, opens, or copies its link. New project and New system are
 * the bar's, Home's dialogs. The Sidebar lists the same under its rule (src/app-nav.tsx).
 *
 *   ProjectsPage  #projects/<project>   each project drawn in the theme it uses, its pages in the dropdown
 *   SystemsPage   #systems/<system>     each system's themes as published, one at a time in the dropdown
 */
import { useState } from "react";
import { Badge, Button, EmptyState, MenuItem, MenuSeparator, PanelSection } from "@area/react";
import { AddIcon, LinkIcon, OpenIcon } from "@area/icons";
import { canvasAttributes, useStudio, Workspace } from "../studio.tsx";
import { Facts } from "../facts.tsx";
import { SHOWCASE, ScreenFigure } from "../setup-screen.tsx";
import { ThemeScreen } from "../publish.tsx";
import { activeTheme, asLive, liveOf, ORIGIN_LABEL, versionName, type System } from "../systems.ts";
import { systemName } from "../places.ts";
import { linkOf } from "../links.ts";
import type { Project } from "../projects.ts";
import { copyText, GalleryCard, GalleryControls, GalleryGrid, sorted, useGalleryView } from "../gallery-card.tsx";

/** A screen's room: the window's 16:10, the shape a theme's showcase is drawn at. */
const SCREEN = 16 / 10; /* pick */
const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
const time = (iso: string | undefined) => (iso ? Date.parse(iso) : 0) || 0;

export function ProjectsPage() {
  const { projects, systems, item, select, navigate, theme } = useStudio();
  const chosen = projects.find(entry => entry.id === item) ?? null;
  const view = useGalleryView("projects");
  const newProject = () => navigate({ page: "home", item: "new-project" });
  // A project's card draws the theme it uses, as its system publishes it (Home's projectScope).
  const scope = (entry: Project) => {
    const system = systems.find(other => other.id === entry.system);
    const used = system ? asLive(system).themes.find(other => other.id === entry.theme) ?? activeTheme(asLive(system)) : null;
    return used ? { ...canvasAttributes(used.canvas, used.material), "data-area-theme": theme } : { "data-area-theme": theme };
  };
  const shown = sorted(projects, view.sort, entry => entry.name, entry => time(entry.created));
  return (
    <Workspace
      canvasTitle="Projects"
      heading="Projects"
      canvasActions={<GalleryControls view={view}><Button size="sm" variant="ghost" tone="neutral" iconOnly className="studio-bar-icon" icon={<AddIcon />} aria-label="New project" title="New project" onClick={newProject} /></GalleryControls>}
      canvas={
        <div className="studio-sections">
          {projects.length ? (
            <GalleryGrid label="Projects" layout={view.layout} ratios={shown.map(() => SCREEN)}>
              {shown.map(entry => (
                <ProjectCard key={entry.id} project={entry} scope={scope(entry)} selected={chosen?.id === entry.id}
                  onSelect={() => select(entry.id, { replace: true })}
                  onOpen={how => navigate({ page: "project", project: entry.id }, how)} />
              ))}
            </GalleryGrid>
          ) : (
            <EmptyState size="sm" title="No projects yet" description="A project makes new things in one system's published look."
              actions={<Button size="sm" variant="soft" tone="neutral" onClick={newProject}>New project</Button>} />
          )}
        </div>
      }
      inspector={{
        design: chosen ? (<>
          <PanelSection><div className="studio-inspector-actions"><Button size="sm" variant="soft" tone="neutral" onClick={() => navigate({ page: "project", project: chosen.id })}>Open</Button></div></PanelSection>
          <PanelSection heading={chosen.name}>
            <Facts label="Project" items={[["Uses", systemName(chosen.system)], ["Pages", chosen.pages.length], ["Explorations", chosen.explorations.length], ["Versions", chosen.versions.length]]} />
          </PanelSection>
        </>) : (
          <PanelSection heading="Projects"><Facts label="Projects" items={[["Projects", projects.length]]} /></PanelSection>
        ),
      }}
    />
  );
}

/** A project's card: its name, its pages and the system it uses, its pages in the dropdown (one opens it there). */
export function ProjectCard({ project, scope, selected, onSelect, onOpen }: { project: Project; scope: Record<string, string>; selected: boolean; onSelect: () => void; onOpen: (how: { newTab: boolean }) => void }) {
  const { navigate } = useStudio();
  return (
    <GalleryCard name={project.name} detail={plural(project.pages.length, "page")} ratio={SCREEN} kind="screen" selected={selected}
      status={<Badge variant="soft" size="sm" tone="neutral">{systemName(project.system)}</Badge>}
      pick={project.pages.length > 1 ? { label: "Page", value: "", items: [{ value: "", label: "Overview" }, ...project.pages.map(page => ({ value: page.id, label: page.name }))],
        onChange: page => navigate(page ? { page: "project-page", project: project.id, item: page } : { page: "project", project: project.id }) } : undefined}
      onCopy={() => void copyText(`${project.name} (Area project): ${linkOf({ page: "project", project: project.id })}`)}
      more={<>
        <MenuItem icon={<OpenIcon />} onClick={() => onOpen({ newTab: false })}>Open</MenuItem>
        <MenuItem onClick={() => onOpen({ newTab: true })}>Open in a new tab</MenuItem>
        <MenuItem onClick={onSelect}>Show in the Inspector</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<LinkIcon />} onClick={() => void copyText(linkOf({ page: "project", project: project.id }))}>Copy link</MenuItem>
      </>}
      onOpen={onOpen}>
      <ScreenFigure className="studio-theme-card" hold={SHOWCASE} scope={scope} />
    </GalleryCard>
  );
}

export function SystemsPage() {
  const { systems, item, select, navigate } = useStudio();
  const chosen = systems.find(entry => entry.id === item) ?? null;
  const view = useGalleryView("systems");
  const newSystem = () => navigate({ page: "home", item: "new" });
  const shown = sorted(systems, view.sort, entry => entry.name, entry => time(liveOf(entry).at));
  return (
    <Workspace
      canvasTitle="Systems"
      heading="Systems"
      canvasActions={<GalleryControls view={view}><Button size="sm" variant="ghost" tone="neutral" iconOnly className="studio-bar-icon" icon={<AddIcon />} aria-label="New system" title="New system" onClick={newSystem} /></GalleryControls>}
      canvas={
        <div className="studio-sections">
          <GalleryGrid label="Systems" layout={view.layout} ratios={shown.map(() => SCREEN)}>
            {shown.map(entry => (
              <SystemCard key={entry.id} system={entry} selected={chosen?.id === entry.id}
                onSelect={() => select(entry.id, { replace: true })}
                onOpen={how => navigate({ page: "themes", system: entry.id }, how)} />
            ))}
          </GalleryGrid>
        </div>
      }
      inspector={{
        design: chosen ? (<>
          <PanelSection><div className="studio-inspector-actions"><Button size="sm" variant="soft" tone="neutral" onClick={() => navigate({ page: "themes", system: chosen.id })}>Open</Button></div></PanelSection>
          <PanelSection heading={chosen.name}>
            <Facts label="System" items={[["Began from", ORIGIN_LABEL[chosen.origin]], ["Version", versionName(chosen.name, liveOf(chosen).version)], ["Themes", chosen.themes.length]]} />
          </PanelSection>
        </>) : (
          <PanelSection heading="Systems"><Facts label="Systems" items={[["Systems", systems.length]]} /></PanelSection>
        ),
      }}
    />
  );
}

/** A system's card: its name, its live version and Live, its themes in the dropdown (the card draws the one chosen). */
export function SystemCard({ system, selected, onSelect, onOpen }: { system: System; selected: boolean; onSelect: () => void; onOpen: (how: { newTab: boolean }) => void }) {
  const { theme: mode } = useStudio();
  const live = asLive(system);
  const [themeId, setThemeId] = useState(activeTheme(live).id);
  const drawn = live.themes.find(entry => entry.id === themeId) ?? activeTheme(live);
  return (
    <GalleryCard name={system.name} detail={`Version ${liveOf(system).version}`} ratio={SCREEN} kind="screen" selected={selected}
      status={<Badge variant="soft" size="sm" tone="success">Live</Badge>}
      pick={live.themes.length > 1 ? { label: "Theme", value: drawn.id, items: live.themes.map(entry => ({ value: entry.id, label: entry.name })), onChange: setThemeId } : undefined}
      onCopy={() => void copyText(`${system.name} (Area system): ${linkOf({ page: "themes", system: system.id })}`)}
      more={<>
        <MenuItem icon={<OpenIcon />} onClick={() => onOpen({ newTab: false })}>Open</MenuItem>
        <MenuItem onClick={() => onOpen({ newTab: true })}>Open in a new tab</MenuItem>
        <MenuItem onClick={onSelect}>Show in the Inspector</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<LinkIcon />} onClick={() => void copyText(linkOf({ page: "themes", system: system.id }))}>Copy link</MenuItem>
      </>}
      onOpen={onOpen}>
      <ThemeScreen theme={drawn} mode={mode} />
    </GalleryCard>
  );
}
