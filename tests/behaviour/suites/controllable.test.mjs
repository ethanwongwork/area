// useControllableValue in every family that holds its value with it (K-03), on React 19: ../controllable.mjs.
import { behaviour } from "../suite.mjs";
import { controllable } from "../controllable.mjs";

behaviour("controllable", ({ it }) => controllable(it));
