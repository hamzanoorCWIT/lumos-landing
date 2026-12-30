"use client";
import { useSiteData } from "@/components/cms-provider";

import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react";

export function TreatmentCarousel({ children, count }: { children: ReactNode; count: number }) {
  const { copy: uiCopy } = useSiteData();

  const rail = useRef<HTMLDivElement>(null);
  const interacting = useRef(false);
  const drag = useRef<{ x: number; scroll: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [paused, setPaused] = useState(false);
  const labels = uiCopy["components__ui__treatment-carousel"];

  /** Width of one card plus the gap: the distance one arrow press moves. */
  function stepOf(element: HTMLDivElement) {
    const card = element.querySelector<HTMLElement>(".treatment-card");
    return card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(element).columnGap) : 0;
  }

  /** Move one card left or right. The rail holds a second copy of the cards, so it loops both ways. */
  function navigate(direction: -1 | 1) {
    const element = rail.current;
    if (!element) return;
    const step = stepOf(element);
    if (!step) return;
    const smooth = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    let index = Math.round(element.scrollLeft / step);
    if (direction === -1 && index === 0) {
      // At the first card: jump to the same card in the copy, then step back.
      index = count;
      element.scrollTo({ left: index * step, behavior: "instant" });
    }
    element.scrollTo({ left: (index + direction) * step, behavior: smooth });
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const element = event.currentTarget;
    const moved = drag.current?.moved;
    drag.current = null;
    element.classList.remove("is-dragging");
    if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
    if (!moved) return;
    const card = element.querySelector<HTMLElement>(".treatment-card");
    if (!card) return;
    const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(element).columnGap);
    element.scrollTo({ left: Math.round(element.scrollLeft / step) * step, behavior: "smooth" });
  }

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    element.querySelectorAll<HTMLElement>(".treatment-carousel-copies a, .treatment-carousel-copies iframe").forEach((item) => {
      item.tabIndex = -1;
    });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (paused || interacting.current || drag.current || motion.matches || document.hidden) return;
      const bounds = element.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
      const card = element.querySelector<HTMLElement>(".treatment-card");
      if (!card) return;
      const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(element).columnGap);
      element.scrollTo({ left: (Math.round(element.scrollLeft / step) + 1) * step, behavior: "smooth" });
    }, 3500);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <div className="treatment-carousel-shell" role="region" aria-roledescription="carousel" aria-label={uiCopy["components__ui__treatment-carousel"]["text_1"]}>
      <div
        ref={rail}
        className="treatment-carousel"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          navigate(event.key === "ArrowLeft" ? -1 : 1);
        }}
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          suppressClick.current = false;
          if (event.pointerType === "touch" || event.button !== 0 || !event.isPrimary) return;
          drag.current = { x: event.clientX, scroll: event.currentTarget.scrollLeft, moved: false };
        }}
        onPointerMove={(event) => {
          const current = drag.current;
          if (!current) return;
          const distance = event.clientX - current.x;
          if (!current.moved && Math.abs(distance) < 6) return;
          current.moved = true;
          suppressClick.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.classList.add("is-dragging");
          event.currentTarget.scrollLeft = current.scroll - distance;
          event.preventDefault();
        }}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onPointerLeave={() => {
          if (drag.current && !drag.current.moved) drag.current = null;
        }}
        onClickCapture={(event) => {
          if (suppressClick.current && event.detail !== 0) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onMouseEnter={() => { interacting.current = true; }}
        onMouseLeave={() => { interacting.current = false; }}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
        }}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
        onTouchCancel={() => setPaused(false)}
        onScroll={() => {
          const element = rail.current;
          const card = element?.querySelector<HTMLElement>(".treatment-card");
          if (!element || !card || drag.current) return;
          const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(element).columnGap);
          const cycle = step * count;
          if (element.scrollLeft >= cycle - 1) {
            element.scrollTo({ left: Math.max(0, element.scrollLeft - cycle), behavior: "instant" });
          }
        }}
      >
        {children}
        <div className="treatment-carousel-copies" aria-hidden="true">{children}</div>
      </div>
      <button
        type="button"
        className="treatment-carousel-arrow treatment-carousel-prev"
        aria-label={labels["text_2"] ?? "Previous treatment"}
        onClick={() => navigate(-1)}
        onMouseEnter={() => { interacting.current = true; }}
        onMouseLeave={() => { interacting.current = false; }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg>
      </button>
      <button
        type="button"
        className="treatment-carousel-arrow treatment-carousel-next"
        aria-label={labels["text_3"] ?? "Next treatment"}
        onClick={() => navigate(1)}
        onMouseEnter={() => { interacting.current = true; }}
        onMouseLeave={() => { interacting.current = false; }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg>
      </button>
    </div>
  );
}
