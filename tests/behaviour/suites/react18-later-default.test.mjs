// A reset returns to the latest default (C7C-11), on React 18.3: the scenarios of ../later-default.mjs.
import { behaviour } from "../suite.mjs";
import { laterDefault } from "../later-default.mjs";

behaviour("react18-later-default", ({ it }) => laterDefault(it, [""]));
