"use client";

import { afterPaint } from "@/lib/after-paint";
import { canShow3d, setWorldMode, useWorldMode } from "./use-world-mode";

export function ViewToggle() {
  const mode = useWorldMode();
  if (mode === "loading" || !canShow3d()) return null;
  return (
    <button
      type="button"
      className="link min-h-11"
      onClick={async () => {
        await afterPaint();
        setWorldMode(mode === "3d" ? "plain" : "3d");
        window.scrollTo(0, 0);
      }}
    >
      {mode === "3d" ? "Switch to the plain page" : "Switch to the 3D mountain"}
    </button>
  );
}
