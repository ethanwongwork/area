# @area/output

Writes an Area system into a project's folder as code the project owns (CSS, React components, icons, DESIGN.md and
an AGENTS.md block), keeps the project's own edits through a three-way merge, checks changes against the system, and
answers coding agents over MCP. The `area` command and the same functions for code.

## Install

Not on a registry yet. In an Area checkout run `node packages/output/bin/area.mjs`. Elsewhere, run
`npm run build`, `npm run build -w @area/output` and `npm pack -w @area/output` in the checkout, then `npm install`
the file it writes; it runs compiled JavaScript. Node 22.18 or later. `area build` and
`area mcp` read Area's library from an Area checkout: the one the command sits in, or `AREA_LIBRARY`.

## Use

```sh
area init --name Starter   # writes .area/system.json at Area's defaults (or --from a system the app saved)
area build                 # writes the system into design-system/, merging with your edits
area check src/page.css    # flags what is off the system, such as a literal color or length; exits 1 on findings
```

`area mcp` serves the system to a coding agent on stdio; `area --help` lists every option.

## Browsers

The code it writes uses `@area/styles`' CSS, so it shares its floor: Chrome and Edge 125, Safari 18 and Firefox 146
([Browser support](https://github.com/ethanwongwork/area/blob/main/docs/ARCHITECTURE.md#browser-support)).

## Docs

[Architecture, Output](https://github.com/ethanwongwork/area/blob/main/docs/ARCHITECTURE.md#output-packagesoutput) and the decisions in
[docs/research/system-output-2026-11-08](https://github.com/ethanwongwork/area/blob/main/docs/research/system-output-2026-11-08/).

## License

MIT (`LICENSE`).
