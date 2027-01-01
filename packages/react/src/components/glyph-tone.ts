/** The tone icons Toast draws that no other component does, generated as glyphs.ts is. Do not edit by hand.
 * A module of its own, as glyph-image.ts: every component that draws a glyph carries the whole of glyphs.ts. `dots` are
 * the paths drawn as fills, by index. */
export const toneGlyphs: Record<"error" | "warning" | "octagon-alert" | "sparkle", { paths: readonly string[]; dots: readonly number[] }> = {
  "error": {
    "paths": [
      "M2 8A6 6 0 1 0 14 8A6 6 0 1 0 2 8Z",
      "M6 6L10 10M10 6L6 10"
    ],
    "dots": []
  },
  "warning": {
    "paths": [
      "M7.106 2.553A1 1 0 0 1 8.894 2.553L13.643 12.053A1 1 0 0 1 12.749 13.5H3.251A1 1 0 0 1 2.357 12.053Z",
      "M8 6.25V8.375",
      "M7.125 10.75A0.875 0.875 0 1 0 8.875 10.75A0.875 0.875 0 1 0 7.125 10.75Z"
    ],
    "dots": [
      2
    ]
  },
  "octagon-alert": {
    "paths": [
      "M5.914 2L10.086 2A1 1 0 0 1 10.793 2.293L13.707 5.207A1 1 0 0 1 14 5.914L14 10.086A1 1 0 0 1 13.707 10.793L10.793 13.707A1 1 0 0 1 10.086 14L5.914 14A1 1 0 0 1 5.207 13.707L2.293 10.793A1 1 0 0 1 2 10.086L2 5.914A1 1 0 0 1 2.293 5.207L5.207 2.293A1 1 0 0 1 5.914 2Z",
      "M8 4.5V8.875",
      "M7.125 11.25A0.875 0.875 0 1 0 8.875 11.25A0.875 0.875 0 1 0 7.125 11.25Z"
    ],
    "dots": [
      2
    ]
  },
  "sparkle": {
    "paths": [
      "M8 1.75Q8.75 7.25 14.25 8Q8.75 8.75 8 14.25Q7.25 8.75 1.75 8Q7.25 7.25 8 1.75Z"
    ],
    "dots": []
  }
};
