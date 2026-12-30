// Values the page refuses, and controls that go out of use, on React 18.3, in StrictMode: ../own-value.mjs.
import { behaviour } from "../suite.mjs";
import { ownValue } from "../own-value.mjs";

behaviour("react18-own-value", ({ it }) => ownValue(it, ["&strict"]));
