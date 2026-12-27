// Counts what React renders, by component name, in window.__renders (K-14). It is the hook React's own dev tools use, and
// must be imported before react-dom. A Profiler can't count this: it isn't called for an item that renders because of
// context alone. A fiber rendered in a commit when it wasn't in the last tree and carries PerformedWork.
window.__renders = {};
const PERFORMED_WORK = 1;
let last = new Set();
window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
  supportsFiber: true, renderers: new Map(), inject: () => 1, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {},
  onCommitFiberRoot(_, root) {
    const now = new Set();
    const walk = fiber => {
      for (; fiber; fiber = fiber.sibling) {
        now.add(fiber);
        const name = (fiber.type?.render ?? fiber.type?.type?.render ?? fiber.type)?.name?.replace(/\d+$/, "");
        if (name && !last.has(fiber) && fiber.flags & PERFORMED_WORK) window.__renders[name] = (window.__renders[name] ?? 0) + 1;
        walk(fiber.child);
      }
    };
    walk(root.current);
    last = now;
  },
};
