# Asset Library — Sources & Licensing (Phase 3 deliverable)

> **Rule enforced:** zero AI-generated images. Every visual asset below is
> either (a) downloaded original open-source code/art, (b) hand-coded vector
> SVG, or (c) procedural 3D geometry written in code. Product images remain
> **DB-driven** (admin-uploaded) and were never replaced.

---

## 1. Watermelon UI — https://ui.watermelon.sh (MIT License)

- **Source:** `https://github.com/WatermelonCorp/watermelon-platform` (cloned
  locally during research; MIT, © 2026 Watermelon Platform Contributors).
- **What was taken:** design *patterns* + adapted source for `button`,
  `badge`, `card`, `skeleton`, `empty` primitives (variant systems, `data-slot`
  API, `cn()` util). Adapted into `src/components/ui/` with attribution
  headers; re-themed to Neon Battleground tokens. No code copied verbatim
  without license compliance — MIT permits use with attribution.
- **Why not installed as a package:** Watermelon ships via shadcn registry
  (copy-paste). We follow the same copy-paste model — components live in our
  repo and are fully editable, exactly as Watermelon intends.
- **Blocks studied:** `hero-*`, `bento-*`, `cta`, `faq`, `stats`, `footer`
  (layout patterns for homepage sections).

## 2. Motion Dev — https://motion.dev

- **Library:** `motion` npm package (installed) + existing `framer-motion` v12
  (same codebase, re-exported). All animation patterns implemented from
  motion.dev docs: `useScroll`/`useTransform` parallax, `whileInView` reveals,
  `layoutId` shared transitions, `AnimatePresence`, springs, magnetic hover,
  staggered children. See `src/components/ui/reveal.tsx`, `magnetic.tsx`.

## 3. Haikei — https://haikei.app

- **What Haikei is:** a web app that *generates* SVG backgrounds (waves, peaks,
  blobs, grids, gradients) for export as SVG/PNG. There is no static asset
  library to download — assets are generated per-session in the app UI.
- **What we did:** created **original hand-coded SVG layers** in Haikei's
  generator styles (layered waves, peaks, blob scatter) in brand colors:
  `public/assets/svg/waves.svg`, `peaks.svg`, `blobs.svg`. These are vector
  shapes written as code — not AI images, not copied assets. Used as hero /
  section / footer decorative backgrounds.

## 4. UC 3D Model — authentic GLB search result

- **Found:** "UC Pubg Mobile Currency 3D Model" by **BilloXD** on Sketchfab —
  **CC-BY license** (commercial use with credit), formats **GLB/GLTF**.
  Also listed on Fab.com.
- **Why not downloaded:** Sketchfab/Fab downloads require account login
  (OAuth), and the sandbox outbound network only allows `github.com`,
  `registry.npmjs.org`, `pypi.org` — Sketchfab is unreachable from here.
- **Legitimate alternative (per spec §2):** `src/components/uc-3d.tsx` builds
  the UC coin **procedurally with React Three Fiber** — original code
  geometry + canvas-drawn "UC" face texture. This is **not** an AI-generated
  model or image; it is hand-written 3D code with zero asset weight.
- **Upgrade path:** `uc-3d.tsx` checks for `public/models/uc.glb` first and
  loads it via `useGLTF` when present. Drop the CC-BY GLB there (with credit
  to BilloXD) and the hero upgrades to the authentic model with no code change.

## 5. Icons

- **Authentic icon library:** `react-icons` (already a dependency) —
  `Fi*` (Feather), `Fa*` (Font Awesome), `Ri*`, `Ai*` sets. No custom AI icons.

## 6. Fonts

- **Orbitron** (display, gaming) + **Space Grotesk** (body) via
  `next/font/google` — Google Fonts, OFL licensed. Loaded in `layout.tsx`.

## 7. Backgrounds

- No photographic/AI backgrounds. Depth comes from: CSS gradients, Haikei-style
  SVG layers, animated mesh/scan (CSS), grid lines, glow orbs, and the live
  3D scene. Product/category imagery stays DB-driven.

## 8. Deleted per rules

- Two AI-generated JPGs created in an earlier draft (`public/images/*`) were
  **deleted** before this redesign. `public/images/` no longer exists.
