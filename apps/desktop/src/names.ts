/**
 * A name shown for something kept under a kebab-case id (an icon's "arrow-up-left-circle"): sentence case, as every name
 * and label in the app (docs/WRITING.md, "Sentence case everywhere"): "Arrow up left circle". The Icons page and the
 * Library's catalog (library/area-build.ts) both name icons with it, so an icon reads the same in both. Plain and
 * React-free, so the catalog builder runs in node.
 */
export const sentenceName = (id: string) => id ? id[0]!.toUpperCase() + id.slice(1).replaceAll("-", " ") : id;
