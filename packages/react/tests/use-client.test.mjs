// Server components (quality 2026-12-11, R1; docs/ARCHITECTURE.md, "Server components"): every built module that
// needs the client starts with "use client", the build adds it by rule (scripts/client-directives.mjs), and the
// modules left without it really run on the server.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';

const pkgDir = fileURLToPath(new URL('..', import.meta.url));
const src = join(pkgDir, 'src');
const dist = join(pkgDir, 'dist/modules');
const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'));

const files = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]);
const built = files(dist).filter(file => file.endsWith('.js'));
const code = file => readFileSync(file, 'utf8');
const FIRST = /^"use client";\n/;
const directives = text => [...text.matchAll(/^\s*["']use client["'];?\s*$/gm)].length;
const onlyReexports = text => text.replace(/export\s*(?:\*|\{[^}]*\})\s*(?:as\s+[\w$]+\s*)?from\s*["'][^"']+["'];?/g, '').trim() === '';

// Independent of the build's rule: the source's own hooks (other than the four React's server build exports),
// contexts and JSX event handlers. Comments are dropped first.
const CLIENT_SOURCE = /\buse(?!Id\b|Memo\b|Callback\b|DebugValue\b)[A-Z][\w$]*\s*\(|\bcreateContext\b|\bon[A-Z][\w$]*=\{/;
const stripComments = text => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:"'`])\/\/.*$/gm, '$1');

test('every module whose source uses a hook, a context or an event handler starts with "use client"', () => {
  const sources = files(src).filter(file => /\.tsx?$/.test(file) && !/\.(test|spec)\.tsx?$/.test(file));
  const needed = sources.filter(file => CLIENT_SOURCE.test(stripComments(code(file))));
  assert.ok(needed.length > 90, `expected the ~95 hook-using sources, found ${needed.length}`);
  const missing = needed
    .map(file => join(dist, relative(src, file).replace(/\.tsx?$/, '.js')))
    .filter(file => !FIRST.test(code(file)))
    .map(file => relative(dist, file));
  assert.deepEqual(missing, []);
});

test('the directive is the first statement and never doubled', () => {
  for (const file of built) {
    const text = code(file);
    assert.ok(directives(text) <= 1, `${relative(dist, file)} has "use client" ${directives(text)} times`);
    if (directives(text)) assert.match(text, FIRST, `${relative(dist, file)}: "use client" is not first`);
  }
});

test('the entries consumers import keep their boundaries', () => {
  for (const [entry, target] of Object.entries(pkg.exports)) {
    for (const condition of ['import', 'default']) {
      const text = code(join(pkgDir, target[condition]));
      // A barrel that only re-exports stays unmarked so its pure exports (variants, helpers) stay server-side;
      // any other entry that needs the client carries the directive itself.
      if (!onlyReexports(text)) continue;
      assert.equal(directives(text), 0, `${entry} (${condition}) is a barrel and must not mark every export client`);
    }
  }
  assert.match(code(join(pkgDir, pkg.exports['./theme'].import)), FIRST);
  assert.equal(directives(code(join(pkgDir, pkg.exports['./variants'].import))), 0, 'variants are pure and stay server-side');
});

test('unmarked modules import and render under the react-server condition', () => {
  // A loader stands in for a server-components bundler: a "use client" module becomes client references that throw
  // when called or reassigned, as React's do. Every unmarked module, and the package entry, is imported with
  // React's server build (no useState, useEffect, createContext…), and each exported component is rendered with
  // children only; a function handed to an element or a client component fails, as in React's Flight renderer.
  const hooks = `
    import { readFileSync } from 'node:fs';
    import { fileURLToPath } from 'node:url';
    const ROOT = ${JSON.stringify(dist)};
    export async function load(url, context, next) {
      if (!url.startsWith('file:')) return next(url, context);
      const file = fileURLToPath(url);
      if (!file.startsWith(ROOT) || !file.endsWith('.js')) return next(url, context);
      const text = readFileSync(file, 'utf8');
      if (!/^"use client";/.test(text)) return next(url, context);
      const names = new Set();
      for (const m of text.matchAll(/export\\s+(?:async\\s+)?(?:function\\*?|const|let|var|class)\\s+([\\w$]+)/g)) names.add(m[1]);
      for (const m of text.matchAll(/export\\s*\\{([^}]*)\\}(?!\\s*from)/g))
        for (const part of m[1].split(',')) if (part.trim()) names.add(part.trim().split(/\\s+as\\s+/).pop());
      const ref = n => 'ref(' + JSON.stringify(file + '#' + n) + ')';
      const body = [...names].map(n => n === 'default' ? 'export default ' + ref(n) + ';' : 'export const ' + n + ' = ' + ref(n) + ';').join('\\n');
      return { format: 'module', shortCircuit: true, source: \`
        const CLIENT = Symbol.for('react.client.reference');
        function ref(id) {
          return new Proxy(function () {}, {
            apply() { throw new Error('CLIENT_REFERENCE called on the server: ' + id); },
            construct() { throw new Error('CLIENT_REFERENCE constructed on the server: ' + id); },
            set() { throw new Error('CLIENT_REFERENCE assigned on the server: ' + id); },
            defineProperty() { throw new Error('CLIENT_REFERENCE assigned on the server: ' + id); },
            get(_, key) { return key === '$$typeof' ? CLIENT : key === '$$id' ? id : undefined; },
          });
        }
        \${body}\` };
    }`;
  const server = `
    import { register } from 'node:module';
    register('data:text/javascript,' + encodeURIComponent(${JSON.stringify(hooks)}));
    const React = await import('react');
    const { isValidElement } = React;
    // The server hooks a Flight renderer provides (React's react-server build exports exactly these).
    React.__SERVER_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE.H = {
      useId: () => '_r_0_', useMemo: make => make(), useCallback: fn => fn, useDebugValue() {},
      use() { throw new Error('use() is not available here'); },
    };
    const CLIENT = Symbol.for('react.client.reference');
    const FORWARD = Symbol.for('react.forward_ref'), MEMO = Symbol.for('react.memo');
    const modules = ${JSON.stringify(built.filter(file => !FIRST.test(code(file))))};
    const failures = [];
    let rendered = 0;
    const fail = (where, message) => failures.push(where + ': ' + message);
    function serializable(value, where, path) {
      if (typeof value === 'function') return fail(where, 'passes a function (' + path + ') to a client component');
      if (isValidElement(value)) return walk(value, where);
      if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) serializable(v, where, path + '.' + k);
    }
    function walk(node, where, depth = 0) {
      if (depth > 50 || node == null || typeof node !== 'object') return;
      if (Array.isArray(node)) return node.forEach(child => walk(child, where, depth + 1));
      if (!isValidElement(node)) return;
      const { type, props } = node;
      if (type?.$$typeof === CLIENT) return serializable(props, where, '<client>');
      if (typeof type === 'string') {
        for (const [k, v] of Object.entries(props)) if (k !== 'ref' && typeof v === 'function') fail(where, 'sets function ' + k + ' on <' + type + '>');
        return walk(props.children, where, depth + 1);
      }
      if (typeof type === 'symbol') return walk(props.children, where, depth + 1);
      walk(render(type, props), where, depth + 1);
    }
    function render(type, props) {
      try {
        if (typeof type === 'function') return type(props);
        if (type?.$$typeof === FORWARD) return type.render(props, null);
        if (type?.$$typeof === MEMO) return render(type.type, props);
      } catch (error) {
        // A component that needs more props than children, or useId outside a renderer, is skipped; a client
        // reference touched on the server is not.
        if (String(error?.message).includes('CLIENT_REFERENCE')) throw error;
      }
      return null;
    }
    for (const file of modules) {
      let exports;
      try { exports = await import(file); } catch (error) { fail(file, 'does not import: ' + error.message); continue; }
      for (const [name, value] of Object.entries(exports)) {
        // An export that is itself a client reference (the entry re-exports client modules) is the bundler's to send.
        if (value?.$$typeof === CLIENT) continue;
        if (!/^[A-Z]/.test(name) || !(typeof value === 'function' || value?.$$typeof === FORWARD || value?.$$typeof === MEMO)) continue;
        try { walk(render(value, { children: 'x' }), file + '#' + name); rendered++; }
        catch (error) { fail(file + '#' + name, error.message); }
      }
    }
    console.log(JSON.stringify({ imported: modules.length, rendered, failures }));
  `;
  const out = execFileSync(process.execPath, ['--conditions=react-server', '--input-type=module', '-e', server], { cwd: pkgDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const result = JSON.parse(out.trim().split('\n').pop());
  assert.deepEqual(result.failures, []);
  assert.ok(result.imported >= 30, `only ${result.imported} unmarked modules imported`);
  assert.ok(result.rendered >= 20, `only ${result.rendered} server components rendered`);
});
