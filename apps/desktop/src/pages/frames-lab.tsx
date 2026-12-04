/**
 * Labs › Frames (owner, 2026-12-01: "a feed of every single component in a frame, with each frame styled like this image
 * … a dropdown menu or multiple in the top left and potentially the right, the name of the component or design visual
 * on the bottom left, and a badge/information/control/button on the bottom right TBD. i am considering updating the
 * design to this for all the design items and just calling them 'frames'").
 *
 * Every component family in one Design card, look="frame" (packages/styles design-card.css): a flat well, the family's
 * variants in a ghost dropdown at the top start, a light or dark stage at the top end (the frame and its design together), on
 * hover only (owner, 2026-12-01: "no need to keep a constant light and dark mode switcher"), the
 * family's name at the bottom start and, at the bottom end, the control the header picks (Copy code, the status badge
 * or the variant count) while the owner decides. Grouped by kind, as Components is. A frame draws its design only once
 * it nears the view (useNear), as the Components overview does.
 *
 * Location: #labs/frames.
 */
import { Component, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Button, CopyButton, CustomSelect, DesignCard, Segmented } from "@area/react";
import { MoonIcon, SunIcon } from "@area/icons";
import SNIPPETS from "virtual:demo-snippets";
import { useStudio, Workspace } from "../studio.tsx";
import { CanvasSection, StatusBadge, useNear } from "../tile.tsx";
import { specimenScope } from "../specimen-scope.tsx";
// @ts-expect-error — the content modules are untyped JavaScript.
import { componentStatus } from "../content/component-status.mjs";
import { Demo, FAMILIES, familyTiles, KIND_ORDER, kindOf } from "./components.tsx";

type FrameSize = "s" | "m" | "l";
type FrameShape = "square" | "wide";
type FrameEnd = "copy" | "status" | "count";

/** A frame's least width at each size: two, three and four across a 1440 window with both panels. */
const FRAME_MIN: Record<FrameSize, number> = { s: 240, m: 320, l: 440 }; /* pick: the feed's card grid, 260 ± a step */
const STATUS_LABEL = { complete: "Complete", review: "In review", unrefined: "Unrefined" } as const;
const STATUS_MARK = { complete: "published", review: "review", unrefined: "none" } as const;

/** One demo failing shows on its frame instead of taking the feed down. */
class FrameBoundary extends Component<{ children: ReactNode }, { error?: Error }> {
  override state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) { return { error }; }
  override render() { return this.state.error ? <p className="studio-tile-error">{this.state.error.message}</p> : this.props.children; }
}

function FamilyFrame({ slug, name, end, shape, appTheme }: { slug: string; name: string; end: FrameEnd; shape: FrameShape; appTheme: "light" | "dark" }) {
  const tiles = familyTiles(slug);
  const [tileId, setTileId] = useState(tiles[0]?.id ?? "");
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  const shown = theme ?? appTheme;
  const tile = tiles.find(entry => entry.id === tileId) ?? tiles[0];
  const holder = useRef<HTMLDivElement>(null);
  const near = useNear(holder);
  const scope = specimenScope();
  const status = componentStatus(slug) as keyof typeof STATUS_LABEL;
  const items = useMemo(() => tiles.map(entry => ({ value: entry.id, label: entry.label })), [tiles]);
  if (!tile) return null;
  const endControl = end === "copy"
    ? <CopyButton size="sm" variant="soft" value={SNIPPETS[tile.demo] ?? ""} label="Copy code">Code</CopyButton>
    : end === "status"
      ? <StatusBadge status={STATUS_MARK[status] ?? "none"} size="sm">{STATUS_LABEL[status] ?? "In review"}</StatusBadge>
      : <span className="frames-fact">{tiles.length === 1 ? "1 variant" : `${tiles.length} variants`}</span>;
  return (
    <div ref={holder} className="frames-item">
      {/* Remounted once near: a card measured empty lays its design out at the field width for good. */}
      <DesignCard key={near ? "drawn" : "waiting"} look="frame" kind="part" aspect={shape} name={name} detail={null} data-area-theme={shown}
        aria-label={`${name}, ${tile.label}`}
        controls={tiles.length > 1
          ? <CustomSelect variant="ghost" size="sm" items={items} value={tile.id} onValueChange={value => setTileId(value)} aria-label={`${name} variant`} />
          : <span className="frames-fact frames-fact--control">{tile.label}</span>}
        controlsEnd={<Button size="sm" variant="soft" tone="neutral" iconOnly icon={shown === "dark" ? <SunIcon /> : <MoonIcon />}
          aria-label={shown === "dark" ? "Light stage" : "Dark stage"} title={shown === "dark" ? "Light stage" : "Dark stage"} onClick={() => setTheme(shown === "dark" ? "light" : "dark")} />}
        reveal
        actions={endControl}
        designProps={scope as Record<string, string | undefined>}>
        {near ? <FrameBoundary key={tile.id}><Demo name={tile.demo} /></FrameBoundary> : null}
      </DesignCard>
    </div>
  );
}

export function FramesLabPage() {
  const { theme } = useStudio();
  const [size, setSize] = useState<FrameSize>("m");
  const [shape, setShape] = useState<FrameShape>("wide");
  const [end, setEnd] = useState<FrameEnd>("copy");
  const groups = useMemo(() => KIND_ORDER.map(kind => [kind, FAMILIES.filter(family => kindOf(family) === kind)] as const).filter(([, list]) => list.length), []);
  return (
    <Workspace
      canvasTitle="Frames"
      canvasActions={
        <>
          <CustomSelect variant="ghost" size="sm" aria-label="Bottom end" value={end} onValueChange={value => setEnd(value as FrameEnd)}
            items={[{ value: "copy", label: "Copy code" }, { value: "status", label: "Status" }, { value: "count", label: "Variant count" }]} />
          <Segmented size="sm" aria-label="Shape" value={shape} onValueChange={value => setShape(value as FrameShape)}
            items={[{ value: "square", label: "Square" }, { value: "wide", label: "Wide" }]} />
          <Segmented size="sm" aria-label="Size" value={size} onValueChange={value => setSize(value as FrameSize)}
            items={[{ value: "s", label: "S" }, { value: "m", label: "M" }, { value: "l", label: "L" }]} />
        </>
      }
      canvas={
        <div className="studio-sections studio-feed frames-feed" style={{ "--_min": `${FRAME_MIN[size]}px` } as CSSProperties}>
          {groups.map(([kind, families]) => (
            <CanvasSection key={kind} id={`frames-${kind.toLowerCase().replace(/[^a-z]+/g, "-")}`} title={kind} count={families.length}>
              <div className="frames-grid">
                {families.map(family => <FamilyFrame key={family.slug} slug={family.slug} name={family.name} end={end} shape={shape} appTheme={theme === "dark" ? "dark" : "light"} />)}
              </div>
            </CanvasSection>
          ))}
        </div>
      }
    />
  );
}
