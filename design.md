# BGMI Store — locked design system

This file is the system. Every new page, block and component follows it; anything that
disagrees with it is a bug in that file, not a reason to change the system.

Built under three external references, kept as attribution rather than as code:

- **Watermelon UI** (MIT) — landing block architecture: `Container`, `Heading`,
  `StatsSection`, `InteractiveBento`, `Features`, `SiteFooter`.
- **Meta Astryx** (MIT, astryx.atmeta.com) — composition and convention discipline:
  open internals, tokens over wrappers, documented naming.
- **Hallmark** (MIT) + **Unslop** (CC BY 4.0, Damir Sokolovsky) + **21st.dev** —
  the anti-slop floor: no gradient text, no glow, no emoji icons, no uppercase
  tracked labels, no heavy weights, no decorative loops.
- **hairline** (MIT, Lucas Markes) — the isometric line figures.

---

## 1. Direction

- **Product.** A verified marketplace for BGMI accounts and UC, sold to players in
  India who care about what is actually inside an account.
- **Character.** Exact, unhurried, slightly industrial. Not "hype gamer".
- **World.** Instruments and shift logs: control rooms, calibrated readouts, stamped
  records. The page should feel like a panel someone maintains, not a poster.
- **Moments.** The Hairline figures in the feature bento; the UC ladder on the home
  page; the counting stats. Everything else stays quiet.
- **Signature.** The hairline rule + crosshair corner bracket (`wm-corners`), used on
  every card and frame and nowhere else.

## 2. Colour

Dark only (`<html class="dark">`). One neutral ramp, one accent, three text roles.

**One accent.** Lime marks the primary action and the selected state; gold is UC
only. There is no second accent — the cyan/teal that used to run through the chrome
is retired. Semantic colours (success, danger) never decorate.

| Token | Value | Role |
| --- | --- | --- |
| ground | `#101010` | page |
| well | `#0c0c0c` | recessed band, card fill |
| panel | `#1c1c1e` / `#161719` | raised surface, control |
| chip | `#2a2a2d` | border, divider, inactive chip |
| ink | `#f2f2ef` | primary text |
| ink-2 | `#c3c4bf` | secondary text |
| muted | `#8f918a` | captions, meta |
| quiet | `#5f625d` | disabled, hairline labels |
| accent | `#a3ff12` (`oklch(76.8% 0.233 130.85)`) | signal |
| accent-hover | `#b4ff3d` | hover step |
| accent-ink | `#0b1400` | text on accent |
| gold | `#ffc93c` | UC only |
| danger | `#ff5b5b` | error only |
| success | `#3ddc97` | live state only |

**Rules.** The accent is a signal, never a fill — it marks the primary action, the
selected tier, and the one figure that matters, under 5% of any viewport. No hue
gradients, no gradient text, no coloured glow, no coloured shadow. Depth comes from
surface steps and 1px hairlines (`white/[.08]`, `#2a2a2d`), never from shadow. Gold
belongs to UC and nothing else.

## 3. Type

Two families. `Inter` for everything spoken, `JetBrains Mono` for figures, order IDs,
prices and measured meta — never for prose.

| Role | Size | Weight | Tracking |
| --- | --- | --- | --- |
| display | `clamp(2.1rem, 5vw, 3.6rem)` | 600 | `-0.04em` |
| h2 | `clamp(1.5rem, 3.2vw, 2.25rem)` | 600 | `-0.03em` |
| h3 | `1.125rem` | 600 | `-0.02em` |
| body | `0.9375rem` (15px), min 14 | 400 | 0 |
| meta | `0.6875rem` (11px) | 500 | 0 |
| mono figure | `tabular-nums` | 500–600 | 0 |

The floor is 10px; nothing renders smaller. Display sizes carry **negative**
tracking (-0.02 to -0.04em) and nothing else carries any tracking at all.

**Banned.** `font-black`, `font-extrabold`, any weight above 700. `uppercase` with
letter-spacing (`tracking-[.1em]` and friends) — the single strongest AI-template
tell. Negative tracking on text below 18px. Italic for emphasis. Sentence case
everywhere.

