"use client";

import { ReactLenis } from "lenis/react";
import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { IntroProvider } from "./IntroProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis root options={{ lerp: 0.09, anchors: true, stopInertiaOnNavigate: true }}>
        <IntroProvider>{children}</IntroProvider>
      </ReactLenis>
    </MotionConfig>
  );
}
