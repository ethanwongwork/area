// useControllableValue in every family that holds its value with it (K-03), on React 18.3, in StrictMode: ../controllable.mjs.
import { behaviour } from "../suite.mjs";
import { controllable } from "../controllable.mjs";

behaviour("react18-controllable", ({ it }) => controllable(it, "&strict"));
