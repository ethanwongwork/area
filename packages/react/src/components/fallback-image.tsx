/*
 * An image that hands over to `fallback` when it can't load, so a broken picture never shows the browser's own mark
 * (system review C5C-20). Asset card and Attachment share it; Avatar's fallback is its initials.
 */
import { useEffect, useRef, useState } from "react";
import type { ImgHTMLAttributes, ReactNode } from "react";
import { imageGlyph, imageGlyphFills } from "./glyph-image.ts";

/** The image icon, drawn as Glyph draws a line glyph. */
export function ImageGlyph() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false" data-area-glyph="image">
      {imageGlyph.map((d, i) => imageGlyphFills.includes(i)
        ? <path key={d} d={d} fill="currentColor" stroke="none" />
        : <path key={d} d={d} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
  );
}

export function FallbackImage({ src, alt, fallback, onError, className, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { fallback: ReactNode }) {
  const [failed, setFailed] = useState<string | null>(null);
  const image = useRef<HTMLImageElement>(null);
  // One that failed before this mounted (static markup, the cache) fires no error here.
  useEffect(() => { if (src && image.current?.complete && image.current.naturalWidth === 0) setFailed(src); }, [src]);
  if (failed !== null && failed === src) return <>{fallback}</>;
  return <img ref={image} className={className} src={src} alt={alt} {...rest} onError={event => { onError?.(event); setFailed(src ?? null); }} />;
}
