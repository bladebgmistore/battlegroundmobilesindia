"use client";

import { BRAND_LOGO_INK, BRAND_LOGO_LIGHT } from "@/lib/brand";

/**
 * BrandMark — the BGMI mark, in the tone that survives its ground.
 *
 * Both files are the same artwork with the drawn black knocked out to
 * transparency, so the frame reads as a mark rather than a card. The near-black
 * version carries the light ground; the near-white one carries the dark.
 *
 * The tone is picked from the `data-theme` attribute through CSS rather than
 * React state, because the boot script sets that attribute before first paint
 * and the logo should not wait for hydration to become legible.
 */
export function BrandMark({
  alt = "BGMI",
  className = "",
}: {
  alt?: string;
  className?: string;
}) {
  return (
    <span className={`relative block ${className}`}>
      <img
        src={BRAND_LOGO_INK}
        alt={alt}
        className="h-full w-full object-contain [[data-theme=dark]_&]:hidden"
      />
      <img
        src={BRAND_LOGO_LIGHT}
        alt={alt}
        aria-hidden
        className="hidden h-full w-full object-contain [[data-theme=dark]_&]:block"
      />
    </span>
  );
}
