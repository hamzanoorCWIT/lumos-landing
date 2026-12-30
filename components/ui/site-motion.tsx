"use client";

import { useEffect } from "react";

// Animate existing server-rendered content without changing layout or hiding it
// behind a JavaScript-dependent CSS class. Carousels animate as a single unit.
const targets = [
  "[data-reveal]",
  "[data-treatment-content] :is(h2, h3, p, li, .button, details, figure, .placeholder)",
  ".hero-content > h1", ".hero-content > .actions > *",
  ".page-hero-copy > :not(.actions)", ".page-hero-copy > .actions > *", ".page-hero-media",
  ".section-heading > div > *", ".section-heading > .text-link",
  ".section-heading > .eyebrow", ".section-heading > h2",
  ".specialty-card", ".step-card", ".doctors-grid > article",
  ".offer-card", ".group-cards > li", ".treatment-tiles > li",
  ".treatment-group-heading", ".clinic-photo", ".clinic-grid > div > :not(.benefits)",
  ".benefits > *", ".reviews-grid > div:first-child > *", ".review-carousel-shell",
  ".results-grid > *", ".faq-column > .faq-item", ".treatment-carousel-shell",
  ".treatment-body > *", ".page-aside", ".mobile-stats > *",
  ".mobile-offer > *", ".mobile-specialist", ".footer-cta",
  ".footer-grid > *", ".mobile-footer > *",
].join(", ");

export function SiteMotion() {
  useEffect(() => {
    if (!window.IntersectionObserver || !Element.prototype.animate) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const seen = new WeakSet<Element>();
    const revealed = new WeakSet<Element>();
    const active = new Map<Element, Animation>();
    // A per-section clock preserves the sequence across observer callbacks.
    // Cap the wait so fast scrolling never builds a long animation queue.
    const nextReveal = new WeakMap<Element, number>();
    let previousScroll = window.scrollY;
    let direction = 1;

    function onScroll() {
      const position = window.scrollY;
      if (position !== previousScroll) direction = position > previousScroll ? 1 : -1;
      previousScroll = position;
    }

    function cancelAnimations() {
      active.forEach((animation) => animation.cancel());
      active.clear();
    }

    const observer = new IntersectionObserver((entries) => {
      const ordered = [...entries].sort((a, b) => {
        const position = a.target.compareDocumentPosition(b.target);
        return position & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : position & Node.DOCUMENT_POSITION_PRECEDING ? 1 : 0;
      });
      for (const entry of ordered) {
        const element = entry.target;
        if (!entry.isIntersecting) {
          // Re-arm only after the whole element leaves the viewport.
          // Ignore transient crossings caused by its own entrance animation.
          if (!active.has(element)) revealed.delete(element);
          continue;
        }
        if (revealed.has(element) || entry.intersectionRatio < 0.15) continue;
        revealed.add(element);
        if (preference.matches || element.contains(document.activeElement) || active.size >= 18) continue;
        // Restored scroll positions should not replay content already above us.
        if (entry.boundingClientRect.bottom <= 0) continue;
        const group = element.closest("section, footer") ?? element.parentElement ?? element;
        const now = performance.now();
        const delay = Math.min(Math.max((nextReveal.get(group) ?? now) - now, 0), 420);
        nextReveal.set(group, now + delay + 110);
        const animation = element.animate(
          [{ opacity: 0, translate: `0 ${direction * 16}px` }, { opacity: 1, translate: "0 0" }],
          { duration: 620, delay, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
        );
        active.set(element, animation);
        animation.onfinish = () => {
          active.delete(element);
          const bounds = element.getBoundingClientRect();
          if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) revealed.delete(element);
        };
      }
    }, { threshold: [0, 0.15], rootMargin: "0px" });

    function register(root: Element) {
      const candidates = [...(root.matches(targets) ? [root] : []), ...root.querySelectorAll(targets)];
      for (const element of candidates) {
        if (seen.has(element) || !element.closest("main, footer")) continue;
        // Avoid nested reveals, carousel clones, and hidden navigation surfaces.
        if (element.parentElement?.closest(targets) || element.closest('[aria-hidden="true"]')) continue;
        seen.add(element);
        observer.observe(element);
      }
    }

    register(document.body);
    // Covers client navigation and streamed sections without a pathname hook.
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node instanceof Element) register(node);
        });
        record.removedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          [node, ...node.querySelectorAll(targets)].forEach((element) => {
            observer.unobserve(element);
            seen.delete(element);
            revealed.delete(element);
            active.get(element)?.cancel();
            active.delete(element);
          });
        });
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    function onPreferenceChange() {
      if (preference.matches) cancelAnimations();
    }
    function onInteract(event: Event) {
      if (!(event.target instanceof Node)) return;
      for (const [element, animation] of active) {
        if (element.contains(event.target)) {
          animation.cancel();
          active.delete(element);
        }
      }
    }
    preference.addEventListener("change", onPreferenceChange);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onInteract);
    document.addEventListener("pointerdown", onInteract, { passive: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
      cancelAnimations();
      preference.removeEventListener("change", onPreferenceChange);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onInteract);
      document.removeEventListener("pointerdown", onInteract);
    };
  }, []);

  return null;
}