## 4. Space and shape

4px grid. Gaps `8 / 12 / 16 / 24 / 40 / 64`. Section padding `py-20` to `py-32`.
Page gutters come from `Container` (`max-w-[1440px]`, `px-4 md:px-8 lg:px-12 xl:px-16`).
Card padding 20–32. Nothing is nudged off the line with a stray translate.

Corners: `2px` on chips and inputs, `0` on panels and frame cards (the bracket look
depends on square corners), `999px` only on a live status dot. Never pills for
anything a person clicks.

## 5. Motion

One easing curve (`[0.16, 1, 0.3, 1]`), three durations: `120ms` press/tick,
`220ms` hover, `420ms` enter. Only `transform` and `opacity` animate — never width,
height, top, left, margin or a large blur. Transition properties are always named
(`transition-[color,background-color,border-color,opacity,transform]`), never
`transition-all`.

One entrance per page, staggered 40–60ms, once. Loops are allowed only where they
report a live state (the supply readout, the marquee) and every one of them stops
under `prefers-reduced-motion: reduce`, which is enforced globally in `globals.css`.

## 6. Blocks

| Block | File | Used on |
| --- | --- | --- |
| `Container` | `src/components/landing/container.tsx` | every landing section |
| `Heading` / `SubHeading` | `landing/heading.tsx`, `subheading.tsx` | every section head |
| `StatsSection` | `landing/stats.tsx` | home |
| `InteractiveBento` | `landing/interactive-bento.tsx` | home |
| `Features` | `landing/features.tsx` | home, UC, accounts (prop-driven) |
| `SiteFooter` | `site-chrome.tsx` | every page |
| Hairline figures | `src/components/hairline/figures.tsx` | feature bento, hero |
| Astryx tokens | `@astryxdesign/core` + bridge in `globals.css` | available for any new block |

`Features` takes `eyebrow`, `heading` and `items`, so each page supplies its own four
pillars over the same Watermelon 5-column 3/2 grid: home covers verification, UC
covers UID delivery, accounts covers handover.

## 7. Copy

Plain, specific, calm. No exclamation marks, no hype words (supercharge, seamless,
unlock, magic), no invented metrics, no emoji. A claim that cannot be checked is
either made verifiable or removed. Numbers use one format and `tabular-nums`.
Headlines say what the product does for whom; they are not slogans.

## 8. Accessibility floor

Contrast ≥ 4.5:1 for body, 3:1 for large text and focus rings. Every interactive
element has a visible `:focus-visible` ring (2px accent, 2px offset, no animation).
Content is visible with motion disabled. Images carry alt text; decorative figures
carry `aria-hidden` or a Hairline `label`.

## 9. AURORA GLASS (current theme)

The theme is a night-indigo ground lit by three soft aurora fields, with content
sitting on frosted glass sheets rather than on outlined boxes.

**Ground and light.** `--bg` `#070b14`, `--bg-deep` `#05070e`. A fixed `body::before`
paints three wide radial fields (amber, teal, indigo) at low opacity behind
everything; `overflow-x: clip` keeps them from causing a horizontal scrollbar.

**Palette.** One accent: amber `#ffb84d` (`#ffc76e` strong, `#1a1000` ink on it).
One brand companion: teal `#7ee3d8`. Success `#5fe0b0`, danger `#ff7b7b`. Ink
`#f2f5fa`, soft `#c6cfdd`, muted `#9aa6bc`, faint `#7e8aa0`. Panel tints are rgba
of the same hues. Every hex in `src/` is one of these 27 tokens — no lime, no green
ramp, no slate ramp.

**Surfaces.** `.glass` and `.premium-card` are rgba(255,255,255,.045/.075) fills with
`backdrop-filter: blur(22px)`, a hairline inner highlight along the top edge and a
soft wide shadow. `border` is *not* part of a surface: the fill and the blur make the
shape. Outlines survive only on inputs, focus rings, dividers (`border-b/t/l/r`) and
hover affordances. 118 sheet outlines were removed to reach this.

