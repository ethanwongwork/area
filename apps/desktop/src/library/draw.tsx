/**
 * What every drawing reads besides its state (element-kit.tsx `DrawContext`): the reference images a photo kind shows,
 * and the theme. One value for the whole Library, given once by the page, so a memoised card never receives a fresh
 * object: it changes only when the theme or the images change, which every card must show anyway.
 */
import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { DrawContext } from "../element-kit.tsx";
import { useStudio } from "../studio.tsx";
import { url, useLibrary as useImageLibrary } from "../pages/imagery.tsx";

const Draw = createContext<DrawContext>({ image: () => undefined, theme: "light" });

export function DrawProvider({ children }: { children: ReactNode }) {
  const { library, error } = useImageLibrary();
  const ready = Boolean(library || error);
  const { theme } = useStudio();
  const images = library?.items;
  const value = useMemo<DrawContext>(() => ({
    image: index => images?.length ? url(images[index % images.length]!.thumb) : undefined,
    // A picture's own shape, for the Gallery's Flow view (element-kit.tsx `shapeOf`).
    ratio: index => { const item = images?.length ? images[index % images.length] : undefined; return item?.width && item.height ? item.width / item.height : undefined; },
    theme,
    ready,
  }), [images, theme, ready]);
  return <Draw.Provider value={value}>{children}</Draw.Provider>;
}

/** The Library's draw context. */
export const useDraw = () => useContext(Draw);
