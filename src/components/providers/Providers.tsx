"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { MotionConfig } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { IntroProvider } from "./IntroProvider";
import { PageMotion } from "./PageMotion";

/** Smooth scrolling keeps its own position, so start each new page at the top. */
function ScrollToTopOnNavigate() {
  const lenis = useLenis();
  const pathname = usePathname();
  useEffect(() => {
    if (window.location.hash) return;
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
  }, [lenis, pathname]);
  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis root options={{ lerp: 0.09, anchors: true, stopInertiaOnNavigate: true }}>
        <ScrollToTopOnNavigate />
        <PageMotion />
        <IntroProvider>{children}</IntroProvider>
      </ReactLenis>
    </MotionConfig>
  );
}
