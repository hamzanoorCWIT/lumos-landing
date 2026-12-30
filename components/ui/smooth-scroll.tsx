"use client";

import Lenis from "lenis";
import { useEffect } from "react";

export function SmoothScroll() {
  useEffect(() => {
    // Direction of the current wheel/touch gesture, set before Lenis checks `prevent`.
    let horizontal = false;
    const lenis = new Lenis({
      autoRaf: true,
      smoothWheel: true,
      lerp: 0.085,
      syncTouch: false,
      anchors: true,
      respectReducedMotion: true,
      stopInertiaOnNavigate: true,
      // Menus scroll natively. Horizontal rails scroll natively only for sideways
      // gestures; up/down over them still scrolls the page smoothly.
      prevent: (node) => node.matches("#mobile-navigation, .mega-menu, [data-lenis-prevent]")
        || (horizontal && node.matches(".review-carousel, .treatment-carousel, .doctors-grid")),
      virtualScroll: ({ event, deltaX, deltaY }) => {
        horizontal = Math.abs(deltaX) > Math.abs(deltaY);
        return !event.ctrlKey && !event.shiftKey;
      },
    });

    // Back/forward navigation must not retain momentum from the previous page.
    const reset = () => lenis.reset();
    window.addEventListener("popstate", reset);
    return () => {
      window.removeEventListener("popstate", reset);
      lenis.destroy();
    };
  }, []);

  return null;
}
