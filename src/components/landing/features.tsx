"use client";

import { motion, type Variants } from "motion/react";
import { ShieldCheck, Wallet, Layers, Clock } from "lucide-react";
import Container from "./container";
import Heading from "./heading";
import { RadarVisual, PipelineVisual, HandoverVisual, StatusGridVisual } from "./feature-visuals";
import { VaultFigure, RelayFigure, LockersFigure, FormatFigure } from "@/components/hairline/figures";

/**
 * Features — adapted from Watermelon UI
 * (src/components/landing/features.tsx, MIT, © WatermelonCorp).
 *
 * Watermelon runs a 5-column bento with alternating 3/2 spans and a
 * masked SVG visual bleeding out of the right edge of each card. The same
 * layout now carries this store's four trust pillars.
 */

export type Feature = {
  title: string;
  body: string;
  icon: typeof ShieldCheck;
  span: string;
  /** Any component that renders an element — an SVG visual or a Hairline figure. */
  visual: React.ComponentType<Record<string, never>> | React.ComponentType;
};

export const FEATURES: Feature[] = [
  {
    title: "Verified handover",
    body: "Every account is checked before it reaches the store. Inventory, level and linked-skin details are published exactly as inspected.",
    icon: ShieldCheck,
    span: "lg:col-span-3",
    visual: VaultFigure,
  },
  {
    title: "Instant UC delivery",
    body: "UC bundles are credited to the UID you enter at checkout, usually within minutes of payment confirmation.",
    icon: Wallet,
    span: "lg:col-span-2",
    visual: RelayFigure,
  },
  {
    title: "Real inventory only",
    body: "Listings are database-backed. Nothing is staged, nothing is a mock-up — if a card is on the shelf, it is for sale.",
    icon: Layers,
    span: "lg:col-span-2",
    visual: LockersFigure,
  },
  {
    title: "Tracked end to end",
    body: "Order state, payment proof and delivery log live in your account. Support tickets attach directly to the order.",
    icon: Clock,
    span: "lg:col-span-3",
    visual: FormatFigure,
  },
];

export default function Features({
  eyebrow = "Why buy here",
  heading,
  items = FEATURES,
}: {
  /** Mono eyebrow label prefixed with `//`. */
  eyebrow?: string;
  /** Heading JSX; defaults to the store trust headline. */
  heading?: React.ReactNode;
  /** Pillar cards — defaults to the store's four trust pillars. */
  items?: Feature[];
} = {}) {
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
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:24px_24px]" />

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
            {eyebrow}
          </motion.div>
          <motion.div variants={itemVariants}>
            <Heading as="h2" variant="big" className="text-balance text-foreground font-sans">
              {heading ?? (
                <>
                  Built on <span className="text-primary">control</span>, not luck
                </>
              )}
            </Heading>
          </motion.div>
        </motion.div>

        <motion.div
          className="grid auto-rows-[300px] grid-cols-1 gap-6 lg:grid-cols-5"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {items.map(({ title, body, icon: Icon, span, visual: Visual }) => (
            <motion.article
              key={title}
              variants={itemVariants}
              className={`group relative overflow-hidden border border-white/[.08] bg-[#0c0c0c] transition-colors duration-300 hover:border-white/[.16] ${span}`}
            >
              <div className="absolute left-0 top-0 h-2 w-2 border-l border-t border-white/40" />
              <div className="absolute right-0 top-0 h-2 w-2 border-r border-t border-white/40" />
              <div className="absolute bottom-0 left-0 h-2 w-2 border-b border-l border-white/40" />
              <div className="absolute bottom-0 right-0 h-2 w-2 border-b border-r border-white/40" />

              <div className="relative z-10 flex h-full flex-col justify-center p-8 md:max-w-[58%]">
                <Icon className="mb-5 h-5 w-5 text-primary" />
                <h3 className="font-sans text-lg font-bold tracking-[-.02em] text-foreground">{title}</h3>
                <p className="mt-3 max-w-[34ch] text-[13px] leading-6 text-white/45">{body}</p>
              </div>

              <Visual />
            </motion.article>
          ))}
        </motion.div>
      </Container>
    </section>
  );
}
