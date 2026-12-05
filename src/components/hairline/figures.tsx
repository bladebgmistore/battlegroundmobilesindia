"use client";

import type { ComponentProps, CSSProperties } from "react";
import {
  Vault as HVault,
  Relay as HRelay,
  Lockers as HLockers,
  Format as HFormat,
  Stack as HStack,
  Basket as HBasket,
  Drawer as HDrawer,
  Plot as HPlot,
} from "@lucasmarkes/hairline/react";

/**
 * Hairline figures, wearing this store's theme.
 *
 * Adapted from `@lucasmarkes/hairline` (MIT, © Lucas Markes) — 33 isometric
 * line figures that answer the pointer. The package's own palette tokens are
 * mapped onto this store's neutral ramp + lime signal so the figures sit in
 * the same world as the rest of the page instead of fighting it.
 *
 * Docs: https://hairline.lucasmarkes.com
 */

/**
 * Palette bridge. The store runs dark-only (`<html class="dark">`), so every
 * figure is pinned to `dark` and the ramp is read off the design tokens rather
 * than shadcn's `--background`:
 *   plate → page ground, hi → ink, edge → muted ink,
 *   mid   → a step between them, lo → hairline
 * The one accent in a figure is the plate's own light, so nothing glows.
 */
const tokens = {
  "--hairline-plate": "#101010",
  "--hairline-hi": "#f2f2ef",
  "--hairline-edge": "#8f918a",
  "--hairline-mid": "color-mix(in oklab, #8f918a 55%, #101010)",
  "--hairline-lo": "#2a2a2d",
} as CSSProperties;

type Fig = ComponentProps<typeof HVault>;

function dress(Figure: typeof HVault) {
  return function FigureDressed({ style, ...props }: Fig) {
    return <Figure theme="dark" style={{ ...tokens, ...style }} {...props} />;
  };
}

/** An account safe: the pointer swings the door open on a spring. */
export const VaultFigure = dress(HVault);
/** A hub with four branches: the path to the leaf under the pointer lights hop by hop. */
export const RelayFigure = dress(HRelay);
/** Twelve lockers, one ajar at rest: the one under the pointer opens, the last swings shut. */
export const LockersFigure = dress(HLockers);
/** A file of crooked lines that snap square as the pointer runs the formatter down it. */
export const FormatFigure = dress(HFormat);
/** A tree of tiles: the one touched rises, then every tile that depends on it. */
export const StackFigure = dress(HStack);
/** An empty wire basket that tilts toward the pointer on a spring. */
export const BasketFigure = dress(HBasket);
/** A plug that the pointer draws toward its socket, stopping short. */
export const DrawerFigure = dress(HDrawer);
/** Seven flat tabs that lift as the pointer brushes them. */
export const PlotFigure = dress(HPlot);
