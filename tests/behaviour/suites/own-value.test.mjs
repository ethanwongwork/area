// Values the page refuses, and controls that go out of use (C7C-01 to C7C-10, C7C-12), on React 19: ../own-value.mjs.
import { behaviour } from "../suite.mjs";
import { ownValue } from "../own-value.mjs";

behaviour("own-value", ({ it }) => ownValue(it, ["", "&strict"]));
