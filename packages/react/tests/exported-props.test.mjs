// quality 2026-12-11, A6: every exported component part has an exported `<Name>Props` type, so a consumer can type a
// wrapper around any part. Reads the built declarations (dist/modules/index.d.ts) with the TypeScript checker, so
// `export *` re-exports count, and the built module for which exports are components.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const entry = fileURLToPath(new URL('../dist/modules/index.d.ts', import.meta.url));

test('every exported component has an exported <Name>Props type', async () => {
  const program = ts.createProgram([entry], { noEmit: true, skipLibCheck: true, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX });
  const checker = program.getTypeChecker();
  const exported = checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(entry)));
  const types = new Set(exported.filter(symbol => {
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    return target.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias);
  }).map(symbol => symbol.name));
  assert.ok(types.size > 200, `read ${types.size} exported types`);
  const values = await import('../dist/modules/index.js');
  // A component: a forwardRef or memo object, or a capitalised function.
  const isComponent = value => (typeof value === 'object' && value !== null && typeof value.$$typeof === 'symbol') || (typeof value === 'function' && /^[A-Z]/.test(value.name ?? ''));
  const components = Object.entries(values).filter(([name, value]) => /^[A-Z]/.test(name) && isComponent(value)).map(([name]) => name);
  assert.ok(components.length > 200, `found ${components.length} components`);
  assert.deepEqual(components.filter(name => !types.has(`${name}Props`)), [], 'components without an exported props type');
});

// A caller who translates a component's words in one place has to name their type (R3-08, 2026-12-23): Attachment's,
// Queue's and Zoom control's could not be imported, and Code block's had no name.
test('every named type a `labels` prop takes is exported', () => {
  const program = ts.createProgram([entry], { noEmit: true, skipLibCheck: true, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX });
  const exported = new Set(program.getTypeChecker().getExportsOfModule(program.getTypeChecker().getSymbolAtLocation(program.getSourceFile(entry))).map(symbol => symbol.name));
  const named = program.getSourceFiles().filter(file => file.fileName.includes('/react/dist/modules/components/')).flatMap(file => [...file.text.matchAll(/^\s*labels\?: ([^;]*);/gm)].flatMap(([, type]) => type.match(/\b[A-Z]\w*Labels\b/g) ?? []));
  for (const name of ['AttachmentLabels', 'QueueLabels', 'ZoomControlLabels', 'CodeBlockLabels']) assert.ok(named.includes(name), `a labels prop takes ${name}`);
  assert.deepEqual([...new Set(named)].filter(name => !exported.has(name)), [], 'labels types that cannot be imported');
});
