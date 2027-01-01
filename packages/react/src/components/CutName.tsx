import type { HTMLAttributes } from "react";
import { cutTitle } from "./cut-title.ts";

/** `cutTitle` on a name in a component that renders on the server too: only the name is a client part (Asset row). */
export function CutName(props: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} onPointerEnter={cutTitle.onPointerEnter} />;
}
