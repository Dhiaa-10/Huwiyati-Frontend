"use client";

import React from "react";
import { MotionConfig } from "framer-motion";

export interface MotionProviderProps {
  children: React.ReactNode;
}

const SMOOTH_TRANSITION = {
  duration: 0.28,
  ease: [0.22, 1, 0.36, 1] as const,
};

/**
 * Global Framer Motion configuration respecting system `prefers-reduced-motion`
 * and establishing the snappy easing curve across the entire application.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  return (
    <MotionConfig reducedMotion="user" transition={SMOOTH_TRANSITION}>
      {children}
    </MotionConfig>
  );
}
