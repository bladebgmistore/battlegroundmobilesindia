/**
 * Brand assets.
 *
 * The BGMI mark ships in three tones. The source artwork was drawn
 * white-on-black, so the original PNG renders as a black card on paper; each
 * file below is rebuilt from it with the drawn black counters knocked out to
 * transparency, which is what lets the frame sit on a page instead of covering
 * it.
 *
 *   BRAND_LOGO_INK    near-black  — default, on the light ground
 *   BRAND_LOGO_LIGHT  near-white  — on the dark ground
 *   BRAND_LOGO        vermilion   — a colour treatment, kept for feature spots
 */
export const BRAND_LOGO = "/brand/bgmi-logo.png";
export const BRAND_LOGO_INK = "/brand/bgmi-logo-ink.png";
export const BRAND_LOGO_LIGHT = "/brand/bgmi-logo-light.png";

/** Browsers that ignore the metadata icons can still be pointed here. */
export const BRAND_FAVICON = "/brand/favicon-32.png";
export const BRAND_APPLE_ICON = "/brand/apple-touch-icon.png";

/**
 * UC artwork. Gold coin pile, transparent background. Used as the thumbnail on
 * every UC package and as the showcase plate on the packages page — a bundle
 * that shows the thing you are buying reads faster than a number alone.
 */
export const UC_ART = "/brand/uc-coins.png";
export const UC_ART_SM = "/brand/uc-coins-sm.png";
