"use client";

/**
 * UC 3D — authentic Sketchfab model, embedded.
 * ---------------------------------------------------------------
 * "UC Pubg Mobile Currency 3D Model" by BilloXD on Sketchfab.
 * Licensed CC Attribution. Model page:
 * https://sketchfab.com/3d-models/uc-pubg-mobile-currency-3d-model-1f3b20840ecd47e4b922bce557348a9f
 *
 * Why an iframe instead of a local GLB:
 *  - The GLB is not redistributable without shipping the licence file and is
 *    not reachable from this build environment; the official embed is the
 *    sketchfab-sanctioned way to show the original model.
 *  - It removes ~600 KB of three.js + GLTFLoader from the client bundle.
 *  - A failed load can never throw into the React tree — the iframe simply
 *    does not appear and the static fallback panel stays on screen.
 *
 * The old procedural react-three-fiber coin and the `useGLTF` probe were
 * removed because a missing `/models/uc.glb` returned Next's HTML 404 page,
 * which GLTFLoader tried to parse as JSON and threw
 * "Unexpected token '<'" — crashing the route into the global error page.
 */
import { useEffect, useRef, useState } from "react";

const MODEL_ID = "1f3b20840ecd47e4b922bce557348a9f";
const MODEL_URL = `https://sketchfab.com/3d-models/uc-pubg-mobile-currency-3d-model-${MODEL_ID}`;
const AUTHOR_URL = "https://sketchfab.com/BilloXD";

const embedParams = new URLSearchParams({
  autospin: "0.4",
  autostart: "1",
  preload: "1",
  transparent: "1",
  ui_theme: "dark",
  ui_infos: "0",
  ui_watermark: "1",
  ui_stop: "0",
  ui_annotations: "0",
  dnt: "1",
});
const EMBED_SRC = `https://sketchfab.com/models/${MODEL_ID}/embed?${embedParams.toString()}`;

type Status = "idle" | "loading" | "ready" | "blocked";

export default function Uc3DScene({ className = "" }: { className?: string }) {
  const holder = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [shouldMount, setShouldMount] = useState(false);

  /* Mount the (heavy) WebGL iframe only when the hero is near the viewport. */
  useEffect(() => {
    const node = holder.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShouldMount(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMount(true);
          io.disconnect();
        }
      },
      { rootMargin: "320px 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  /* If the embed has not signalled load in 18s, show the static fallback
     panel instead of leaving an empty black box (blocked networks, ad
     blockers, sketchfab outage). */
  useEffect(() => {
    if (!shouldMount || status === "ready") return;
    const timer = window.setTimeout(() => setStatus((s) => (s === "ready" ? s : "blocked")), 18000);
    return () => window.clearTimeout(timer);
  }, [shouldMount, status]);

  const showSkeleton = status !== "ready";

  return (
    <div ref={holder} className={`relative ${className}`} aria-label="Interactive 3D model of BGMI UC currency">
      {/* Static fallback / loading plate — always behind the iframe */}
      <div
        className={`absolute inset-0 grid place-items-center transition-opacity duration-700 ${
          showSkeleton ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!showSkeleton}
      >
        <div className="text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center border border-[#f5b942]/30 bg-[#f5b942]/[.07]">
            <span className="font-display text-[17px] leading-none tracking-[.02em] text-[#f5b942]">UC</span>
          </div>
          <p className="mt-3 font-mono text-[8.5px] font-bold uppercase tracking-[.2em] text-[#5f625d]">
            {status === "blocked" ? "3D unavailable" : "Loading 3D model"}
          </p>
          {status === "blocked" && (
            <a
              href={MODEL_URL}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="mt-2 inline-block border-b border-[#5eead4]/40 pb-0.5 font-mono text-[8.5px] uppercase tracking-[.14em] text-[#5eead4]"
            >
              Open on Sketchfab
            </a>
          )}
        </div>
      </div>

      {/* The embed itself */}
      {shouldMount && (
        <iframe
          title="UC Pubg Mobile Currency 3D Model — BilloXD on Sketchfab"
          src={EMBED_SRC}
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("blocked")}
          allow="autoplay; fullscreen; xr-spatial-tracking"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className={`absolute inset-0 h-full w-full border-0 transition-opacity duration-700 ${
            status === "ready" ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
