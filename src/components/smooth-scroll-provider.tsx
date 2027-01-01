"use client";

import { ReactLenis } from "lenis/react";
import { MotionConfig } from "motion/react";
import { useMediaQuery } from "@/lib/use-media-query";

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <MotionConfig reducedMotion="user">
      {!reduceMotion && (
        <ReactLenis root options={{ lerp: 0.09, smoothWheel: true, syncTouch: false, anchors: { offset: 0 } }} />
      )}
      {children}
    </MotionConfig>
  );
}
