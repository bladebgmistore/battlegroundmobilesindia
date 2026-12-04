# Neon Battleground — Design System (Phase 4 deliverable)

> One consistent system for every page. Implemented in `src/app/globals.css`
> (tokens + shared classes) and `src/components/ui/*` (primitives).

## Brand concept

**"Neon Battleground"** — a premium dark gaming marketplace. Deep void
background, neon lime energy, electric cyan depth, UC gold for money moments.
Watermelon UI glass/bento/dock patterns + Motion Dev physics.

## Color tokens

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#05070d` | Page void |
| `--bg-2` | `#070b14` | Gradient start |
| `--panel` | `#0b101d` | Cards, drawers |
| `--panel-2` | `#0f1626` | Raised surfaces |
| `--text` | `#f1f5f9` | Headings |
| `--text-soft` | `#cbd5e1` | Body |
| `--text-muted` | `#94a3b8` | Captions |
| `--accent` | `#a3e635` (lime-400) | Primary CTA, focus, glow |
| `--accent-strong` | `#84cc16` | CTA gradient end |
| `--cyan` | `#22d3ee` | Secondary glow, links |
| `--brand` | `#fbbf24` (amber-400) | UC gold, prices, gold CTA |
| `--success` | `#34d399` | Verified, proofs |
| `--danger` | `#f87171` | Errors |
| `--border` | `rgba(148,163,184,.14)` | Hairlines |
| `--border-strong` | `rgba(148,163,184,.28)` | Inputs, hover |

## Typography

- **Display:** Orbitron (700/800/900) — hero headlines, stats, logo.
- **Body/UI:** Space Grotesk (400–700) — everything else.
- Scale: hero `clamp(2.6rem, 7vw, 5.5rem)` / section `clamp(2rem, 4vw, 3.25rem)`
  / card title 15–18px / caption 10–11px tracked uppercase.

## Spacing / radius / shadow

- Container: `max-w-7xl`, `px-5 lg:px-8`. Section rhythm: `py-16–24`.
- Radius: cards 20px, buttons 14px, inputs 12px, chips 8px.
- Shadows: layered black + lime/cyan glow on hover; glass = blur 18px + saturate.

## Components (`src/components/ui/`)

| Primitive | Watermelon pattern | Motion |
|---|---|---|
| `Button` / `ButtonLink` | variant system (primary/gold/outline/ghost/whatsapp/proof) | spring tap/hover |
| `Badge` | tone chips (lime/gold/cyan/success/danger) | pulse dot |
| `SpotlightCard` | cursor glow card | `useMotionValue` + spring + template |
| `Marquee` | infinite ticker | CSS `animate-marquee`, pause on hover |
| `Magnetic` | cursor-follow wrapper | spring `x/y` |
| `Reveal` / `Stagger` | scroll reveal | `whileInView`, blur+rise |
| `Skeleton` / `Empty` | loading / empty states | pulse |

Shared CSS classes (kept for all legacy pages): `.btn-primary`, `.btn-gold`,
`.btn-whatsapp`, `.btn-outline`, `.btn-proof`, `.premium-card`, `.gaming-card`,
`.glass`, `.form-input`, `.admin-input`, `.chip-*`, `.spinner`, `.modal-*`.

## Motion standards (motion.dev)

- **Easing:** `[0.21, 0.47, 0.32, 0.98]` reveals; springs `stiffness 180–400,
  damping 14–22` for interactive elements.
- **Scroll:** `useScroll` + `useTransform` parallax on hero/backdrop;
  `whileInView` once-only reveals; staggered grids (`staggerChildren .08`).
- **Micro:** button shine sweep, card lift + neon ring, magnetic CTAs,
  marquee pause, FAQ height animation, drawer/modal spring entrances.
- **Accessibility:** `prefers-reduced-motion` disables all non-essential motion
  (CSS + R3F `frameloop` guard). Animations never block content or input.

## Responsive

- Mobile-first. Hero stacks (3D below copy), bento collapses to 1 col,
  dock nav → hamburger sheet, tables scroll-x, touch targets ≥ 40px.
- Breakpoints: `sm 640`, `md 768`, `lg 1024`, `xl 1280` (Tailwind defaults).

## Page checklist (Phase 6)

Every page gets: `GridBackdrop` + `SiteHeader` + `SiteFooter` + `PageTitle`
(eyebrow/title/copy) + dark tokens. Admin keeps all panels/logic, re-themed.
