/** Citation gallery specimens: one variant per tile, each in an answer's prose. docs/specs/citation.md. */
import type { CSSProperties, ReactNode } from "react";
import { Citation, HoverCard, Link, Message, PopoverDescription, PopoverTitle } from "@area/react";
import { BookIcon, LinkIcon } from "@area/icons";

const column: CSSProperties = { inlineSize: "calc(var(--area-space-96) * 4)", maxInlineSize: "100%" };
/* An assistant answer; the citation follows the sentence it supports. A hover card holds block
   content, so its answer is flow content (a div), never a <p> (hover-card.md, "Server rendering"). */
const Answer = ({ children, flow }: { children: ReactNode; flow?: boolean }) => {
  const Text = flow ? "div" : "p";
  return (
    <div style={column}><Message author="assistant" authorName="Assistant">
      <Text>Body text.{children}</Text>
    </Message></div>
  );
};

export const GalleryCitation = () => <Answer><Citation href="#citation" label="Label" title="Title" /></Answer>;
/* ChatGPT's favicon at the start. */
export const GalleryCitationIcon = () => <Answer><Citation href="#citation" icon={<BookIcon size={12} />} label="Label" title="Title" /></Answer>;
/* More sources behind this one: "+2". */
export const GalleryCitationMore = () => <Answer><Citation href="#citation" icon={<BookIcon size={12} />} label="Label" title="Title" more={2} /></Answer>;
/* A long name is cut at 15 characters. */
export const GalleryCitationLong = () => <Answer><Citation href="#citation" icon={<BookIcon size={12} />} label="Label that is too long to fit" title="Title" more={1} /></Answer>;
/* Hover or focus previews the source in a Hover card. */
export const GalleryCitationHoverCard = () => (
  <Answer flow>
    <HoverCard trigger={<Citation href="#citation" icon={<BookIcon size={12} />} label="Label" title="Title" />}>
      <div><PopoverTitle headingLevel={false}>Title</PopoverTitle><PopoverDescription>Description that wraps onto a second line when the source says more about it.</PopoverDescription></div>
      <div className="area-hover-card__meta"><span><LinkIcon /><span>example.com</span></span></div>
    </HoverCard>
  </Answer>
);

/* Footnote: Wikipedia's numbered reference, raised after the word it supports, in an article's prose. */
const article: CSSProperties = { margin: 0, inlineSize: "calc(var(--area-space-96) * 4)", maxInlineSize: "100%" };
export const GalleryCitationFootnote = () => (
  <p style={article}>Body text.<Citation variant="footnote" href="#cite-note-13" label="13" title="Title" /></p>
);
/* Beside an underlined link in the same blue, as Wikipedia's "Systems[13]". */
export const GalleryCitationFootnoteLink = () => (
  <p style={article}>Body text with a <Link ink="blue" href="#gallery-citation-footnote-link">link</Link><Citation variant="footnote" href="#cite-note-4" label="4" /> that continues the paragraph.<Citation variant="footnote" href="#cite-note-5" label="5" /></p>
);
/* In the text's own ink. */
export const GalleryCitationFootnoteInherit = () => (
  <p style={article}>Body text.<Citation variant="footnote" ink="inherit" href="#cite-note-13" label="13" /></p>
);
/* Each other ink, as Link's: blue is the default. */
export const GalleryCitationFootnoteMuted = () => (
  <p style={article}>Body text.<Citation variant="footnote" ink="muted" href="#cite-note-13" label="13" /></p>
);
export const GalleryCitationFootnoteAction = () => (
  <p style={article}>Body text.<Citation variant="footnote" ink="action" href="#cite-note-13" label="13" /></p>
);
export const GalleryCitationFootnotePurple = () => (
  <p style={article}>Body text.<Citation variant="footnote" ink="purple" href="#cite-note-13" label="13" /></p>
);
export const GalleryCitationFootnotePink = () => (
  <p style={article}>Body text.<Citation variant="footnote" ink="pink" href="#cite-note-13" label="13" /></p>
);
export const GalleryCitationFootnoteGreen = () => (
  <p style={article}>Body text.<Citation variant="footnote" ink="green" href="#cite-note-13" label="13" /></p>
);
export const GalleryCitationFootnoteRed = () => (
  <p style={article}>Body text.<Citation variant="footnote" ink="red" href="#cite-note-13" label="13" /></p>
);
export const GalleryCitationFootnoteOrange = () => (
  <p style={article}>Body text.<Citation variant="footnote" ink="orange" href="#cite-note-13" label="13" /></p>
);
export const GalleryCitationFootnoteBrown = () => (
  <p style={article}>Body text.<Citation variant="footnote" ink="brown" href="#cite-note-13" label="13" /></p>
);
/* Hover or focus previews the source, as Wikipedia's reference previews. */
export const GalleryCitationFootnoteHoverCard = () => (
  <div style={article}>Body text.
    <HoverCard trigger={<Citation variant="footnote" href="#cite-note-13" label="13" title="Title" />}>
      <div><PopoverTitle headingLevel={false}>Title</PopoverTitle><PopoverDescription>Description that wraps onto a second line when the source says more about it.</PopoverDescription></div>
      <div className="area-hover-card__meta"><span><LinkIcon /><span>example.com</span></span></div>
    </HoverCard>
  </div>
);
