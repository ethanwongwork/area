/*
 * An image that hands over to `fallback` when it can't load, so a broken picture never shows the browser's own mark
 * (system review C5C-20). Asset card, Asset row, Attachment, File tile and File image show an icon or a drawing
 * in its place; a Chip and a Citation, whose words name them, drop it (RV-04). Avatar's fallback is its initials.
 */
import { useEffect, useRef, useState } from "react";
import type { ImgHTMLAttributes, ReactNode } from "react";
import { imageGlyph, imageGlyphFills } from "./glyph-image.ts";

/** The image icon, drawn as Glyph draws a line glyph; named by the picture's own words where it stands alone for it. */
export function ImageGlyph({ label }: { label?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} focusable="false" data-area-glyph="image">
      {imageGlyph.map((d, i) => imageGlyphFills.includes(i)
        ? <path key={d} d={d} fill="currentColor" stroke="none" />
        : <path key={d} d={d} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
  );
}

export function FallbackImage({ src, alt, fallback, within = image => image, onError, className, ...rest }: ImgHTMLAttributes<HTMLImageElement> & {
  fallback: ReactNode;
  /** What stands around the image and goes with it when it can't load: a chip's or a citation's picture box. */
  within?: (image: ReactNode) => ReactNode;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  const image = useRef<HTMLImageElement>(null);
  // One that failed before this mounted (static markup, the cache) fires no error here.
  useEffect(() => { if (src && image.current?.complete && image.current.naturalWidth === 0) setFailed(src); }, [src]);
  if (failed !== null && failed === src) return <>{fallback}</>;
  return <>{within(<img ref={image} className={className} src={src} alt={alt} {...rest} onError={event => { onError?.(event); setFailed(src ?? null); }} />)}</>;
}
