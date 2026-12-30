"use client";
import { useSiteData } from "@/components/cms-provider";

import { useEffect, useId, useRef, type PointerEvent } from "react";
import type { GoogleReview } from "@/lib/review-parser";
import { GoogleIcon } from "@/components/ui/icons";

/** Time each review stays in view before the carousel moves on. */
const AUTOPLAY_MS = 5000;

export function ReviewCarousel({ reviews }: { reviews: GoogleReview[] }) {
  const { copy: uiCopy, site } = useSiteData();

  const rail = useRef<HTMLDivElement>(null);
  const carouselId = useId();
  const shell = useRef<HTMLDivElement>(null);
  const hovering = useRef(false);
  const dragging = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  function step(element: HTMLDivElement) {
    return (element.querySelector<HTMLElement>(".review-card")?.getBoundingClientRect().width ?? 0) + 16;
  }

  function navigate(direction: -1 | 1) {
    const element = rail.current;
    if (!element || reviews.length < 2) return;
    const width = step(element);
    const current = Math.round(element.scrollLeft / width);
    const target = direction === -1 && current === 0 ? reviews.length - 1 : current + direction;
    element.scrollTo({
      left: target * width,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const element = event.currentTarget;
    const moved = dragging.current?.moved;
    dragging.current = null;
    element.classList.remove("is-dragging");
    if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
    if (moved) element.scrollTo({ left: Math.round(element.scrollLeft / step(element)) * step(element), behavior: "smooth" });
  }

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (hovering.current || dragging.current || motion.matches || document.hidden || shell.current?.contains(document.activeElement)) return;
      const bounds = element.getBoundingClientRect();
      if (!bounds.width || bounds.top >= window.innerHeight || bounds.bottom <= 0) return;
      const width = step(element);
      element.scrollTo({ left: (Math.round(element.scrollLeft / width) + 1) * width, behavior: "smooth" });
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      ref={shell}
      className="review-carousel-shell"
      onMouseEnter={() => { hovering.current = true; }}
      onMouseLeave={() => { hovering.current = false; }}
    >
    <div
      ref={rail}
      id={carouselId}
      className="review-cards review-carousel"
      role="region"
      aria-label={uiCopy["components__ui__review-carousel"]["text_1"]}
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        navigate(event.key === "ArrowLeft" ? -1 : 1);
      }}
      onDragStart={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        suppressClick.current = false;
        if (event.button !== 0 || !event.isPrimary) return;
        dragging.current = { x: event.clientX, left: event.currentTarget.scrollLeft, moved: false };
      }}
      onPointerMove={(event) => {
        const drag = dragging.current;
        if (!drag || event.pointerType === "touch") return;
        const delta = event.clientX - drag.x;
        if (!drag.moved && Math.abs(delta) < 6) return;
        drag.moved = true;
        suppressClick.current = true;
        event.currentTarget.classList.add("is-dragging");
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.scrollLeft = drag.left - delta;
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onPointerLeave={() => { if (dragging.current && !dragging.current.moved) dragging.current = null; }}
      onClickCapture={(event) => {
        if (suppressClick.current && event.detail !== 0) { event.preventDefault(); event.stopPropagation(); }
      }}
      onScroll={(event) => {
        const element = event.currentTarget;
        const cycle = step(element) * reviews.length;
        if (!dragging.current && element.scrollLeft >= cycle - 1) element.scrollTo({ left: 0, behavior: "instant" });
      }}
    >
      {[...reviews, ...reviews.slice(0, 2)].map((review, index) => (
        <article className="review-card" key={`${review.id}-${index}`} aria-hidden={index >= reviews.length ? true : undefined}>
          <div className="review-card-top">
            <div className="stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</div>
            <GoogleIcon size={22} className="review-google" />
          </div>
          <p dir="auto">{review.text ? <>{review.text}{review.excerpt && "…"}</> : uiCopy.global_labels.ratingOnly}</p>
          <p className="review-author">
            <span dir="auto">{review.author}</span> {uiCopy["components__ui__review-carousel"]["text_2"]}{uiCopy["components__ui__review-carousel"]["text_3"]}
            <a href={review.href ?? site.googleReviewsHref} target="_blank" rel="noopener noreferrer" tabIndex={index >= reviews.length ? -1 : undefined} aria-label={`Read ${review.author}'s full review on Google`}>{uiCopy["components__ui__review-carousel"]["text_4"]}</a>
            <br />
            <time dateTime={review.publishedAt}>{new Date(review.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</time>
          </p>
        </article>
      ))}
    </div>
    <div className="review-carousel-controls" aria-label={uiCopy["components__ui__review-carousel"]["text_5"]}>
      <button type="button" aria-label={uiCopy["components__ui__review-carousel"]["text_6"]} aria-controls={carouselId} disabled={reviews.length < 2} onClick={() => navigate(-1)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg>
        <span>{uiCopy["components__ui__review-carousel"]["text_7"]}</span>
      </button>
      <button type="button" aria-label={uiCopy["components__ui__review-carousel"]["text_8"]} aria-controls={carouselId} disabled={reviews.length < 2} onClick={() => navigate(1)}>
        <span>{uiCopy["components__ui__review-carousel"]["text_9"]}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg>
      </button>
    </div>
    </div>
  );
}
