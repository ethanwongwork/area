/**
 * Decide which compiled modules need React's "use client" directive, by rule (docs/ARCHITECTURE.md, "Server
 * components"). A module is client when its own code needs the client, or when it uses something it imports from
 * a client module as anything other than a JSX tag (a server module may render a client component, but may not
 * call, read or reassign one: on the server it is only a reference).
 *
 * Input and output are compiled ESM (esbuild's transform: types and comments gone, JSX as jsx()/jsxs() calls).
 */
import { dirname, join } from 'node:path';

export const DIRECTIVE = /^\s*(["'])use client\1;?/;

/** Hooks the react-server build of React exports; everything else named use… needs the client. */
const SERVER_HOOKS = new Set(['useId', 'useMemo', 'useCallback', 'useDebugValue']);
const BROWSER = /\b(?:window|document|navigator|localStorage|sessionStorage|matchMedia|requestAnimationFrame|cancelAnimationFrame|requestIdleCallback|ResizeObserver|IntersectionObserver|MutationObserver|getComputedStyle)\b/;

/** Strip string and template literal contents so words inside copy don't count. */
function codeOnly(code) {
  return code.replace(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g, '""');
}

/** Why a module's own code needs the client, or null. */
export function ownClientReason(code) {
  const body = codeOnly(code);
  for (const match of body.matchAll(/\b(use[A-Z][\w$]*|use)\s*\(/g)) {
    if (!SERVER_HOOKS.has(match[1])) return `calls ${match[1]}`;
  }
  if (/\bcreateContext\b/.test(body)) return 'creates a context';
  if (/\bclass\s+[\w$]+\s+extends\b/.test(body)) return 'declares a class';
  const browser = body.match(BROWSER);
  if (browser) return `reads ${browser[0]}`;
  if (/\bjsxs?\(/.test(body)) {
    // JSX props compile to object literals: an event handler, or any function handed to an element or a
    // component, can't cross from a server component.
    const handler = body.match(/\b(on[A-Z][\w$]*)\s*:/);
    if (handler) return `sets ${handler[1]}`;
    if (/[\w$\]"']\s*:\s*(?:async\s+)?(?:\([^()]*\)|[\w$]+)\s*=>|:\s*(?:async\s+)?function\b/.test(body)) return 'passes a function as a prop';
  }
  return null;
}

/** A module that only re-exports (a barrel) stays unmarked: its exports keep their own modules' boundaries. */
export function onlyReexports(code) {
  const rest = code.replace(/export\s*\*\s*(?:as\s+[\w$]+\s*)?from\s*["'][^"']+["'];?/g, '')
    .replace(/export\s*\{[^}]*\}\s*from\s*["'][^"']+["'];?/g, '')
    .replace(/import\s*["'][^"']+["'];?/g, '');
  return rest.trim() === '' && /export/.test(code);
}

/** Named and default bindings a module imports from relative specifiers: [{ local, spec }]. */
function relativeImports(code) {
  const found = [];
  for (const m of code.matchAll(/import\s+([^'";]+?)\s+from\s*["'](\.[^"']+)["']/g)) {
    const clause = m[1];
    const spec = m[2];
    const named = clause.match(/\{([^}]*)\}/);
    if (named) {
      for (const part of named[1].split(',')) {
        const name = part.trim();
        if (!name || name.startsWith('type ')) continue;
        found.push({ local: name.split(/\s+as\s+/).pop().trim(), spec });
      }
    }
    const head = clause.replace(/\{[^}]*\}/, '').replace(/,/g, ' ').trim();
    if (head.startsWith('* as ')) found.push({ local: head.slice(5).trim(), spec, namespace: true });
    else if (head) found.push({ local: head.split(/\s+/)[0], spec });
  }
  return found;
}

/** Re-export statements (export { a } from / export * from) a module forwards from relative specifiers. */
function reexportSpecs(code) {
  return [...code.matchAll(/export\s*(?:\*|\{[^}]*\})\s*(?:as\s+[\w$]+\s*)?from\s*["'](\.[^"']+)["']/g)].map(m => m[1]);
}

/**
 * modules: Map<absolute .js path, compiled code>. Returns Map<path, reason | null>; a reason means the module gets
 * the directive. Barrels never do.
 */
export function classify(modules) {
  const reason = new Map();
  for (const [file, code] of modules) {
    if (onlyReexports(code)) { reason.set(file, null); continue; }
    if (DIRECTIVE.test(code)) { reason.set(file, 'declared in source'); continue; }
    reason.set(file, ownClientReason(code));
  }
  const resolve = (file, spec) => join(dirname(file), spec);
  // Propagate to a fixpoint: a server module may only render what it imports from a client module.
  for (let changed = true; changed;) {
    changed = false;
    for (const [file, code] of modules) {
      if (reason.get(file) || onlyReexports(code)) continue;
      const body = codeOnly(code).replace(/^\s*import\s[^;]*;?\s*$/gm, '').replace(/export\s*\{[^}]*\};?/g, '');
      for (const { local, spec, namespace } of relativeImports(code)) {
        const from = resolve(file, spec);
        if (!reason.get(from)) continue;
        const escaped = local.replace(/\$/g, '\\$');
        const uses = [...body.matchAll(new RegExp(`(?<![\\w$.])${escaped}(?![\\w$])`, 'g'))];
        const asTag = new RegExp(`jsxs?\\(\\s*${escaped}${namespace ? '\\.[\\w$]+' : ''}\\s*,`, 'g');
        const tags = [...body.matchAll(asTag)].length;
        if (uses.length > tags) {
          reason.set(file, `uses ${local} from client module ${spec} as a value`);
          changed = true;
          break;
        }
      }
    }
  }
  return reason;
}

export { reexportSpecs };
