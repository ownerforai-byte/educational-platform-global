/**
 * Fluid Typography System
 *
 * Provides responsive typography helpers using CSS clamp() for smooth
 * font size interpolation between breakpoints.
 *
 * Breakpoints:
 * - xs (0px): mobile small
 * - sm (390px): mobile
 * - md (650px): tablet
 * - lg (1024px): desktop
 * - xl (1280px): large desktop
 *
 * Uses clamp(minSize, preferredSize, maxSize) for fluid scaling
 */

/**
 * Responsive breakpoints in pixels
 */
export const BREAKPOINTS = {
  xs: 0,
  sm: 390,
  md: 650,
  lg: 1024,
  xl: 1280,
} as const;

/**
 * Fluid typography scale definitions
 * Uses CSS clamp for smooth interpolation between breakpoints
 */
export const FLUID_TYPOGRAPHY = {
  // H1: Largest heading, scales from 24px to 48px
  h1: {
    fontSize: "clamp(24px, 5vw, 48px)",
    lineHeight: "clamp(32px, 5.5vw, 56px)",
    letterSpacing: "-0.02em",
  },

  // H2: Large heading, scales from 20px to 36px
  h2: {
    fontSize: "clamp(20px, 4vw, 36px)",
    lineHeight: "clamp(28px, 4.5vw, 44px)",
    letterSpacing: "-0.01em",
  },

  // H3: Medium heading, scales from 18px to 28px
  h3: {
    fontSize: "clamp(18px, 3vw, 28px)",
    lineHeight: "clamp(24px, 3.5vw, 36px)",
    letterSpacing: "-0.005em",
  },

  // H4: Small heading, scales from 16px to 24px
  h4: {
    fontSize: "clamp(16px, 2.5vw, 24px)",
    lineHeight: "clamp(22px, 3vw, 32px)",
    letterSpacing: "0em",
  },

  // Body: Standard text, scales from 14px to 18px
  body: {
    fontSize: "clamp(14px, 2vw, 18px)",
    lineHeight: "clamp(20px, 2.5vw, 28px)",
    letterSpacing: "0em",
  },

  // Small: Compact text for secondary content, scales from 12px to 16px
  small: {
    fontSize: "clamp(12px, 1.5vw, 16px)",
    lineHeight: "clamp(16px, 2vw, 24px)",
    letterSpacing: "0.01em",
  },

  // Caption: Minimal text for labels and annotations, scales from 11px to 14px
  caption: {
    fontSize: "clamp(11px, 1.2vw, 14px)",
    lineHeight: "clamp(14px, 1.8vw, 20px)",
    letterSpacing: "0.02em",
  },

  // Code: Monospace text, scales from 13px to 15px
  code: {
    fontSize: "clamp(13px, 1.8vw, 15px)",
    lineHeight: "clamp(18px, 2.2vw, 24px)",
    letterSpacing: "0em",
  },
} as const;

/**
 * Get fluid typography styles as CSS property object
 * @param level - Typography level (h1, h2, h3, h4, body, small, caption, code)
 * @returns Object with CSS properties for font size, line height, letter spacing
 */
export function getFluidTypography(
  level: keyof typeof FLUID_TYPOGRAPHY
): Record<string, string> {
  return FLUID_TYPOGRAPHY[level];
}

/**
 * Get fluid font size with clamp
 * @param level - Typography level
 * @returns CSS clamp() value for font-size
 */
export function getFluidFontSize(level: keyof typeof FLUID_TYPOGRAPHY): string {
  return FLUID_TYPOGRAPHY[level].fontSize;
}

/**
 * Get fluid line height with clamp
 * @param level - Typography level
 * @returns CSS clamp() value for line-height
 */
export function getFluidLineHeight(
  level: keyof typeof FLUID_TYPOGRAPHY
): string {
  return FLUID_TYPOGRAPHY[level].lineHeight;
}

/**
 * Tailwind CSS classes for fluid typography
 * Generated as dynamic utilities
 */
