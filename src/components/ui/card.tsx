"use client";

/**
 * Watermelon UI-inspired spotlight card — cursor-tracked radial glow
 * (motion.dev useMotionValue + useSpring + useMotionTemplate).
 */
import { motion, useMotionValue, useSpring, useMotionTemplate } from "framer-motion";
import { useRef, type ReactNode, type MouseEvent } from "react";

export function SpotlightCard({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const sx = useSpring(mx, { stiffness: 140, damping: 20 });
  const sy = useSpring(my, { stiffness: 140, damping: 20 });
  const glow = useMotionTemplate`radial-gradient(420px circle at ${sx}% ${sy}%, rgba(163,230,53,.13), transparent 65%)`;

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 100);
    my.set(((e.clientY - r.top) / r.height) * 100);
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className={`group relative overflow-hidden rounded-2xl border border-white/[.07] bg-white/[.03] backdrop-blur-lg transition-colors duration-300 hover:border-white/[.16] ${className}`}
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: glow }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
