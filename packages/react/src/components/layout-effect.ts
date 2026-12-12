/**
 * `useLayoutEffect` that keeps quiet on the server. React 18's server renderer warns on every `useLayoutEffect`
 * ("does nothing on the server"); 19 doesn't. Neither runs effects there, so on the server this is `useEffect`,
 * and in the browser it is React's own `useLayoutEffect` (quality 2026-12-11, R2; see react-versions.ts).
 */
import { useEffect, useLayoutEffect as useReactLayoutEffect } from "react";

export const useLayoutEffect: typeof useReactLayoutEffect = typeof document === "undefined" ? useEffect : useReactLayoutEffect;
