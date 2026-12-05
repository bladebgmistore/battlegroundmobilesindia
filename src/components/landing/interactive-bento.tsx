"use client";

import { useState } from "react";
import { motion, AnimatePresence, type Variants } from "motion/react";
import { Bell, Grip, Coins, ArrowRight } from "lucide-react";
import Container from "./container";
import Heading from "./heading";
import { FeatureCard } from "./feature-card";

/**
 * InteractiveBento — adapted from Watermelon UI
 * (src/components/landing/animated-bento.tsx, MIT, © WatermelonCorp).
 *
 * Watermelon demoed AI-agent pickers, a knob slider and a carousel here.
 * The same three-column bento now demos things this store actually does:
 * a morphing notify control, a UC denomination picker, and a live
 * order-throughput readout.
 */

/* ── 1. Morphing button (Watermelon concept, store payload) ─────── */
function MorphingNotify({ onSubmit }: { onSubmit?: (email: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [email, setEmail] = useState("");

  const spring = { type: "spring", stiffness: 240, damping: 18, mass: 1.1 } as const;

  return (
    <div className="flex w-full flex-col items-center justify-center gap-12 p-8">
      <motion.div
        layout
        transition={spring}
        className={`relative flex items-center overflow-hidden border ${
          expanded ? "w-full max-w-[340px] border-primary/30 bg-[#1c1c1e] p-1" : "w-auto border-white/10 bg-[#1c1c1e] p-0"
        }`}
      >
        <AnimatePresence mode="popLayout">
          {expanded && (
            <motion.div
              key="input"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={spring}
              className="flex flex-1 items-center px-3"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                aria-label="Email address for drop alerts"
                className="w-full bg-transparent font-mono text-[13px] text-white outline-none placeholder:text-white/35"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && email) {
                    onSubmit?.(email);
                    setExpanded(false);
                    setEmail("");
                  }
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          layout
          onClick={() => (email ? (onSubmit?.(email), setExpanded(false), setEmail("")) : setExpanded(true))}
          transition={spring}
          className={`flex items-center justify-center gap-2 whitespace-nowrap font-mono text-[11px] font-bold uppercase tracking-[.14em] transition-colors ${
            expanded ? "bg-white px-4 py-2.5 text-black hover:bg-white/90" : "bg-[#1c1c1e] px-5 py-3 text-white hover:bg-[#252529]"
          }`}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {!expanded && (
              <motion.span
                key="bell"
                layout
                initial={{ opacity: 0, scale: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0, filter: "blur(4px)" }}
                transition={spring}
              >
                <Bell className="h-4 w-4" />
              </motion.span>
            )}
          </AnimatePresence>
          <motion.span layout="position">{expanded ? "Notify" : "Get drop alerts"}</motion.span>
        </motion.button>
      </motion.div>
    </div>
  );
}

/* ── 2. UC denomination picker (replaces the knob slider) ───────── */
const TIERS = [60, 325, 660, 1800, 3850];

function UcPicker() {
  const [index, setIndex] = useState(2);
  const angle = -120 + (index / (TIERS.length - 1)) * 240;

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="relative grid h-[150px] w-[150px] place-items-center">
        <div className="absolute inset-0 rounded-full border border-white/10" />
        <div className="absolute inset-[14px] rounded-full border border-dashed border-white/[.07]" />
        <motion.div
          className="absolute inset-0 origin-center"
          animate={{ rotate: angle }}
          transition={{ type: "spring", stiffness: 180, damping: 20 }}
        >
          <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-primary" />
        </motion.div>
        <div className="text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={TIERS[index]}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="font-mono text-2xl font-bold tabular-nums text-white"
            >
              {TIERS[index].toLocaleString("en-IN")}
            </motion.p>
          </AnimatePresence>
          <p className="font-mono text-[9px] uppercase tracking-[.2em] text-white/35">UC</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {TIERS.map((tier, i) => (
          <button
            key={tier}
            onClick={() => setIndex(i)}
            aria-label={`Select ${tier} UC`}
            className={`h-1.5 w-6 transition-colors ${i === index ? "bg-primary" : "bg-white/15 hover:bg-white/30"}`}
          />
        ))}
      </div>
    </div>
  );
}

/* ── 3. Throughput readout (replaces the carousel slider) ───────── */
function ThroughputReadout() {
  const bars = [38, 62, 44, 81, 55, 92, 70];
  return (
    <div className="flex w-full items-end justify-center gap-2 px-4">
      {bars.map((h, i) => (
        <motion.span
          key={i}
          className="w-3 bg-primary/70"
          initial={{ height: 0 }}
          whileInView={{ height: h }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: i * 0.06, ease: [0.2, 0, 0, 1] }}
        />
      ))}
    </div>
  );
}

export default function InteractiveBento({ onNotify }: { onNotify?: (email: string) => void }) {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
  };
  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.2, 0, 0, 1] } },
  };

  return (
    <section className="relative overflow-hidden bg-[#101010] py-24 font-mono md:py-32">
      <div className="absolute left-0 top-0 hidden w-full border-t border-white/5 lg:block" />

      <Container className="relative z-10">
        <motion.div
          className="mb-12 flex flex-col items-start text-left md:items-center md:text-center"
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
            Micro-interactions
          </motion.div>
          <motion.div variants={itemVariants}>
            <Heading as="h2" variant="big" className="text-balance text-foreground font-sans">
              Controls that <span className="text-primary">respond</span>
            </Heading>
          </motion.div>
          <motion.p
            variants={itemVariants}
            className="mt-6 max-w-2xl text-pretty font-mono text-sm uppercase tracking-widest text-white/50"
          >
            Real controls wired to real store actions — not decoration.
          </motion.p>
        </motion.div>

        <motion.div
          className="grid auto-rows-[380px] grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          <FeatureCard title="[ DROP ALERTS ]" variants={itemVariants} className="lg:col-span-2" innerClassName="mt-6">
            <MorphingNotify onSubmit={onNotify} />
          </FeatureCard>

          <FeatureCard title="[ UC TIER ]" variants={itemVariants} innerClassName="mt-4">
            <UcPicker />
          </FeatureCard>

          <FeatureCard title="[ THROUGHPUT ]" variants={itemVariants} innerClassName="mt-6">
            <ThroughputReadout />
          </FeatureCard>

          {/* accent stat card */}
          <motion.div
            variants={itemVariants}
            className="group relative hidden h-full w-full border border-primary/20 bg-primary/5 backdrop-blur-sm lg:col-span-1 lg:block"
          >
            <div className="absolute left-0 top-0 h-2 w-2 border-l border-t border-primary" />
            <div className="absolute right-0 top-0 h-2 w-2 border-r border-t border-primary" />
            <div className="absolute bottom-0 left-0 h-2 w-2 border-b border-l border-primary" />
            <div className="absolute bottom-0 right-0 h-2 w-2 border-b border-r border-primary" />

            <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-6">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(163,255,18,0.1)_1px,transparent_1px)] bg-[size:12px_12px] opacity-20 transition-opacity duration-500 group-hover:opacity-40" />
              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="mb-3 font-mono text-5xl font-bold tabular-nums tracking-tighter text-foreground lg:text-6xl">
                  24/7
                </div>
                <div className="text-xs font-bold uppercase tracking-widest text-primary">Support desk</div>
              </div>
            </div>
          </motion.div>

          <FeatureCard title="[ COMPLETE ORDER ]" variants={itemVariants} innerClassName="mt-6">
            <div className="flex flex-col items-center gap-4 px-6">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[.16em] text-white/40">
                <Coins className="h-3.5 w-3.5 text-primary" /> 3 steps
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[.1em] text-white/55">
                <span>Pick</span>
                <ArrowRight className="h-3 w-3 text-white/25" />
                <span>Pay</span>
                <ArrowRight className="h-3 w-3 text-white/25" />
                <span className="text-primary">Delivered</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-white/25">
                <Grip className="h-3 w-3" /> swipe to browse
              </div>
            </div>
          </FeatureCard>
        </motion.div>
      </Container>
    </section>
  );
}
