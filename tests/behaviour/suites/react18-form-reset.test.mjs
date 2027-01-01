// useFormReset listens once a form (PR-15), on React 18.3: the scenarios of ../form-reset.mjs.
import { behaviour } from "../suite.mjs";
import { formReset } from "../form-reset.mjs";

behaviour("react18-form-reset", ({ it }) => formReset(it, ["", "?strict"]));
