/**
 * Home (docs/research/app-structure-2026-10-28/README.md, Phase 2; a single-column feed since 2026-10-31, owner: "i do like
 * the general name or concept of home, but just want things to be displayed as almost like a single column feed … a feed
 * of things, updates, notifications, launches, new published work, new projects"), in the fixed first tab. The Sidebar
 * already lists the projects and systems, so Home is what happened: Continue (the last few places), then Latest, a
 * Timeline newest first: changes waiting to publish, each system's publishes (its release notes, drawn as the theme they
 * published), projects started, versions saved, references saved. A system's or project's picture selects it for the
 * Inspector (Open, Rename, Delete) and opens it on a double-click; its title opens it. Notifications from other people
 * and launches by people you follow join the same Timeline when sharing exists.
 *
 * Location: #home, #home/<system or project> for a chosen one, #home/new for New system's dialog, #home/new-project for
 * New project's.
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Alert, Button, Menu, MenuItem, ConfirmDialog, Dialog, Field, Input, PanelSection, Radio, RadioGroup, Select } from "@area/react";
import { AddIcon, FolderIcon, SystemIcon } from "@area/icons";
import { SidebarList, useStudio, Workspace } from "../studio.tsx";
import { LibraryTree, libraryItemOfRow } from "../library/sidebar.tsx";
import { Facts } from "../facts.tsx";
import { activeTheme, asLive, liveOf, ORIGIN_LABEL, versionName, type System, type SystemOrigin } from "../systems.ts";
import { systemName } from "../places.ts";
import { useLibrary } from "./imagery.tsx";
import { GalleryControls, useGalleryView } from "../gallery-card.tsx";
import { HomeGallery } from "./home-gallery.tsx";



/** The three ways to start a system, in the order Home offers them. Import waits for import itself. */
const WAYS: ReadonlyArray<{ origin: Exclude<SystemOrigin, "area">; title: string; description: string; later?: boolean }> = [
  { origin: "starter", title: "From the Area Starter", description: "Area's own values, to change from there." },
  { origin: "described", title: "Describe it", description: "Answer a few questions in a chat; the theme follows." },
  { origin: "import", title: "Import", description: "From Figma, a site or a codebase. Not built yet.", later: true },
];

const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;


