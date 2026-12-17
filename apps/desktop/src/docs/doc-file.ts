/**
 * A document's file, as the page says it (src/pages/documents.tsx; the file itself is read and written by
 * electron/docs.cjs): how long a change waits before it is written, and the words for where the saving stands.
 */

/** A change is written this long after the last one, so typing is one write, not one a letter. */
export const SAVE_AFTER = 600;

/** saved: the file holds what is shown. waiting, saving: a change is on its way. refused: the file wouldn't take it. */
export type SaveState = "saved" | "waiting" | "saving" | "refused";

export const saveWords = (state: SaveState) => state === "saved" ? "Saved" : state === "refused" ? "Not saved" : "Saving";

/** Whether a path names a document: a file ending `.area.md`. */
export const isDocument = (path: string) => /[^/]\.area\.md$/i.test(path);
