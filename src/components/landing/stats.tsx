"use client";

import { useEffect, useRef } from "react";
import { motion, animate, useInView, type Variants } from "motion/react";
import { Boxes, Sparkles, LayoutGrid, ShieldCheck } from "lucide-react";
import Container from "./container";
import Heading from "./heading";

/**
 * Stats — adapted from Watermelon UI (src/components/landing/stats.tsx,
 * MIT, © WatermelonCorp).
 *
 * Keeps the two things that make the block feel alive:
 *   1. `CountingNumber` — animate() from 0 to the target on first view.
 *   2. The full technical frame: top/bottom rules, side guides, and
 *      crosshairs at every intersection.
 */

function CountingNumber({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const numMatch = value.match(/\d+(\.\d+)?/);
  const number = numMatch ? parseFloat(numMatch[0]) : 0;
  const decimals = numMatch && numMatch[0].includes(".") ? 1 : 0;
  const suffix = value.replace(/[\d.]+/g, "");

  useEffect(() => {
    if (!isInView || !ref.current) return;
    const controls = animate(0, number, {
      duration: 2.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        if (ref.current) ref.current.textContent = latest.toFixed(decimals);
      },
    });
    return controls.stop;
  }, [isInView, number, decimals]);

  return (
    <span className="tabular-nums">
      <span ref={ref}>0</span>
      {suffix}
    </span>
  );
}

export default function Stats({
  customers,
  orders,
  rating,
  listings,
}: {
  customers: string;
  orders: string;
  rating: string;
  listings: number;
}) {
  const statsData = [
    { id: 1, value: customers, label: "Trusted customers", icon: <Boxes className="text-primary h-6 w-6" /> },
    { id: 2, value: orders, label: "Orders delivered", icon: <Sparkles className="text-primary h-6 w-6" /> },
    { id: 3, value: rating, label: "Player rating", icon: <ShieldCheck className="text-primary h-6 w-6" /> },
    { id: 4, value: String(listings), label: "Live listings", icon: <LayoutGrid className="text-primary h-6 w-6" /> },
  ];

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
  };
  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.2, 0, 0, 1] } },
  };

  return (
    <section className="relative w-full overflow-hidden bg-[#101010] py-24 font-mono md:py-32">
      {/* technical borders */}
      <div className="absolute left-0 top-0 hidden w-full border-t border-white/5 lg:block" />
      <div className="absolute bottom-0 left-0 hidden w-full border-b border-white/5 lg:block" />
      <div className="absolute bottom-0 left-8 top-0 hidden w-px bg-white/5 md:left-16 lg:block" />
      <div className="absolute bottom-0 right-8 top-0 hidden w-px bg-white/5 md:right-16 lg:block" />

      {/* crosshairs at the four intersections */}
      {[
        "left-8 top-0 -translate-x-1/2 -translate-y-1/2 md:left-16",
        "right-8 top-0 translate-x-1/2 -translate-y-1/2 md:right-16",
        "left-8 bottom-0 -translate-x-1/2 translate-y-1/2 md:left-16",
        "right-8 bottom-0 translate-x-1/2 translate-y-1/2 md:right-16",
      ].map((pos) => (
        <div key={pos} className={`absolute z-10 hidden h-4 w-4 lg:block ${pos}`}>
          <div className="absolute inset-x-0 top-1/2 h-px bg-white/20" />
          <div className="absolute inset-y-0 left-1/2 w-px bg-white/20" />
        </div>
      ))}

      <Container className="relative z-10">
        <motion.div
          className="mb-16 flex flex-col items-start text-left md:items-center md:text-center"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          <motion.div
            variants={itemVariants}
            className="text-primary mb-8 inline-flex items-center text-xs font-bold uppercase tracking-widest"
          >
            <span className="mr-3 opacity-70">{"//"}</span>
            Telemetry data
          </motion.div>
          <motion.div variants={itemVariants}>
            <Heading as="h2" variant="big" className="text-balance text-foreground font-sans">
              Numbers from the <span className="text-primary">battleground</span>
            </Heading>
          </motion.div>
          <motion.p
            variants={itemVariants}
            className="mt-6 max-w-2xl text-pretty font-mono text-sm uppercase tracking-widest text-white/50"
          >
            Every figure below is real store activity — no inflated counters.
          </motion.p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {statsData.map((stat) => (
            <motion.div
              key={stat.id}
              variants={itemVariants}
              className="group relative border border-white/10 bg-neutral-950 backdrop-blur-md transition-colors duration-300 hover:bg-white/[.02]"
            >
              <div className="absolute left-0 top-0 h-2 w-2 border-l border-t border-white/40" />
              <div className="absolute right-0 top-0 h-2 w-2 border-r border-t border-white/40" />
              <div className="absolute bottom-0 left-0 h-2 w-2 border-b border-l border-white/40" />
              <div className="absolute bottom-0 right-0 h-2 w-2 border-b border-r border-white/40" />

              <div className="flex h-full w-full flex-col items-center justify-center p-10 text-center">
                <div className="mb-6 opacity-80 transition-transform duration-300 group-hover:scale-110">
                  {stat.icon}
                </div>
                <div className="text-foreground mb-3 font-mono text-4xl font-bold tracking-tight tabular-nums lg:text-5xl">
                  <CountingNumber value={stat.value} />
                </div>
                <div className="text-xs font-bold uppercase tracking-widest text-white/40">{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </Container>
    </section>
  );
}
