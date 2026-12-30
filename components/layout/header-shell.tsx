"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

export function HeaderShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    let timer: number | undefined;
    let previousY = Math.max(0, window.scrollY);
    const show = () => header.removeAttribute("data-hiding");
    const updateBackground = () => header.toggleAttribute("data-scrolled", window.scrollY > 16);
    const scroll = () => {
      updateBackground();
      const y = Math.max(0, window.scrollY);
      const descending = y > previousY;
      previousY = y;
      window.clearTimeout(timer);
      if (!descending) {
        show();
        return;
      }
      header.setAttribute("data-hiding", "");
      timer = window.setTimeout(show, 260);
    };
    show();
    updateBackground();
    window.addEventListener("scroll", scroll, { passive: true });
    header.addEventListener("focusin", show);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", scroll);
      header.removeEventListener("focusin", show);
    };
  }, [pathname]);

  return (
    <header ref={ref} className={pathname === "/" ? "site-header site-header-overlay" : "site-header site-header-overlay site-header-inner"}>
      {children}
    </header>
  );
}
