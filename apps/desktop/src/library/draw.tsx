/**
 * What every drawing reads besides its state (element-kit.tsx `DrawContext`): the reference images a photo kind shows,
 * and the theme. One value for the whole Library, given once by the page, so a memoised card never receives a fresh
 * object: it changes only when the theme or the images change, which every card must show anyway.
 */
import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import type { DrawContext } from "../element-kit.tsx";
import { useStudio } from "../studio.tsx";
import { nameOf, url, useLibrary as useImageLibrary, type Library } from "../pages/imagery.tsx";
import { addCollections } from "./store.ts";

/** The imagery library's sections as the Library's collections: each pin a picture by its index, in the board's order. */
function collectionsOf(library: Library) {
  return library.folders.map(folder => ({
    id: folder.id, name: folder.name,
    pins: library.items.map((item, index) => ({ item, index })).filter(({ item }) => item.folder === folder.id)
      .sort((a, b) => a.item.order - b.item.order)
      .map(({ item, index }) => ({ id: item.id, index, name: nameOf(item), keywords: [folder.name, item.source].filter(Boolean) })),
  })).filter(collection => collection.pins.length);
}

const Draw = createContext<DrawContext>({ image: () => undefined, theme: "light" });

export function DrawProvider({ children }: { children: ReactNode }) {
  const { library, error } = useImageLibrary();
  const ready = Boolean(library || error);
  const { theme } = useStudio();
  const images = library?.items;
  useEffect(() => { if (library) addCollections(collectionsOf(library)); }, [library]);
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
