"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function GamingEnhancements() {
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.classList.add("reveal-ready");

    const revealNow = (element: Element) => element.classList.add("reveal-visible");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let observer: IntersectionObserver | null = null;
    if (!reducedMotion) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            revealNow(entry.target);
            observer?.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      );
    }

    const observe = () => {
      document.querySelectorAll<HTMLElement>("[data-aos]:not(.reveal-visible)").forEach((element) => {
        if (reducedMotion) revealNow(element);
        else observer?.observe(element);
      });
    };

    observe();
    const initialTimer = window.setTimeout(observe, 350);
    let mutationTimer: number | undefined;
    const mutationObserver = new MutationObserver(() => {
      window.clearTimeout(mutationTimer);
      mutationTimer = window.setTimeout(observe, 80);
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(initialTimer);
      window.clearTimeout(mutationTimer);
      mutationObserver.disconnect();
      observer?.disconnect();
    };
  }, [pathname]);

  return null;
}
