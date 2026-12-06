"use client";

/**
 * HERO SECTION 9 — demo / integration example
 *
 * Shows the prop contract with this store's real data shape instead of the
 * education-themed placeholder copy from the source snippet. Mounted only
 * where a page wants the split hero: `/` uses the bespoke `HomePage` hero,
 * and `pages/` uses this component directly.
 */

import HeroSection, { type HeroSectionProps } from "@/components/ui/hero-section-9";
import { Layers, Package, Sparkles } from "lucide-react";

export const heroDemoData: HeroSectionProps = {
  index: "01",
  eyebrow: "Verified handover",
  title: (
    <>
      Accounts, UC and care
      <br />
      handled end to end
    </>
  ),
  subtitle:
    "Every listing is inspected before it goes on the shelf, every handover is logged, and every order keeps a human on the other side of the chat.",
  actions: [
    { text: "Browse accounts", onClick: () => {}, variant: "primary" },
    { text: "See UC packs", onClick: () => {}, variant: "outline" },
  ],
  stats: [
    { value: "48h", label: "Replacement window", icon: <Sparkles className="h-4 w-4" /> },
    { value: "100%", label: "Verified listings", icon: <Layers className="h-4 w-4" /> },
    { value: "24/7", label: "Support window", icon: <Package className="h-4 w-4" /> },
  ],
  images: [
    "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=70",
    "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=70",
    "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=70",
  ],
  imageAlts: ["Gaming setup with keyboard and monitor", "Controller resting on a desk", "Retro console hardware"],
};

export default function HeroSectionDemo() {
  return (
    <div className="w-full">
      <HeroSection {...heroDemoData} />
    </div>
  );
}
