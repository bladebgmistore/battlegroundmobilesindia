"use client";

import { useEffect, useRef } from "react";

/**
 * `useDialog` — the shared dialog contract for this store.
 *
 * Hallmark Floor 6 (`:focus-visible` present), unslop pass 7 (states exist) and
 * the plain accessibility expectations for a modal: Escape closes, the page
 * behind stops scrolling, Tab cycles inside the panel, focus returns to whatever
 * opened it, and the panel carries `role="dialog"` + `aria-modal` + a label.
 *
 * Returns the ref to attach to the panel, plus the `role`/`aria` props to spread.
 * `lockScroll` defaults to true; pass false if a parent already locks.
 */
export function useDialog<T extends HTMLElement = HTMLDivElement>({
  open,
  onClose,
  labelId,
  lockScroll = true,
}: {
  open: boolean;
  onClose: () => void;
  /** id of the element that names the dialog (its heading). */
  labelId?: string;
  lockScroll?: boolean;
}) {
  const panelRef = useRef<T | null>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    // Remember what had focus so it can be handed back on close.
    restoreRef.current = document.activeElement as HTMLElement | null;

    const panel = panelRef.current;
    if (panel) {
      const first = panel.querySelector<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      (first ?? panel).focus({ preventScroll: true });
    }

    const previouslyFocused = restoreRef.current;
    const { overflow, paddingRight } = document.body.style;
    if (lockScroll) {
      // Reserve the scrollbar's width so locking does not shift the layout.
      const gap = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panel) return;

      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, lockScroll]);

  return {
    panelRef,
    panelProps: {
      role: "dialog" as const,
      "aria-modal": true,
      "aria-labelledby": labelId,
      tabIndex: -1,
    },
  };
}
