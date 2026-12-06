"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Route transition layer (Motion.dev pattern).
 *
 * `template.tsx` re-mounts on every navigation, so this gives each route a
 * cinematic entrance without touching page logic. Reduced-motion users get
 * an instant, transform-free render.
 */
export default function Template({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();

  if (reduce) return <>{children}</>;

  /* `initial={false}` matters more than it looks: a route transition must not
     serialise `opacity:0` into the server HTML for the whole page. If the JS
     bundle is slow, blocked, or being read by a crawler, the content simply
     appears already visible. The entrance is a translate-only nudge. */
  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
