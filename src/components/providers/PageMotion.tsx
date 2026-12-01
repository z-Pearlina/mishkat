"use client";

import { useEffect } from "react";

/*
 * Two page-wide motion helpers, sharing one MutationObserver:
 *
 * 1. Scroll entrances for server-rendered content ([data-reveal], with [data-child]
 *    parts that follow their parent). Instead of a script per paragraph, one
 *    IntersectionObserver plays them all. Each entrance is a Web Animation held at
 *    its first frame until the element scrolls in, so the DOM itself is never
 *    touched: no class to toggle, nothing for React to find changed when it
 *    hydrates, and content stays visible if scripts never run. What is already on
 *    screen when the page first loads is left as it is.
 *
 * 2. Looping CSS animations inside [data-animated] sections are paused while the
 *    section is off screen, through the same API, and resumed when it returns.
 *
 * Only opacity and transform are animated, so phones run all of it on the GPU.
 */

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

const FROM: Record<string, Keyframe> = {
  up: { opacity: 0, transform: "translate3d(0, 26px, 0)" },
  fade: { opacity: 0 },
  scale: { opacity: 0, transform: "scale(0.94)" },
  // Start and end follow the reading direction: in Arabic, start is the right.
  start: { opacity: 0, transform: "translate3d(30px, 0, 0)" },
  end: { opacity: 0, transform: "translate3d(-30px, 0, 0)" },
  star: { opacity: 0, transform: "rotate(-90deg) scale(0.4)" },
  // Hairlines draw themselves instead of fading.
  line: { transform: "scaleX(0)" },
  rule: { transform: "scaleY(0)" },
};

/** The --d delay (in seconds) that the markup sets inline, in milliseconds. */
function delayOf(el: Element) {
  const seconds = parseFloat((el as HTMLElement).style?.getPropertyValue("--d") ?? "");
  return Number.isFinite(seconds) ? seconds * 1000 : 0;
}

/** An entrance waiting at its first frame. The end state is the element's own style. */
function hold(el: Element, kind: string | null) {
  const from = FROM[kind || "up"] ?? FROM.up;
  const animation = el.animate([{ ...from, offset: 0 }], {
    duration: kind === "fade" ? 1000 : 1150,
    easing: EASE,
    delay: delayOf(el),
    fill: "backwards",
  });
  animation.pause();
  return animation;
}

/** The beam of light that crosses a verse card once. */
function sweep(el: Element) {
  const animation = el.animate(
    [{ transform: "translate3d(210%, 0, 0)" }, { transform: "translate3d(-110%, 0, 0)" }],
    { duration: 2400, delay: 450, easing: EASE },
  );
  animation.pause();
  return animation;
}

export function PageMotion() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const waiting = new Map<Element, Animation[]>();
    const reveals = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveals.unobserve(entry.target);
          waiting.get(entry.target)?.forEach((animation) => animation.play());
          waiting.delete(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    const pausedByUs = new WeakSet<Animation>();
    const loops = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          for (const animation of entry.target.getAnimations({ subtree: true })) {
            if (animation.effect?.getComputedTiming().iterations !== Infinity) continue;
            if (entry.isIntersecting) {
              if (pausedByUs.has(animation)) {
                pausedByUs.delete(animation);
                animation.play();
              }
            } else if (animation.playState === "running") {
              animation.pause();
              pausedByUs.add(animation);
            }
          }
        }
      },
      { rootMargin: "120px 0px" },
    );

    const seenLoops = new WeakSet<Element>();
    const seenReveals = new WeakSet<Element>();
    const scan = (firstLoad: boolean) => {
      document.querySelectorAll("[data-animated]").forEach((el) => {
        if (seenLoops.has(el)) return;
        seenLoops.add(el);
        loops.observe(el);
      });
      if (reduceMotion) return;
      const height = window.innerHeight;
      document.querySelectorAll("[data-reveal]").forEach((el) => {
        if (seenReveals.has(el)) return;
        seenReveals.add(el);
        if (firstLoad) {
          const box = el.getBoundingClientRect();
          if (box.top < height && box.bottom > 0) return;
        }
        try {
          const held = [hold(el, el.getAttribute("data-reveal"))];
          el.querySelectorAll("[data-child]").forEach((child) => {
            if (child.closest("[data-reveal]") === el) held.push(hold(child, child.getAttribute("data-child")));
          });
          el.querySelectorAll(":scope > .verse-sweep").forEach((beam) => held.push(sweep(beam)));
          waiting.set(el, held);
          reveals.observe(el);
        } catch {
          // Web Animations unavailable: the content simply stays as it is.
        }
      });
    };

    scan(true);
    // Content that arrives later (client navigation, streamed sections) is picked up
    // before it is painted, at most once a frame.
    let queued = false;
    const mutations = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        scan(false);
      });
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      reveals.disconnect();
      loops.disconnect();
      waiting.forEach((held) => held.forEach((animation) => animation.cancel()));
    };
  }, []);
  return null;
}
