// What one component costs a consumer (system review 2026-12-22, SF-53): Card, Code block and Dialog built their
// classes from `MANIFESTS`, so each carried every family's manifest (48 kB minified). A component's bundle holds its own
// families' manifests only.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import { build } from 'esbuild';
import * as Area from '../dist/modules/index.js';

const isComponent = value => typeof value === 'object' && value !== null && '$$typeof' in value && 'render' in value;
const names = Object.keys(Area).filter(name => /^[A-Z]/.test(name) && isComponent(Area[name]));
const modules = new URL('../dist/modules/', import.meta.url).pathname;

const { metafile } = await build({
  entryPoints: names.map(name => ({ in: `one:${name}`, out: name })),
  plugins: [{ name: 'one', setup(b) {
    b.onResolve({ filter: /^one:/ }, args => ({ path: args.path.slice(4), namespace: 'one' }));
    b.onLoad({ filter: /.*/, namespace: 'one' }, args => ({ contents: `export { ${args.path} } from './index.js';`, resolveDir: modules }));
  } }],
  bundle: true, write: false, outdir: '/out', format: 'esm', minify: true, metafile: true, external: ['react', 'react-dom', 'react/jsx-runtime'],
});
const sizes = new Map(Object.values(metafile.outputs).map(output => [output.entryPoint.slice(4), output]));
const manifestBytes = output => Object.entries(output.inputs).filter(([path]) => path.includes('manifest')).reduce((sum, [, input]) => sum + input.bytesInOutput, 0);

test('no component ships the whole manifest', () => {
  assert.ok(names.length > 150, `${names.length} components found`);
  // The most a component needs today is under 6 kB (its own families' entries); the whole manifest is 48 kB.
  const heavy = names.map(name => [name, manifestBytes(sizes.get(name))]).filter(([, bytes]) => bytes > 8000);
  assert.deepEqual(heavy, [], 'read the named manifest from @area/styles/manifest, never MANIFESTS, at run time');
});

test('Card, Code block and Dialog stay within their size', () => {
  // Minified bytes with React external, about a tenth over what they measure.
  for (const [name, limit] of Object.entries({ Card: 2500, CodeBlock: 37000, Dialog: 33000 }))
    assert.ok(sizes.get(name).bytes <= limit, `${name} is ${sizes.get(name).bytes} bytes, over ${limit}`);
});

test('every module-level component, context and builder is marked pure, so a bundler can drop it', () => {
  const dir = new URL('../src/components/', import.meta.url);
  const missing = readdirSync(dir).filter(file => /\.tsx?$/.test(file)).flatMap(file =>
    readFileSync(new URL(file, dir), 'utf8').split('\n').filter(line => /^(export )?const \w+ = (.*\()?(?<!@__PURE__ \*\/ )(forwardRef|memo|createContext|createVariants|fieldControl)[<(]/.test(line)).map(line => `${file}: ${line.slice(0, 80)}`));
  assert.deepEqual(missing, []);
});
