"use client";

import { useEffect, useRef } from "react";

/** Load and play only visible carousel clips, retaining a poster when motion is off. */
export function TreatmentVideo({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function syncPlayback() {
      if (!video) return;
      if (visible && !motion.matches && !document.hidden) {
        if (!video.getAttribute("src")) video.src = src;
        void video.play().catch(() => { /* Keep the poster if autoplay is unavailable. */ });
      } else video.pause();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }, { threshold: 0.1 });
    observer.observe(video);
    motion.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      video.pause();
    };
  }, [src]);

  return <video ref={ref} className="media-fill treatment-video" poster={poster} muted loop playsInline preload="none" aria-hidden="true" />;
}