**Shape.** Nothing is square. `--r-xs 8 / sm 12 / md 18 / lg 24 / xl 34 / pill 999`.
Tailwind side uses `rounded-2xl` (18px) for sheets and `rounded-lg` for small chips;
`rounded-[2px]`, `rounded-none` and every other arbitrary px radius are gone.

**Type mix.** Fraunces (display, w500–600, tracking `-0.018em`) for headlines and the
wordmark; Sora (body, w300–500) for prose and navigation; JetBrains Mono (w400–600,
12–13px) for data, prices and numeric labels. Three families, three jobs — never the
same family twice in one lockup. No uppercase tracking, no weight above 600, no
label below 11px.

**Labels.** Numbered, dot-separated: `01 · Catalog`. The `//` eyebrow convention is
retired sitewide; section counters carry the rhythm instead.

## 10. Rebuild pass — what was systematically removed

A full sweep after the theme landed, hunting the leftovers a colour-only pass
cannot see.

| Removed / changed | Count | Why |
| --- | --- | --- |
| `text-[10px]` and `text-[10.5px]` | 130 | below the 11px floor; unreadable on a dark ground |
| `tracking-wide` / `-wider` / `-widest` | 23 | the shouty label look the doctrine retired |
| `text-white` on amber/teal fills | 35 | 1.6:1 contrast; light fills take `#1a1000` ink |
| bare `rounded` (4px) | 52 | sharper than the rest of the curve system |
| emoji as UI (💳 💬 ✨ ↗️ ★ ✓) | 8 | one icon set only; words where an icon is not needed |
| unstyled `<input>/<select>/<textarea>` | 65 | browser chrome inside a glass page |

**Form elements are now styled at the element level.** Sixty-five inputs shipped
with no `className` at all — white wells, square corners, the wrong font — so the
base rule now covers `input`, `select` and `textarea` (with checkbox/radio/
range/file/colour excluded) and gives them the glass treatment: pill radius,
`--glass-bg-soft` fill, amber `:focus-visible` ring, and a dark `select option`
ground so native dropdowns do not flash white.

**Radius scale corrected.** Tailwind's `--radius-2xl` was 34px, which turned data
cells into pills. The scale is now `xl 16 / 2xl 18 / lg 18`, so a card is 18px
and a chip is 16px — nested, not uniform.

## 11. shadcn primitives

The repo keeps its own `Button` (a motion primitive), so the pasted shadcn button
was not adopted. It **gained** the shadcn vocabulary instead — `default`,
`secondary`, `link`, `destructive`, `size: icon`, `asChild`, focus-visible rings
— while every legacy variant (`primary`, `gold`, `whatsapp`, `proof`, `outline`,
`ghost`) still works. `asChild` clones the child (usually a `next/link`), so a
link can wear a button without nesting an `<a>` in a `<button>`.

New primitives, all theme-native:

| File | Notes |
| --- | --- |
| `ui/sheet.tsx` | Radix Dialog as a glass slide-over; aurora scrim, 28px curves, focusable close |
| `ui/separator.tsx` | hairline drawn as a gradient edge, not a flat 1px line |
| `ui/input.tsx` | pill field with amber focus ring |
| `ui/label.tsx` | mono 11px, muted |

`@radix-ui/react-{dialog,slot,label,separator}` and `class-variance-authority` are
installed for these. The `@theme` bridge means `bg-background`, `text-muted-foreground`,
`border-border`, `bg-primary` and `font-display` all resolve to Aurora values, so a
component pasted from shadcn or 21st.dev needs zero colour edits.

## 12. Blocks adopted

| Block | File | Where |
| --- | --- | --- |
| Hero section 9 (split hero + collage) | `ui/hero-section-9.tsx` | `/accounts` |
| Acme hero (floating pill nav + centred hero + bezel shot) | `ui/acme-hero.tsx` | `/how-to-buy`, `/terms`, `/refund-policy` |

Both are SSR-safe: entrances run only after mount, so the server HTML is the
finished layout. The Acme block's theme toggle was dropped — this store ships one
dark theme by design — and its `motion/react` import was collapsed onto the
`framer-motion` already installed.
