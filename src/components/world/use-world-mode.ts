import { useSyncExternalStore } from "react";

export type WorldMode = "loading" | "3d" | "plain";

const KEY = "view";
const CHANGED = "world-mode";
let failed = false;
let webgl: boolean | undefined;

function canDraw() {
  webgl ??= !!document.createElement("canvas").getContext("webgl2");
  return webgl && !failed;
}

function choice() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function read(): WorldMode {
  if (!canDraw()) return "plain";
  const chosen = choice();
  if (chosen) return chosen === "plain" ? "plain" : "3d";
  const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
  return saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "plain" : "3d";
}

export function setWorldMode(mode: "3d" | "plain") {
  try {
    localStorage.setItem(KEY, mode);
  } catch {}
  window.dispatchEvent(new Event(CHANGED));
}

/** The 3D scene could not start, so show the plain page instead. */
export function reportWorldFailure() {
  failed = true;
  window.dispatchEvent(new Event(CHANGED));
}

export function useWorldMode(): WorldMode {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      media.addEventListener("change", notify);
      window.addEventListener(CHANGED, notify);
      return () => {
        media.removeEventListener("change", notify);
        window.removeEventListener(CHANGED, notify);
      };
    },
    read,
    () => "loading",
  );
}

export const canShow3d = canDraw;