export function HomePage() {
  const { item, query, select, navigate, systems, projects, openSystem, changes, createSystem, renameSystem, deleteSystem, createProject } = useStudio();
  const { library } = useLibrary();
  const chosen = systems.find(entry => entry.id === item) ?? null;
  const chosenProject = projects.find(entry => entry.id === item) ?? null;
  // New project's dialog: opened by the Canvas bar, the Projects section or the nav's New project row (#home/new-project).
  const [starting, setStarting] = useState(item === "new-project");
  useEffect(() => { if (item === "new-project") { setStarting(true); select("", { replace: true }); } }, [item]);
  const start = (name: string, system: string, themeId: string) => {
    const made = createProject(name, system, themeId);
    setStarting(false);
    navigate({ page: "project", project: made.id });
  };
  // New system's dialog: opened by a way's card, the Canvas bar or the nav's New system row (#home/new).
  const [making, setMaking] = useState<Exclude<SystemOrigin, "area"> | null>(item === "new" ? "starter" : null);
  useEffect(() => { if (item === "new") { setMaking(way => way ?? "starter"); select("", { replace: true }); } }, [item]);
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const view = useGalleryView("home");

  const open = (target: System) => navigate({ page: "themes", system: target.id });
  const make = (name: string, origin: Exclude<SystemOrigin, "area">) => {
    const made = createSystem(name, origin);
    setMaking(null);
    // A described system opens on its first theme's Setup chat; one from the Starter on its Themes.
    navigate({ page: origin === "described" ? "theme-setup" : "themes", system: made.id });
  };
  const boards = library?.folders ?? [];

  return (
    <Workspace
      canvasTitle="Home"
      // The mock's title (owner, 2026-12-05): the workspace's name over its gallery.
      heading="Area"
      // Under the Sidebar's Projects, the Library's tree (owner, 2026-12-05: the mock's folders are the Library's tree):
      // Area, the projects, the references and the context as folders. A row opens in the Library's tab.
      sidebar={<SidebarList><LibraryTree label="Library" query={query} onOpen={(id, newTab) => navigate({ page: "library", item: libraryItemOfRow(id) }, { newTab })} /></SidebarList>}
      canvasActions={
        <GalleryControls view={view}>
          <Menu aria-label="New" align="end" tooltip="New"
            trigger={<Button size="sm" variant="ghost" tone="neutral" iconOnly className="studio-bar-icon" icon={<AddIcon />} aria-label="New" />}>
            <MenuItem icon={<FolderIcon />} onClick={() => setStarting(true)}>New project</MenuItem>
            <MenuItem icon={<SystemIcon />} onClick={() => setMaking("starter")}>New system</MenuItem>
          </Menu>
        </GalleryControls>
      }
      canvas={<>
        {/* One gallery since 2026-12-05 (owner's mock): Continue's table and Latest's timeline went; what was new is first
            in Recently changed, and the timeline's history is each system's Versions. */}
        <div className="studio-sections studio-home__gallery">
          {changes.length ? (
            <Alert tone="info" title={`${plural(changes.length, "change")} waiting to publish`}
              actions={<Button size="sm" variant="soft" tone="neutral" onClick={() => navigate({ page: "history", system: openSystem.id })}>Review</Button>}>
              {openSystem.name}
            </Alert>
          ) : null}
          <HomeGallery view={view} />
        </div>
        {starting ? <NewProject systems={systems} onCancel={() => setStarting(false)} onCreate={start} /> : null}
        {making ? <NewSystem origin={making} onOriginChange={setMaking} onCancel={() => setMaking(null)} onCreate={make} /> : null}
          {chosen && renaming ? <NameDialog title="Rename system" action="Rename" initial={chosen.name} onCancel={() => setRenaming(false)} onDone={name => { renameSystem(chosen.id, name); setRenaming(false); }} /> : null}
          {chosen && deleting ? (
            <ConfirmDialog open title={`Delete ${chosen.name}?`} tone="danger" confirmLabel="Delete system"
              description="Its folder moves to the Trash, where it can be put back; its tabs close."
              onOpenChange={next => { if (!next) setDeleting(false); }} onConfirm={() => { deleteSystem(chosen.id); setDeleting(false); select("", { replace: true }); }} />
          ) : null}
        </>
      }
      inspector={{
        design: chosenProject ? (
          <>
            <PanelSection>
              <div className="studio-inspector-actions">
                <Button size="sm" variant="soft" tone="neutral" onClick={() => navigate({ page: "project", project: chosenProject.id })}>Open</Button>
              </div>
            </PanelSection>
            <PanelSection heading={chosenProject.name}>
              <Facts label="Project" items={[
                ["Uses", systemName(chosenProject.system)],
                ["Pages", chosenProject.pages.length],
                ["Explorations", chosenProject.explorations.length],
                ["Versions", chosenProject.versions.length],
                ["Made", new Date(chosenProject.created).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })],
              ]} />
            </PanelSection>
          </>
        ) : chosen ? (<>
          <PanelSection>
            <div className="studio-inspector-actions">
              <Button size="sm" variant="soft" tone="neutral" onClick={() => open(chosen)}>Open</Button>
              <Button size="sm" variant="soft" tone="neutral" onClick={() => setRenaming(true)}>Rename</Button>
              {/* The Area system holds the old links and the settings from before systems, so it stays. */}
              {chosen.origin !== "area" ? <Button size="sm" variant="soft" tone="danger" onClick={() => setDeleting(true)}>Delete</Button> : null}
            </div>
          </PanelSection>
          <PanelSection heading={chosen.name}>
            <Facts label="System" items={[
              ["Themes", chosen.themes.length],
              ["Uses", activeTheme(chosen).name],
              ["Live", versionName(chosen.name, liveOf(chosen).version)],
              ["Began from", ORIGIN_LABEL[chosen.origin]],
              ["Made", new Date(chosen.created).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })],
              ["Saved in", `Systems/${chosen.id}/system.json`],
            ]} />
          </PanelSection>
        </>) : (
          <PanelSection heading="Home">
            <Facts label="Workspace" items={[
              ["Projects", projects.length],
              ["Systems", systems.length],
              ["Collections", boards.length],
              ["Open system", openSystem.name],
            ]} />
          </PanelSection>
        ),
      }}
    />
  );
}

