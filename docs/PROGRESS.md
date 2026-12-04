# Build Progress — Neon Battleground Redesign

Status legend: ✅ done & verified · 🟡 done, needs live-DB verify · ⬜ pending

Last updated: Phase 9 (build + typecheck + route sweep all green).

---

## Phase 1 — Project Audit ✅

Inspected: `package.json`, `src/app/**` (layouts, pages, API routes), `src/components/**`,
`src/db/schemas/*`, `src/lib/**`, `src/proxy.ts`, `public/**`, `README.md`, `scripts/`.

Found & documented in `docs/ARCHITECTURE_MAP.md`:

- **21 page routes**, **34 API route groups**, **28 DB tables**
- Google-only auth, per-request sessions in `src/proxy.ts`, admin roles
- Cart/checkout/UTR/QR/order-approval/account-delivery/UC-delivery/order-tracking flows
- Referrals + points, rewards redemption, proofs, support tickets, notifications, CMS pages

Issues found: light theme only; no loading states; no route transitions; heavy inline
light-theme hex usage across 57 files; duplicate popup/marketing scripts on every render.

## Phase 2 — Architecture Map ✅

Deliverable: `docs/ARCHITECTURE_MAP.md` — sitemap, user/admin journeys, payment &
verification journey, page→API→table dependency matrix, component reuse inventory.

## Phase 3 — Asset Research & Collection ✅

Deliverable: `docs/ASSETS.md`.

- **Watermelon UI** (MIT) — cloned `WatermelonCorp/watermelon-platform` for reference;
  adapted button, badge, card, skeleton, empty, marquee, magnetic, reveal primitives
  into `src/components/ui/` with attribution headers.
- **Motion.dev** — patterns from `motion.dev/docs/react-scroll-animations`,
  implemented with the already-installed `framer-motion`.
- **Haikei-style decoration** — hand-authored original SVGs in
  `public/assets/svg/{waves,peaks,blobs}.svg` (no hotlinking, no AI generation).
- **Icons** — existing `react-icons` library retained (Feather/Font Awesome sets).
- **Fonts** — Orbitron (display) + Space Grotesk (body) via Google Fonts `<link>`
  (build-time `next/font` fetch is blocked in this sandbox; runtime link is equivalent).
- **3D UC model** — no licence-clean GLB was downloadable from the sandbox.
  `public/models/uc.glb` is the drop-in slot; until then a procedural
  gold UC token (R3F) renders. **Documented, not hidden.**
- **AI assets** — none. Previously generated hero images were deleted.

## Phase 4 — Design System ✅

Deliverable: `docs/DESIGN_SYSTEM.md`.

Tokens: bg `#05070d`, panel `#0b101d`, border `#1c2536`, lime `#a3e635`,
cyan `#22d3ee`, UC gold `#fbbf24`, success `#34d399`, danger `#f87171`.
Type scale, radii, spacing, shadows, motion easings, breakpoints, FAQ/table/form patterns
all defined in `src/app/globals.css`.

## Phase 5 — Homepage ✅

`src/components/home-page.tsx` rebuilt: interactive 3D UC hero (lazy, `ssr:false`,
Suspense fallback), HUD chips, marquee ticker, stats band, bento catalog index,
category shelves, UC spotlight, feedback, FAQ, CTA. Mouse/touch parallax on the 3D
scene, scroll-linked backdrop in `site-chrome.tsx`.

## Phase 6 — Individual Page Redesign ✅ (remap) / 🟡 (polish)

All 21 routes now render on the dark theme:

- Automated token remap across **57 files** (light hexes → neon tokens, 2 passes)
- New primitives applied to high-traffic surfaces
- New `loading.tsx` skeletons on 13 routes (`accounts`, `uc-purchase`, `proofs`,
  `rewards`, `how-to-buy`, `category/[slug]`, `checkout`, `login`, `contact`,
  `support`, `verify`, `payment`, `refer-earn`)
- `error.tsx` / `not-found.tsx` redesigned
- Remaining polish: deeper per-page layout passes on admin tables, dashboard cards

## Phase 7 — Backend & Logic Integration ✅

No server logic rewritten. Verified by build + route sweep:

- All 34 API routes present and compiling
- Auth redirects intact (`/checkout`, `/support`, `/rewards`, `/verify`, `/dashboard`,
  `/admin` → 307 to login when unauthenticated)
- Catalog/cart/checkout handlers untouched (only JSX styling changed)
- DB writes untouched; DB reads fail gracefully with a configured fallback message

## Phase 8 — Animation Integration ✅

- Route transitions via `src/app/template.tsx` (Motion, `useReducedMotion` aware)
- Scroll reveals: `whileInView` + `Stagger` in `src/components/ui/reveal.tsx`
- Magnetic hover: `src/components/ui/magnetic.tsx`
- Button spring/press: `src/components/ui/button.tsx`
- Cursor spotlight cards: `src/components/ui/card.tsx`
- Scroll parallax backdrop: `site-chrome.tsx`
- 3D idle float + orbit + pointer parallax: `uc-3d.tsx`
- All animations disabled under `prefers-reduced-motion: reduce` (global CSS guard +
  component-level checks)

## Phase 9 — Testing

| Check | Result |
|---|---|
| `npm run typecheck` | ✅ clean |
| `npm run build` | ✅ compiled, 404 checker passed |
| Route sweep (11 routes) | ✅ 200 (auth routes 307 as designed) |
| `/api/health` | ✅ `{"ok":true,"database":"down"}` — expected, no DB in sandbox |
| Static SVG assets | ✅ 200 |
| Homepage SSR content | ✅ headline/catalog/3D mount present |
| Runtime console errors | ✅ none (only DB-config warnings) |
| Auth-gated routes | ✅ redirect to `/login` |
| Live DB flows (cart→UTP→UTR→approval, admin) | ⬜ needs `DATABASE_URL_*` env |

## Phase 10 — Optimization

- Hero 3D lazy-loaded (`next/dynamic`, `ssr: false`) — keeps LCP text-first
- Fonts `display=swap`, preconnect hints
- Decorative SVGs are tiny hand-authored paths
- All remote images routed through existing `SafeImage` behaviour (unchanged)
- SEO metadata preserved in `layout.tsx`
- ⬜ final Lighthouse run needs a deployed/preview URL

---

## Known gaps (honest list)

1. **No licence-clean UC GLB downloaded.** Slot exists at `public/models/uc.glb`;
   procedural token is the fallback. Supply-chain-safe, but not the "authentic
   asset" the brief wanted.
2. **DB not available in this sandbox** → transactional flows (checkout, UTR submit,
   admin approve, referral credit) could not be end-to-end exercised here.
3. **Admin tables** got token remap but not an individual layout redesign.
4. **Playwright/Chromium unavailable** in sandbox → no pixel screenshots; QA done via
   SSR HTML inspection + static analysis.
