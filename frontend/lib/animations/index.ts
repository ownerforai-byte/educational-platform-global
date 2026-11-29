/**
 * Animations Library - Main Exports
 * 
 * Complete animation system including:
 * - Scroll-triggered animations using Intersection Observer API
 * - Page route transition animations
 * 
 * All animations respect prefers-reduced-motion for accessibility.
 * 
 * @example
 * // Scroll animations
 * import {
 *   useInView,
 *   useFadeIn,
 *   useParallax,
 *   useStaggerChildren,
 *   useScrollTrigger,
 *   useScrollProgress,
 * } from "@/lib/animations";
 * 
 * // Page transitions
 * import {
 *   AnimatedPageWrapper,
 *   fadeAndScaleConfig,
 *   usePageTransition,
 * } from "@/lib/animations/page-transitions";
 */

export {
  // Scroll animation hooks
  useInView,
  useFadeIn,
  useParallax,
  useStaggerChildren,
  useScrollTrigger,
  useScrollProgress,
  // Scroll animation utilities
  getFadeInClass,
  getStaggerDelayStyle,
  createScrollObserver,
} from "./scroll-animations";

export {
  // Page transition components
  AnimatedPageWrapper,
  // Page transition hooks
  usePageTransition,
  useAnimatedPageWithCallbacks,
  // Page transition configs
  fadeAndScaleConfig,
  fadeConfig,
  slideConfig,
  scalePopConfig,
  blurRevealConfig,
  transitionConfigs,
  // Page transition utilities
  getAnimationStyles,
  animationSpeeds,
  easingFunctions,
  // Types
  type PageTransitionConfig,
} from "./page-transitions";
