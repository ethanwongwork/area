# Filled-variant audit

## Treatments

| Class | What it is | Icons |
|---|---|---|
| line | Line glyph: every stroke at 1.5, dots grown (no solid) | 250 |
| slashed | Slashed: a solid body parted from the shared slash (fill + slash gap) | 36 |
| front-halo | Front part parted by a halo (data-halo solid or halo line) from the solid behind | 68 |
| subject-in-frame | Frame or container kept as lines, a small subject or accessory filled (solid under 40% of the silhouette) | 36 |
| body+parts | Solid body with secondary parts kept as lines (handles, tabs, pegs, stems, lids) | 260 |
| body+layers | Solid body with layer cuts or gaps (faces of equal standing, a part in front) | 52 |
| body+knockout | Solid body with marks knocked out (knockout, hole, inset) | 142 |
| solid | Solid body, nothing cut and no lines beside it | 63 |

Every icon's class and features: `data/measures.json` (cls, features). Sheets: `sheets/class-<name>-NN.png`.

## Findings per rule

| Rule | warn | info | icons |
|---|---|---|---|
| filled/balance | 1 | 0 | 1 |
| filled/buried-detail | 2 | 1 | 2 |
| filled/centroid-shift | 0 | 12 | 12 |
| filled/counter | 1 | 0 | 1 |
| filled/family | 2 | 9 | 11 |
| filled/hairline-space | 6 | 2 | 4 |
| filled/knockout-end | 7 | 10 | 6 |
| filled/knockout-width | 6 | 0 | 6 |
| filled/lost-detail | 3 | 0 | 2 |
| filled/master-islands | 8 | 0 | 6 |
| filled/missed-fill | 0 | 35 | 35 |
| filled/modifier | 4 | 0 | 4 |
| filled/part-treatment | 12 | 1 | 11 |
| filled/silhouette | 20 | 4 | 23 |
| filled/slash | 0 | 5 | 5 |
| filled/slash-body | 1 | 0 | 1 |
| filled/sliver | 37 | 43 | 48 |
| filled/weight-ratio | 1 | 1 | 2 |

### Knockout channel widths

Median width of every negative element (knockout, inset, cut, gap) measured inside the solid, to 1/16:

| width | elements |
|---|---|
| 1.125 | 361 |
| 1.250 | 1 |

Canonical: 1.125 (one line; samples where another cut crosses are left out). Off it by more than 0.09 (median 0.6–1.7): gif element 3 (knockout) 1.231.

## Defects

**aperture**

- aperture · filled/knockout-end: element 1 (knockout) leaves the solid at 7.438,13.974 with a 0.781 opening (a rounded notch, not a square run-out). *Fix:* Put element 1's end on the solid's centre-line (within 0.15) so the generator adds the square 1px run-out, or keep the end inside with ≥ 1.125 of fill.
- aperture · filled/knockout-end: element 1 (knockout) leaves the solid at 8.562,2.026 with a 0.781 opening (a rounded notch, not a square run-out). *Fix:* Put element 1's end on the solid's centre-line (within 0.15) so the generator adds the square 1px run-out, or keep the end inside with ≥ 1.125 of fill.

**banknote**

- banknote · filled/lost-detail: element 3 (inset) runs 0.85 outside the solid: that part of the mark is drawn nowhere in the filled variant. *Fix:* Split element 3: keep the part over the body as the knockout and add the part beyond as data-filled="stroke" ink (cut flush with data-clip or a butt end), or make the mark an inset wholly on the body (construction-system: overlapping elements).
- banknote · filled/lost-detail: element 3 (inset) runs 0.8 outside the solid: that part of the mark is drawn nowhere in the filled variant. *Fix:* Split element 3: keep the part over the body as the knockout and add the part beyond as data-filled="stroke" ink (cut flush with data-clip or a butt end), or make the mark an inset wholly on the body (construction-system: overlapping elements).

**bike**

- bike · filled/hairline-space: space thinner than 0.8 L (1.727 u², 2.813 long) at 9.979,8.926. *Fix:* Rule 5: no white narrower than 0.8 L except a designed gap or knockout (one line): draw it to the other part's centre-line so the space closes, or open it to one line.
- bike · filled/hairline-space: space thinner than 0.8 L (0.906 u², 1.688 long) at 5.977,8.773. *Fix:* Rule 5: no white narrower than 0.8 L except a designed gap or knockout (one line): draw it to the other part's centre-line so the space closes, or open it to one line.

**bold**

- bold · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 2.906 u² near 3.594,8.031. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).

**book**