/** New system's dialog: how it starts (Import stays a stub) and its name. */
function NewSystem({ origin, onOriginChange, onCancel, onCreate }: {
  origin: Exclude<SystemOrigin, "area">; onOriginChange: (origin: Exclude<SystemOrigin, "area">) => void; onCancel: () => void; onCreate: (name: string, origin: Exclude<SystemOrigin, "area">) => void;
}) {
  const [name, setName] = useState("");
  const field = useNameFocus();
  const submit = (event?: FormEvent) => { event?.preventDefault(); onCreate(name.trim() || "Untitled system", origin); };
  return (
    <Dialog open onOpenChange={next => { if (!next) onCancel(); }} title="New system" description="A system is the look and the rules a product is built with."
      footer={<><Button variant="ghost" tone="neutral" onClick={onCancel}>Cancel</Button><Button onClick={() => submit()}>{origin === "described" ? "Create and describe" : "Create system"}</Button></>}>
      <form className="studio-home__form" onSubmit={submit}>
        <Field label="Name"><Input ref={field} fullWidth placeholder="Untitled system" value={name} onChange={event => setName(event.target.value)} /></Field>
        <RadioGroup label="Start" value={origin} onValueChange={value => onOriginChange(value as Exclude<SystemOrigin, "area">)}>
          {WAYS.map(way => <Radio key={way.origin} variant="card" value={way.origin} label={way.title} description={way.description} disabled={way.later} />)}
        </RadioGroup>
      </form>
    </Dialog>
  );
}

/** New project's dialog: its name, and the system and theme it uses (as published). */
function NewProject({ systems, onCancel, onCreate }: { systems: readonly System[]; onCancel: () => void; onCreate: (name: string, system: string, theme: string) => void }) {
  const [name, setName] = useState("");
  const [systemId, setSystemId] = useState(systems[0]!.id);
  const system = asLive(systems.find(entry => entry.id === systemId) ?? systems[0]!);
  const [themeId, setThemeId] = useState(activeTheme(system).id);
  const field = useNameFocus();
  const submit = (event?: FormEvent) => { event?.preventDefault(); onCreate(name.trim() || "Untitled project", system.id, system.themes.some(entry => entry.id === themeId) ? themeId : activeTheme(system).id); };
  return (
    <Dialog open onOpenChange={next => { if (!next) onCancel(); }} title="New project" description="A project uses one system, as it is published, to make new things and try big changes."
      footer={<><Button variant="ghost" tone="neutral" onClick={onCancel}>Cancel</Button><Button onClick={() => submit()}>Create project</Button></>}>
      <form className="studio-home__form" onSubmit={submit}>
        <Field label="Name"><Input ref={field} fullWidth placeholder="Untitled project" value={name} onChange={event => setName(event.target.value)} /></Field>
        <Field label="System">
          <Select fullWidth value={system.id} onChange={event => { const next = asLive(systems.find(entry => entry.id === event.currentTarget.value) ?? systems[0]!); setSystemId(next.id); setThemeId(activeTheme(next).id); }}>
            {systems.map(entry => <option key={entry.id} value={entry.id}>{versionName(entry.name, liveOf(entry).version)}</option>)}
          </Select>
        </Field>
        <Field label="Theme">
          <Select fullWidth value={themeId} onChange={event => setThemeId(event.currentTarget.value)}>
            {system.themes.map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
          </Select>
        </Field>
      </form>
    </Dialog>
  );
}

/**
 * The name field takes focus once its dialog is open, its text chosen to retype. Dialog opens its modal in an effect, which
 * focuses the close; this effect, its parent's, runs after it.
 */
export function useNameFocus(select = false) {
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => { field.current?.focus(); if (select) field.current?.select(); }, []);
  return field;
}

/** A name to type, for renaming. */
export function NameDialog({ title, action, initial, onCancel, onDone }: { title: string; action: string; initial: string; onCancel: () => void; onDone: (name: string) => void }) {
  const [name, setName] = useState(initial);
  const field = useNameFocus(true);
  const submit = (event?: FormEvent) => { event?.preventDefault(); if (name.trim()) onDone(name.trim()); };
  return (
    <Dialog open onOpenChange={next => { if (!next) onCancel(); }} title={title}
      footer={<><Button variant="ghost" tone="neutral" onClick={onCancel}>Cancel</Button><Button disabled={!name.trim()} onClick={() => submit()}>{action}</Button></>}>
      <form className="studio-home__form" onSubmit={submit}>
        <Field label="Name"><Input ref={field} fullWidth value={name} onChange={event => setName(event.target.value)} /></Field>
      </form>
    </Dialog>
  );
}
