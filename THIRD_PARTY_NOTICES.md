# Third-party notices

Area's own code is MIT (`LICENSE`). What follows is other people's work in this repository. Each part keeps its own
license, and Area's MIT license does not cover it. Packages installed from npm carry their own notices.

## Fonts

All are under the SIL Open Font License 1.1, whose full text sits beside each font. The folders are in
`apps/desktop/assets/fonts` unless a path is given.

| Font | Copyright | Where |
| --- | --- | --- |
| Geist, Geist Mono | 2023 Vercel, in collaboration with basement.studio | `packages/styles/dist/fonts/geist` (from the `geist` package at build) |
| Area Serif | 2012 Pablo Impallari, 2012 Rodrigo Fuenzalida (Libre Baskerville, a Reserved Font Name). Area Serif is a modified version | `typefaces/area-serif`, `area-serif` |
| Absans | 2023 Collletttivo | `absans` |
| Apfel Grotezk | 2023 Collletttivo | `apfel-grotezk` |
| Ronzino | 2023 Collletttivo | `ronzino` |
| Bagnard | 2015 Sebastien Sanfilippo | `bagnard` |
| Basteleur | 2021 Keussel (Reserved Font Name Basteleur) | `basteleur` |
| Bluu Next | 2014 Jean-Baptiste Morizot (Reserved Font Name BluuNext), 2014 Velvetyne | `bluu-next` |
| Compagnon | 2018 Chloé Lozano, Valentin Papon, Juliette Duhé, Léa Pradine, Sébastien Riollier (from the font's own data; its license file has no copyright line) | `compagnon` |
| Happy Times | 2016 Lucas Le Bihan (from the font's own data; its license file has no copyright line) | `happy-times` |
| Le Murmure | 2020 Jérémy Landes (Reserved Font Names Murmure, Le Murmure) | `le-murmure` |
| Sligoil | 2025 Ariel Martín Pérez (Reserved Font Name Sligoil) | `sligoil` |
| Sporting Grotesque | 2016-2021 Lucas Le Bihan (Reserved Font Name Sporting Grotesque) | `sporting-grotesque` |

## Icons

`packages/icons` has icons that reproduce or follow Fluent System Icons (MIT, Copyright (c) 2020 Microsoft Corporation), and one that
follows Phosphor (MIT, Copyright (c) 2023 Phosphor Icons):
[its notices](packages/icons/THIRD_PARTY_NOTICES.md) say which and carry the license. `apps/docs/src/icons.tsx`, in the
archived site, takes its icons unchanged from Fluent.

## Skills

`.claude/skills/area-type-design` adapts parts of Nicolas Massi's `type-designer` skill (Apache License 2.0):
[its notice](.claude/skills/area-type-design/references/NOTICE.md) lists the sources and changes.

## Component code

Adapted code: Mantine Indicator and Fluent UI PresenceBadge. Presence status mapping follows Fluent UI PresenceBadge; the status glyphs are Area-drawn. Source revisions and modifications: docs/specs/indicator.md (Prior implementation record).

## mantine

MIT License

Copyright (c) 2021 Vitaly Rtishchev

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## fluent

MIT License

Copyright (c) Microsoft Corporation.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE

NOTE: Usage of the fonts and icons referenced in Fluent UI React is subject to the terms listed at https://aka.ms/fluentui-assets-license


## hairline

Credited: `.claude/skills/area-illustration` (Area figures) began on 2026-10-24 as a conversion of Hairline's `hairline-create` skill (github.com/lucasmarkes/hairline, 0.5.1). The current skill draws Area's own components and keeps no Hairline code or text. The desktop app's Testing tab depends on `@lucasmarkes/hairline` 0.5.1.

MIT License

Copyright (c) 2026 Lucas Marques

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
