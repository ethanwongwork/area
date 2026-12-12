/**
 * The Area folder: all of Area's design system as a catalog, read from the app's real sources
 * (docs/research/companion-layer-2026-11-22/library-plan.md, decision 12). area-build.ts builds it; this module hands it
 * what only the app's pages hold (the Components page's groups, the Patterns' screens, the kits, the Illustrations
 * page's sections, the files the bundle carries).
 *
 * The export's name and type are the contract: `AREA` is a `Catalog` whose root folder's id is "area". It is built the
 * first time its folders or elements are read, not when this module loads, so the pages it reads from have loaded first
 * whatever order the bundle evaluates them in; the build is plain data (no React element, no document text, no demo).
 */
import { KIND_ORDER, kindOf } from "../pages/components.tsx";
import { PATTERNS } from "../pages/examples.tsx";
import { SECTIONS } from "../pages/illustrations.tsx";
import { SCREENS } from "../setup-screen.tsx";
import * as CHAT_KIT from "../chat-kit.tsx";
import * as ACTIVITY_KIT from "../activity-kit.tsx";
import { HELD_FILES, readerOf } from "./area-files.ts";
import { buildArea, type AreaInput } from "./area-build.ts";
import type { Catalog } from "./model.ts";

/** A kit's parts that draw on their own: its exported components that take no props. */
const partsOf = (kit: Record<string, unknown>) => Object.entries(kit)
  .filter(([name, value]) => /^[A-Z]/.test(name) && typeof value === "function" && (value as () => unknown).length === 0).map(([name]) => name);

function input(): AreaInput {
  return {
    files: HELD_FILES,
    kindOf: family => kindOf(family as Parameters<typeof kindOf>[0]),
    kindOrder: KIND_ORDER,
    patterns: PATTERNS.map(entry => ({ id: entry.id, label: entry.label, description: entry.description, families: entry.families,
      ...("width" in entry ? { width: entry.width } : {}), ...("bare" in entry ? { bare: entry.bare } : {}) })),
    screens: Object.entries(SCREENS).map(([id, screen]) => ({ id, label: screen.label })),
    kits: [
      { id: "chat-kit", name: "Chat kit", file: "apps/desktop/src/chat-kit.tsx", parts: partsOf(CHAT_KIT) },
      { id: "activity-kit", name: "Activity kit", file: "apps/desktop/src/activity-kit.tsx", parts: partsOf(ACTIVITY_KIT) },
    ],
    illustrations: SECTIONS.map(section => ({ id: section.id, name: section.name, items: section.items.map(item => ({ id: item.id, name: item.name, frame: item.frame, from: item.from })) })),
    read: readerOf,
  };
}

let built: Catalog | undefined;
const area = () => (built ??= buildArea(input()));

export const AREA: Catalog = {
  root: "area",
  get folders() { return area().folders; },
  get elements() { return area().elements; },
};
