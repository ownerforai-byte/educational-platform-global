/**
 * Type definitions for the responsive design system
 */

/**
 * Typography levels available in the fluid typography scale
 */
export type TypographyLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'body' | 'small' | 'caption' | 'code';

/**
 * Breakpoint names and their pixel values
 */
export type BreakpointName = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * CSS properties for a typography level
 */
export interface TypographyStyles {
  fontSize: string;
  lineHeight: string;
  letterSpacing: string;
}

/**
 * Breakpoint configuration
 */
export interface BreakpointConfig {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
}

/**
 * Spacing scale configuration
 */
export interface SpacingScale {
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
  '3xl': string;
}

/**
 * Media query string with breakpoint
 */
export type MediaQuery = string;

/**
 * Tailwind utilities map
 */
export interface UtilitiesMap {
  [key: string]: string;
}
