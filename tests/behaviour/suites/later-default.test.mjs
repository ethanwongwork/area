// A reset returns to the latest default (C7C-11), on React 19: the scenarios of ../later-default.mjs.
import { behaviour } from "../suite.mjs";
import { laterDefault } from "../later-default.mjs";

behaviour("later-default", ({ it }) => laterDefault(it, ["", "strict"]));
