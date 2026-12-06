"use client";

/**
 * TiltStage — CSS-3D perspective wrapper.
 *
 * Gives a surface real depth: the panel rotates on X/Y toward the pointer,
 * lifts on Z, and its inner layers translate at different rates so the
 * parallax reads as physical rather than a scale transform.
 *
 * Why CSS and not WebGL: the site's whole language is glass and hairlines.
 * A canvas renderer would ship ~150kB to rotate a rectangle, and it would not
 * blur the page behind it. This uses `transform-style: preserve-3d` with
 * `translate3d`, so it composites on the GPU and still sits inside the
 * backdrop-filter stack.
 *
 * Guardrails:
 *  - pointer events are ignored on touch (`(hover: none)`), where a tilt is
 *    just a wobble under the thumb
 *  - `prefers-reduced-motion` disables the transform entirely
 *  - the resting state is the flat, fully visible panel, never rotated
 */
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export function TiltStage({
  children,
  className,
  intensity = 6,
  glare = true,
}: {
  children: React.ReactNode;
  className?: string;
  /** Max rotation in degrees. 6 is a glance, 14 is a toy. */
  intensity?: number;
  glare?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0, px: 0.5, py: 0.5 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(fine && !reduced);
  }, []);

  const onMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enabled) return;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      setTilt({
        x: (0.5 - py) * intensity,
        y: (px - 0.5) * intensity,
        px,
        py,
      });
    },
    [enabled, intensity],
  );

  const onLeave = useCallback(() => setTilt({ x: 0, y: 0, px: 0.5, py: 0.5 }), []);

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("relative [perspective:1400px]", className)}
    >
      <div
        className="relative [transform-style:preserve-3d] transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: enabled
            ? `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(0)`
            : undefined,
        }}
      >
        {children}

        {glare && enabled && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
            style={{
              background: `radial-gradient(30rem 22rem at ${tilt.px * 100}% ${tilt.py * 100}%, rgba(255,255,255,.14), transparent 55%)`,
              opacity: tilt.x === 0 && tilt.y === 0 ? 0 : 1,
            }}
          />
        )}
      </div>
    </div>
  );
}

/**
 * DepthLayer — a child that sits at a fixed Z inside a TiltStage.
 * Positive values float above the panel; negative sink behind it.
 */
export function DepthLayer({
  z = 40,
  className,
  children,
}: {
  z?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn("relative [transform-style:preserve-3d]", className)}
      style={{ transform: `translateZ(${z}px)` }}
    >
      {children}
    </div>
  );
}
