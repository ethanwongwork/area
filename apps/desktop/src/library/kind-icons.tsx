/**
 * Kind icons (plan decision 3; owner, 2026-11-25: "showing each item (maybe use custom color icons …)"): every kind in
 * src/element-kinds.ts has its own glyph, and the kinds of one group share one color, so a list reads by color first and
 * glyph second. Plain folders, context and files are the neutral icon ink.
 *
 * Colors are the hue inks (`--area-hue-<hue>-text`, Tag's words), 4.4:1 or more on the Sidebar at rest, hovered and
 * current, light and dark (measured; styles/library-sidebar.css). The color is a class on the glyph (styles/library-sidebar.css), so the same icon
 * reads the same in the tree, the tabs, breadcrumbs and list rows.
 *
 * Two kinds show themselves instead (owner's note: "showing each item"): an icon is drawn as its own glyph, in the
 * marks' red, and a color as a small swatch of its own paint, as a file browser shows a file's picture. A list of 820
 * icons or 600 colors then reads row by row, not as one repeated star or drop.
 *
 * Each icon is one React element made once and reused wherever it is drawn: a tree of thousands of rows builds one per
 * row at most, cached by id.
 */
import type { CSSProperties, ReactNode } from "react";
import {
  AgentIcon, AppWindowIcon, BackgroundBlurIcon, BarChartIcon, BlendIcon, BlocksIcon, BookIcon, BookmarkIcon, CameraIcon,
  CaseSensitiveIcon, ClipboardListIcon, ColorIcon, ColumnsIcon, CompassIcon, ComponentIcon, CornerIcon, CubeIcon,
  DesktopIcon, DevicesIcon, DocumentIcon, DotsFourIcon, FileCodeIcon, FileSearchIcon, FlagIcon, FlowIcon, FolderIcon,
  GapIcon, HeadingIcon, HeartIcon, HomeIcon, ImageIcon, LayoutTemplateIcon, LibraryIcon, LinkIcon, MailIcon,
  MegaphoneIcon, MotionIcon, PaintbrushIcon, PaletteIcon, PenToolIcon, PhoneIcon, PilcrowIcon, PresentationIcon,
  PrinterIcon, QuoteIcon, RectangleVerticalIcon, ShadowIcon, ShapesIcon, SmileIcon, SquareSmileIcon, StampIcon,
  StarIcon, StrokeWeightIcon, SwatchBookIcon, SystemIcon, TableIcon, TextIcon, TextSizeIcon, VideoIcon, type IconProps,
} from "@area/icons";
import * as APPROVED from "@area/icons";
import * as IN_REVIEW from "@area/icons/review";
import { icons as ICON_META } from "@area/icons/meta";
import { KIND, type ElementGroup } from "../element-kinds.ts";
import { element, folder } from "./catalog.ts";
import type { FolderKind, Location } from "./model.ts";

/** A group's hue: one of the hue icon roles, or the neutral icon ink. */
export type KindTone = "pink" | "orange" | "brown" | "red" | "green" | "purple" | "yellow" | "blue" | "neutral";

/** Eight hues for the eleven groups (type and words are both text; imagery and marketing both pictures), neutral for files. */
export const GROUP_TONES: Record<ElementGroup, KindTone> = {
  color: "pink", type: "orange", words: "orange", foundations: "brown", marks: "red", imagery: "green", marketing: "green",
  components: "purple", screens: "yellow", folders: "blue", files: "neutral",
};