- book · filled/silhouette: filled ink box bottom edge moves -0.551 from the outline's. *Fix:* The filled variant must keep the outline's outer shape: draw the missing part (a part that became negative space or was dropped) or clip the part that grew.
- book · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.188 long) at 7.233,12.242. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- book · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.188 long) at 8.767,12.242. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**bookmark**

- bookmark-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 12.836,10.089. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**brain**

- brain-circuit · filled/knockout-end: element 2 (knockout) leaves the solid at 3.512,5.5 with a 0.656 opening (a rounded notch, not a square run-out). *Fix:* Put element 2's end on the solid's centre-line (within 0.15) so the generator adds the square 1px run-out, or keep the end inside with ≥ 1.125 of fill.
- brain-circuit · filled/knockout-end: element 2 (knockout) leaves the solid at 12.488,10.5 with a 0.656 opening (a rounded notch, not a square run-out). *Fix:* Put element 2's end on the solid's centre-line (within 0.15) so the generator adds the square 1px run-out, or keep the end inside with ≥ 1.125 of fill.
- brain-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 7.211,4.464. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- brain · filled/knockout-end: element 2 (knockout) leaves the solid at 3.512,5.5 with a 0.656 opening (a rounded notch, not a square run-out). *Fix:* Put element 2's end on the solid's centre-line (within 0.15) so the generator adds the square 1px run-out, or keep the end inside with ≥ 1.125 of fill.
- brain · filled/knockout-end: element 2 (knockout) leaves the solid at 12.488,10.5 with a 0.656 opening (a rounded notch, not a square run-out). *Fix:* Put element 2's end on the solid's centre-line (within 0.15) so the generator adds the square 1px run-out, or keep the end inside with ≥ 1.125 of fill.

**calendar**

- calendar-check · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 4.309 u² near 12.844,13.031. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).
- calendar-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 8.911,6.164. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- calendar-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 13.836,11.089. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- calendar-remove · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 2.613 u² near 12.156,13.656. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).

**camera**

- camera-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 14.336,11.589. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**captions**

- captions-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 5.911,3.164. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**chat**

- chat-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 4.911,2.164. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**cloud**

- cloud-add · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 0.754 u² near 14.219,8.656. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).
- cloud-alert · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 7.883 u² near 13.469,9.219. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).
- cloud-check · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 0.609 u² near 13.406,11.906. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).
- cloud-x · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 0.289 u² near 14.469,9.531. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).

**database**

- database-add · filled/knockout-width: element 4 (gap) is pinched to 0 (10th percentile; median 1.118) inside the solid: ink inside the channel near 11.457,10.729 (an island of fill where cuts meet, or a line drawn over it). *Fix:* Where cuts meet, end them on each other's centre-lines (or extend one through the junction) so no fill is left between them; where an unmarked line crosses element 4, mark that line data-filled="line" (outline only).
- database-check · filled/knockout-width: element 4 (gap) is pinched to 0.177 (10th percentile; median 1.118) inside the solid: ink inside the channel near 9.075,11.147 (an island of fill where cuts meet, or a line drawn over it). *Fix:* Where cuts meet, end them on each other's centre-lines (or extend one through the junction) so no fill is left between them; where an unmarked line crosses element 4, mark that line data-filled="line" (outline only).
- database-cog · filled/knockout-width: element 4 (gap) is pinched to 0 (10th percentile; median 1.118) inside the solid: ink inside the channel near 9.588,11.097 (an island of fill where cuts meet, or a line drawn over it). *Fix:* Where cuts meet, end them on each other's centre-lines (or extend one through the junction) so no fill is left between them; where an unmarked line crosses element 4, mark that line data-filled="line" (outline only).
- database-search · filled/knockout-width: element 4 (gap) is pinched to 0 (10th percentile; median 1.118) inside the solid: ink inside the channel near 8.49,11.179 (an island of fill where cuts meet, or a line drawn over it). *Fix:* Where cuts meet, end them on each other's centre-lines (or extend one through the junction) so no fill is left between them; where an unmarked line crosses element 4, mark that line data-filled="line" (outline only).
- database-warning · filled/knockout-width: element 4 (gap) is pinched to 0 (10th percentile; median 1.125) inside the solid: ink inside the channel near 11.457,10.729 (an island of fill where cuts meet, or a line drawn over it). *Fix:* Where cuts meet, end them on each other's centre-lines (or extend one through the junction) so no fill is left between them; where an unmarked line crosses element 4, mark that line data-filled="line" (outline only).
- database-x · filled/knockout-width: element 4 (gap) is pinched to 0 (10th percentile; median 1.118) inside the solid: ink inside the channel near 10.277,10.998 (an island of fill where cuts meet, or a line drawn over it). *Fix:* Where cuts meet, end them on each other's centre-lines (or extend one through the junction) so no fill is left between them; where an unmarked line crosses element 4, mark that line data-filled="line" (outline only).

