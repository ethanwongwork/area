// Merged refs (quality 2026-12-11, A3; packages/react/src/components/merge-refs.ts). Fixture: fixtures/refs.jsx.
// The same checks run on React 18.3 in suites/react18.test.mjs.
import { behaviour } from "../suite.mjs";
import { refChurnTests } from "../ref-churn-tests.mjs";

behaviour("refs", ({ it }) => {
  refChurnTests(it);
});
