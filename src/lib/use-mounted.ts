"use client";

/**
 * `useMounted` — false during SSR and the first client render, true after.
 *
 * Never use this to conditionally render content. Use it to decide whether an
 * entrance animation is allowed to run at all.
 *
 * Why it exists: framer-motion serialises `initial={{ opacity: 0 }}` into the
 * server HTML. Any element whose visibility depends on that initial value is
 * invisible until hydration finishes — and permanently invisible if JS never
 * runs, which is how the header wordmark disappeared and how the home hero was
 * shipping a blank first screen.
 *
 * The pattern is:
 *
 *   const mounted = useMounted();
 *   <motion.div initial={mounted ? { opacity: 0, y: 18 } : false} animate={...} />
 *
 * Server HTML therefore contains no `opacity:0`, and the animation still plays
 * for anyone who lands with a working client.
 */
import { useEffect, useState } from "react";

export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