**document**

- document-add · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 1.852 u² near 11.969,13.906. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).
- document-check · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 6.438 u² near 11.531,13.406. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).
- document-dismiss · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 1.48 u² near 11.156,14.281. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).
- document-remove · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 5.449 u² near 11.156,13.781. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).

**file**

- file-audio · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 1.699 u² near 12.406,13.594. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).
- file-diff · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 0.871 u² near 12.281,13.344. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).
- file-question · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 3.199 u² near 12.656,12.156. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).
- file-warning · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 2.984 u² near 12.719,12.156. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).

**flag**

- flag-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 4.911,2.164. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**flask**

- flask-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 9.836,7.089. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**folder**

- folder-check · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 4.082 u² near 13.469,12.469. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).
- folder-remove · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 1.785 u² near 12.406,13.281. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).
- folder-user · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 0.301 u² near 11.156,4.219. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).

**gift**

- gift-card · filled/sliver: fill thinner than 0.9 L (0.277 u², 1 long) at 6.132,9.744. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- gift-card · filled/sliver: fill thinner than 0.9 L (0.277 u², 1 long) at 9.868,9.744. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**globe**

- globe-off · filled/hairline-space: space thinner than 0.8 L (0.371 u², 1.188 long) at 9.829,10.893. *Fix:* Rule 5: no white narrower than 0.8 L except a designed gap or knockout (one line): draw it to the other part's centre-line so the space closes, or open it to one line.

**headphones**

- headphones-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 14.336,11.589. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**image**

- image-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 4.911,2.164. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- image-off · filled/sliver: fill thinner than 0.9 L (0.629 u², 1.25 long) at 9.202,6.298. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- image-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 13.836,11.089. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- image-pen · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 5.286,13.836. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- image-pen · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 10.714,13.836. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- image-plus · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 5.286,13.836. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- image-plus · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 10.714,13.836. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- image-search · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 5.286,13.836. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- image-search · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 10.714,13.836. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- image-sparkle · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 5.286,13.836. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- image-sparkle · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 10.714,13.836. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**images**

- images · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 4.664,9.214. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- images · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 10.714,10.836. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**keyboard**

- keyboard-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 5.411,2.664. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- keyboard-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 14.336,11.589. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**mail**

- mail-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 5.911,3.164. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**mic**

- mic-off · filled/sliver: fill thinner than 0.9 L (0.324 u², 1 long) at 10.326,7.57. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**package**

- package-check · filled/sliver: fill thinner than 0.9 L (0.629 u², 2.188 long) at 8.781,11.653. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**pen**

- pen-tool · filled/knockout-end: element 1 (knockout) leaves the solid at 8,14 with a 0.656 opening (a rounded notch, not a square run-out). *Fix:* Put element 1's end on the solid's centre-line (within 0.15) so the generator adds the square 1px run-out, or keep the end inside with ≥ 1.125 of fill.

**pyramid**

- pyramid · filled/lost-detail: element 2 (inset) runs 0.5 outside the solid: that part of the mark is drawn nowhere in the filled variant. *Fix:* Split element 2: keep the part over the body as the knockout and add the part beyond as data-filled="stroke" ink (cut flush with data-clip or a butt end), or make the mark an inset wholly on the body (construction-system: overlapping elements).

**repository**

- repository · filled/buried-detail: element 2 (path, unmarked) runs 1.345 inside the solid as ink: the detail disappears in the filled variant. *Fix:* Give element 2 data-filled="knockout" (a mark inside the body) or "cut" (a layer line edge to edge), or data-filled="line" with a gap, so it reads as negative space over the solid.
- repository · filled/buried-detail: element 2 (path, unmarked) runs 1.445 inside the solid as ink: the detail disappears in the filled variant. *Fix:* Give element 2 data-filled="knockout" (a mark inside the body) or "cut" (a layer line edge to edge), or data-filled="line" with a gap, so it reads as negative space over the solid.

**screen**

- screen-share-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 4.911,2.164. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**token**

- token-off · filled/sliver: fill thinner than 0.9 L (0.285 u², 0.938 long) at 7.46,4.698. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.
- token-off · filled/sliver: fill thinner than 0.9 L (0.285 u², 0.938 long) at 11.302,8.54. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**translate**

