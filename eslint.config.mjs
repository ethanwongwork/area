// ESLint: the rules of hooks only (quality 2026-12-11, T2). Scoped to the React package's sources and the desktop app's;
// nothing stylistic. rules-of-hooks is an error; exhaustive-deps is an error too, so every exception is a suppression
// with its reason on the line (`// eslint-disable-line react-hooks/exhaustive-deps -- why`). `npm run lint`.
import tsParser from "@typescript-eslint/parser";
import reactHooks from "eslint-plugin-react-hooks";

export default [
  {
    files: ["packages/react/src/**/*.{ts,tsx}", "apps/desktop/src/**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaFeatures: { jsx: true }, sourceType: "module" },
    },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
];