type Icon = (props: IconProps) => ReactNode;
const GLYPHS: Record<string, Icon> = {
  // Color
  color: ColorIcon, ramp: SwatchBookIcon, palette: PaletteIcon, gradient: BlendIcon,
  // Type
  typeface: CaseSensitiveIcon, "type-style": TextSizeIcon, "type-ramp": HeadingIcon, glyph: TextIcon,
  // Foundations
  spacing: GapIcon, corner: CornerIcon, elevation: ShadowIcon, stroke: StrokeWeightIcon, motion: MotionIcon, grid: ColumnsIcon,
  material: BackgroundBlurIcon,
  // Icons and logos
  icon: StarIcon, "icon-set": ShapesIcon, emoji: SmileIcon, logo: StampIcon, "app-icon": SquareSmileIcon, texture: DotsFourIcon,
  // Imagery
  illustration: PenToolIcon, "illustration-style": PaintbrushIcon, photo: ImageIcon, "photo-style": CameraIcon, render: CubeIcon,
  video: VideoIcon,
  // Components
  component: ComponentIcon, pattern: BlocksIcon, chart: BarChartIcon,
  // Screens
  screen: DesktopIcon, phone: PhoneIcon, page: AppWindowIcon, template: LayoutTemplateIcon, flow: FlowIcon, slide: PresentationIcon,
  email: MailIcon,
  // Marketing
  poster: RectangleVerticalIcon, social: HeartIcon, ad: MegaphoneIcon, mockup: DevicesIcon, print: PrinterIcon,
  // Words
  voice: QuoteIcon, copy: PilcrowIcon,
  // Files
  guideline: BookIcon, research: FileSearchIcon, data: TableIcon, code: FileCodeIcon, instructions: AgentIcon, brief: ClipboardListIcon,
  link: LinkIcon,
  // Folders
  system: SystemIcon, project: FolderIcon, campaign: FlagIcon, board: BookmarkIcon,
};

const draw = (Glyph: Icon, tone: KindTone): ReactNode => <Glyph className="lib-kind" data-tone={tone} />;

const KIND_ICONS = new Map<string, ReactNode>();
for (const [kind, Glyph] of Object.entries(GLYPHS)) KIND_ICONS.set(kind, draw(Glyph, GROUP_TONES[KIND.get(kind)?.group ?? "files"]));
const FALLBACK = draw(DocumentIcon, "neutral");

/** A folder's icon by its kind: the four folder kinds in the folders' blue; context and a plain folder in the neutral ink. */
const FOLDER_ICONS: Record<FolderKind, ReactNode> = {
  system: KIND_ICONS.get("system"), project: KIND_ICONS.get("project"), campaign: KIND_ICONS.get("campaign"), board: KIND_ICONS.get("board"),
  context: draw(LibraryIcon, "neutral"), folder: draw(FolderIcon, "neutral"),
};
const HOME = <HomeIcon />, DISCOVER = <CompassIcon />;

/** A kind's icon in its group's color (a file kind's in the neutral ink). The same element every call. */
export const kindIcon = (kind: string): ReactNode => KIND_ICONS.get(kind) ?? FALLBACK;
/** The hue a kind's icon is drawn in. */
export const kindTone = (kind: string): KindTone => GROUP_TONES[KIND.get(kind)?.group ?? "files"];
const ICON_COMPONENTS = { ...IN_REVIEW, ...APPROVED } as unknown as Record<string, Icon>;
const ICON_COMPONENT = new Map(ICON_META.map(meta => [meta.name, ICON_COMPONENTS[meta.component]]));

/** An element's own picture when its kind has one small enough for a row: an icon's glyph, a color's swatch. */
function ownIcon(kind: string, state: Readonly<Record<string, string | undefined>> | undefined): ReactNode | undefined {
  if (kind === "icon" && state?.icon) { const Glyph = ICON_COMPONENT.get(state.icon); return Glyph ? draw(Glyph, kindTone("icon")) : undefined; }
  if (kind === "color") {
    const paint = state?.token ? `var(${state.token})` : state?.hue && state.level ? `var(--area-${state.hue}-${state.level})` : undefined;
    // A 12 swatch in the 16 icon box, the row icon's optical size; its edge holds it on any ground.
    return paint ? <span className="lib-swatch" style={{ "--_swatch": paint } as CSSProperties} /> : undefined;
  }
  return undefined;
}
const OWN = new Map<string, { base: unknown; icon: ReactNode }>();

/** The icon for a folder's or an element's id: a folder's by its kind; an element's own picture, else its kind's. */
export function iconOfId(id: string): ReactNode {
  const entry = folder(id);
  if (entry) return FOLDER_ICONS[entry.kind];
  const base = element(id);
  if (!base) return FALLBACK;
  const cached = OWN.get(id);
  if (cached && cached.base === base) return cached.icon;
  const icon = ownIcon(base.kind, base.state) ?? kindIcon(base.kind);
  OWN.set(id, { base, icon });
  return icon;
}
/** The icon for a location (a tab's). Home and Discover are the permanent nav's own, in the row's ink. */
export const iconOfLocation = (at: Location): ReactNode => at.place === "home" ? HOME : at.place === "discover" ? DISCOVER : iconOfId(at.id);