- translate · filled/silhouette: filled ink leaves the outline's silhouette (grown 0.25) by 1.074 u² near 12.469,5.469. *Fix:* Find the filled-only element (fill, stroke, gap) or solid that reaches past the outline and clip it to the outline's edge (a solid keeps its stroke, so its d must be the outline's centre-line).
- translate · filled/hairline-space: space thinner than 0.8 L (0.27 u², 1.688 long) at 11.231,6.873. *Fix:* Rule 5: no white narrower than 0.8 L except a designed gap or knockout (one line): draw it to the other part's centre-line so the space closes, or open it to one line.
- translate · filled/hairline-space: space thinner than 0.8 L (0.879 u², 1.313 long) at 8.53,11.464. *Fix:* Rule 5: no white narrower than 0.8 L except a designed gap or knockout (one line): draw it to the other part's centre-line so the space closes, or open it to one line.
- translate · filled/hairline-space: space thinner than 0.8 L (0.797 u², 1.625 long) at 11.558,12.508. *Fix:* Rule 5: no white narrower than 0.8 L except a designed gap or knockout (one line): draw it to the other part's centre-line so the space closes, or open it to one line.
- translate · filled/counter: a counter of 0.992 u² at 10.488,9.947 keeps 54% of its space in the filled variant (widest 0.625). *Fix:* The heavier filled line closes this counter: fill it on purpose (make the enclosing shape data-filled="solid" and knock its content out) or open it so 1px survives the 1.5 line.

**unpin**

- unpin · filled/sliver: fill thinner than 0.9 L (2.809 u², 3.563 long) at 11.699,8.808. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

**video**

- video-off · filled/sliver: fill thinner than 0.9 L (0.34 u², 1.063 long) at 5.911,3.164. *Fix:* Rule 5: what a cut leaves thinner than 0.9 L goes with the cut (filled-geometry.mjs finishes a corner mark's, the slash's and layer cuts' scraps); a bridge the drawing needs (between two knockouts, or a counter and a cut) means the part is redrawn for the filled variant.

## Inconsistencies

**calendar**

- calendar-sync · filled/part-treatment: arrowhead over the solid is line; 15 of 20 are knockout. *Fix:* data-filled="knockout" on element 4
- calendar-sync · filled/part-treatment: arrowhead over the solid is line; 15 of 20 are knockout. *Fix:* data-filled="knockout" on element 5

**cloud**

- cloud-sync · filled/part-treatment: arrowhead over the solid is line; 15 of 20 are knockout. *Fix:* data-filled="knockout" on element 2

**database**

- database-check · filled/modifier: -check mark is "inside: ink + halo"; 8 of 10 -check icons inside the body are "inside: negative". *Fix:* Treat the -check mark like the majority (inside: negative): data-filled="knockout" on the mark (inset if it must sit wholly on the body).
- database-add · filled/modifier: -add mark is "inside: ink + halo"; 4 of 5 -add icons inside the body are "inside: negative". *Fix:* Treat the -add mark like the majority (inside: negative): data-filled="knockout" on the mark (inset if it must sit wholly on the body).
- database-add · filled/part-treatment: plus over the solid is line; 13 of 16 are knockout. *Fix:* data-filled="knockout" on element 5
- database-x · filled/part-treatment: x over the solid is line; 4 of 6 are knockout. *Fix:* data-filled="knockout" on element 5
- database-check · filled/part-treatment: check over the solid is line; 11 of 13 are knockout. *Fix:* data-filled="knockout" on element 5

**folder**

- folder-search · filled/modifier: -search mark is "inside: ink + halo"; 3 of 4 -search icons inside the body are "inside: ink". *Fix:* Treat the -search mark like the majority (inside: ink): the mark stays an unmarked line.
- folder-sync · filled/part-treatment: arrowhead over the solid is line; 15 of 20 are knockout. *Fix:* data-filled="knockout" on element 3
- folder-sync · filled/part-treatment: arrowhead over the solid is line; 15 of 20 are knockout. *Fix:* data-filled="knockout" on element 5

**image**

- image-plus · filled/part-treatment: plus over the solid is line; 13 of 16 are knockout. *Fix:* data-filled="knockout" on element 3

**mail**

- mail-check · filled/modifier: -check mark is "inside: ink + halo"; 8 of 10 -check icons inside the body are "inside: negative". *Fix:* Treat the -check mark like the majority (inside: negative): data-filled="knockout" on the mark (inset if it must sit wholly on the body).
- mail-plus · filled/part-treatment: plus over the solid is line; 13 of 16 are knockout. *Fix:* data-filled="knockout" on element 3
- mail-x · filled/part-treatment: x over the solid is line; 4 of 6 are knockout. *Fix:* data-filled="knockout" on element 3
- mail-check · filled/part-treatment: check over the solid is line; 11 of 13 are knockout. *Fix:* data-filled="knockout" on element 3

**panel**

- panel-left-float · filled/family: filled as a line glyph, but its base panel-left is a solid body (2 of 3 panel-left-* members follow the base). *Fix:* Copy panel-left's data-filled roles onto the shared elements (the body data-filled="solid", its marks knockouts) so the member fills like its base.

**person**

- person-chat · filled/family: filled as a line glyph, but its base person is a solid body (15 of 16 person-* members follow the base). *Fix:* Copy person's data-filled roles onto the shared elements (the body data-filled="solid", its marks knockouts) so the member fills like its base.

## Balance

**banknote**

- banknote · filled/weight-ratio: barely heavier than its outline for its class (body+knockout): filled/outline ink 1.203 (class median 2.12, z -3.545). *Fix:* Little of the body fills: fill the mass that names the icon (data-filled="solid" on the body), or the frame's subject.

**square**

- square-badge · filled/balance: heavy for its class (front-halo): filled/outline ink 2.836 (class median 1.723, z 6.058), density 0.934 (z 2.699). *Fix:* A black blob among lighter neighbours: keep secondary parts as lines (only the body fills) or knock the body's marks out.

## Set summaries

Modifiers (majority treatment per placement):

| Modifier | Placement | Icons | Majority | All |
|---|---|---|---|---|
| -check | inside | 10 | inside: negative | inside: negative: 8; inside: ink + halo: 2 |
| -check | beside | 4 | beside: ink | beside: ink: 4 |
| -add | inside | 5 | inside: negative | inside: negative: 4; inside: ink + halo: 1 |
| -add | beside | 3 | beside: ink | beside: ink: 3 |
| -cog | inside | 4 | inside: ink + halo | inside: ink + halo: 2; inside: ink + halo & negative: 1; inside: negative: 1 |
| -search | inside | 4 | inside: ink | inside: ink: 3; inside: ink + halo: 1 |
| -warning | inside | 3 | inside: negative | inside: negative: 1; inside: ink & ink + halo: 1; inside: ink + halo: 1 |
| -alert | inside | 3 | inside: negative | inside: negative: 3 |
| -plus | inside | 3 | inside: ink + halo | inside: ink + halo: 2; inside: negative: 1 |
| -plus | beside | 3 | beside: ink | beside: ink: 2; beside: filled disc, mark cut out: 1 |

Parts over or beside a solid:

| Part | Icons | Treatments |
|---|---|---|
| dot ⌀1.5 over | 72 | hole: 72 |
| arrowhead over | 20 | knockout: 15; line: 5 |
| dot ⌀1.75 over | 18 | hole: 17; solid: 1 |
| chevron beside | 17 | line: 17 |
| plus over | 16 | knockout: 13; line: 3 |
| dot ⌀1.5 beside | 16 | ink: 16 |
| arrowhead beside | 15 | line: 15 |
| dot ⌀2 beside | 14 | ink: 14 |
| check over | 13 | knockout: 11; line: 2 |
| chevron over | 13 | knockout: 13 |
| dot ⌀2 over | 11 | hole: 11 |
| x over | 6 | knockout: 4; line: 2 |
| dot ⌀1.75 beside | 6 | ink: 6 |
| plus beside | 6 | line: 6 |
| check beside | 5 | line: 5 |
| dot ⌀3.5 over | 5 | solid: 5 |
| x beside | 5 | line: 5 |
| dot ⌀2.5 over | 2 | hole: 2 |
| dot ⌀4 over | 2 | hole: 2 |

Filled dot radii (built files):



Balance by class (medians):

| Class | Icons | filled/outline ink | density | √(dilated by 2) | centroid off 8,8 |
|---|---|---|---|---|---|
| subject-in-frame | 36 | 1.121 | 0.545 | 14.814 | 0.323 |
| solid | 63 | 1.902 | 0.834 | 13.897 | 0.405 |
| line | 250 | 1.309 | 0.464 | 13.837 | 0.445 |
| body+knockout | 142 | 2.12 | 0.895 | 14.863 | 0.084 |
| slashed | 36 | 1.544 | 0.69 | 14.991 | 0.461 |
| body+parts | 260 | 1.584 | 0.717 | 14.54 | 0.671 |
| body+layers | 52 | 1.728 | 0.817 | 14.699 | 0.277 |
| front-halo | 68 | 1.723 | 0.737 | 14.974 | 0.646 |

Generated by `packages/icons/scripts/audit/filled/run.mjs` in 49 s from packages/icons/dist/svg.