export const FLUID_TYPOGRAPHY_CLASSES = {
  "text-fluid-h1": "text-fluid-h1",
  "text-fluid-h2": "text-fluid-h2",
  "text-fluid-h3": "text-fluid-h3",
  "text-fluid-h4": "text-fluid-h4",
  "text-fluid-body": "text-fluid-body",
  "text-fluid-small": "text-fluid-small",
  "text-fluid-caption": "text-fluid-caption",
  "text-fluid-code": "text-fluid-code",
} as const;

/**
 * Media query helpers for responsive breakpoints
 */
export const MEDIA_QUERIES = {
  xs: "@media (min-width: 0px)",
  sm: "@media (min-width: 390px)",
  md: "@media (min-width: 650px)",
  lg: "@media (min-width: 1024px)",
  xl: "@media (min-width: 1280px)",
  "max-xs": "@media (max-width: 389px)",
  "max-sm": "@media (max-width: 649px)",
  "max-md": "@media (max-width: 1023px)",
  "max-lg": "@media (max-width: 1279px)",
} as const;

/**
 * Responsive spacing scale with fluid interpolation
 * Scales smoothly across breakpoints
 */
export const FLUID_SPACING = {
  xs: "clamp(0.25rem, 1vw, 0.5rem)",     // 4-8px
  sm: "clamp(0.5rem, 1.5vw, 1rem)",      // 8-16px
  md: "clamp(1rem, 2vw, 1.5rem)",        // 16-24px
  lg: "clamp(1.5rem, 2.5vw, 2.5rem)",    // 24-40px
  xl: "clamp(2rem, 3vw, 3rem)",          // 32-48px
  "2xl": "clamp(2.5rem, 4vw, 4rem)",     // 40-64px
  "3xl": "clamp(3rem, 5vw, 5rem)",       // 48-80px
} as const;

/**
 * Documentation and usage guide
 *
 * ## Basic Usage
 *
 * ### In Components (React/TypeScript):
 * ```tsx
 * import { FLUID_TYPOGRAPHY_CLASSES } from '@/lib/responsive/typography';
 *
 * export function Title() {
 *   return <h1 className="text-fluid-h1">My Title</h1>;
 * }
 * ```
 *
 * ### In CSS/Tailwind:
 * ```css
 * .my-heading {
 *   @apply text-fluid-h1;
 * }
 * ```
 *
 * ### Programmatic Access:
 * ```tsx
 * import { getFluidTypography } from '@/lib/responsive/typography';
 *
 * const styles = getFluidTypography('h1');
 * // Returns: { fontSize: "clamp(24px, 5vw, 48px)", ... }
 * ```
 *
 * ## How Clamp Works
 *
 * `clamp(min, preferred, max)` returns the middle value of:
 * - If viewport is small: min value (24px)
 * - If viewport is medium: scales with 5vw (responsive)
 * - If viewport is large: max value (48px)
 *
 * This creates smooth, responsive typography without media queries.
 *
 * ## Breakpoints Strategy
 *
 * The breakpoints are designed around real device dimensions:
 *
 * | Breakpoint | Width | Device Type |
 * |-----------|-------|-------------|
 * | xs        | 0px   | Mobile (small) |
 * | sm        | 390px | Mobile (standard) |
 * | md        | 650px | Tablet (portrait) |
 * | lg        | 1024px | Desktop (small) |
 * | xl        | 1280px | Desktop (large) |
 *
 * Use these in Tailwind utilities:
 * ```tsx
 * <div className="text-sm:text-lg md:text-xl">
 *   Responsive spacing
 * </div>
 * ```
 *
 * ## Performance Considerations
 *
 * - Clamp is native CSS, no JavaScript overhead
 * - Font sizes scale smoothly without layout jumps
 * - No FOUT (Flash of Unstyled Text) issues
 * - Optimal for all device types
 *
 * ## Accessibility Notes
 *
 * - Maintains minimum readability on small screens (12px)
 * - Maximum sizes prevent eye strain on large screens (48px)
 * - Line heights scale proportionally with font sizes
 * - Letter spacing adjusted for readability at different scales
 */
