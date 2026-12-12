// node --import ./tests/react18/hooks.mjs …: every import or require of react, react-dom or their subpaths resolves to
// one copy of React, whoever asks (Area's built modules, react-dom's own requires, the test itself). AREA_REACT=18
// picks the React 18.3 installed in tests/react18/node_modules; otherwise the workspace's React 19. Nothing outside
// this process changes.
import { registerHooks } from "node:module";

const FROM = process.env.AREA_REACT === "18"
  ? new URL("./package.json", import.meta.url).href
  : new URL("../../package.json", import.meta.url).href;
const REACT = /^react(-dom)?(\/|$)/;

registerHooks({
  resolve(specifier, context, nextResolve) {
    return REACT.test(specifier) ? nextResolve(specifier, { ...context, parentURL: FROM }) : nextResolve(specifier, context);
  },
});
