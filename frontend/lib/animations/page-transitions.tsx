/**
 * Page Route Transition Animations
 *
 * Smooth page transitions for Next.js App Router using CSS animations.
 * All animations respect prefers-reduced-motion for accessibility.
 *
 * @example
 * import { AnimatedPageWrapper, fadeAndScaleConfig } from "@/lib/animations/page-transitions";
 *
 * export default function Page() {
 *   return (
 *     <AnimatedPageWrapper config={fadeAndScaleConfig}>
 *       <YourPageContent />
 *     </AnimatedPageWrapper>
 *   );
 * }
 */

"use client";

import React, { ReactNode, useEffect, useState } from "react";

/**
 * Detects if user prefers reduced motion
 * @returns boolean indicating if motion preferences should be respected
 */
function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Animation configuration type
 * Maps animation states to CSS class names
 */
export interface PageTransitionConfig {
  /** Name of the animation config */
  name: string;
  /** CSS class for entering animation */
  enter: string;
  /** CSS class for exiting animation */
  exit: string;
  /** Duration in milliseconds */
  duration: number;
  /** Exit animation duration (can differ from enter) */
  exitDuration?: number;
  /** Easing function */
  easing: string;
}

/**
 * Fade + Scale animation (300ms)
 * Pages fade in from 0.95 scale to 1.0
 * Commonly used for subtle polish
 */
export const fadeAndScaleConfig: PageTransitionConfig = {
  name: "fadeAndScale",
  enter: "animate-fade-scale-in",
  exit: "animate-fade-scale-out",
  duration: 300,
  exitDuration: 200,
  easing: "cubic-bezier(0.16, 1, 0.3, 1)",
};

/**
 * Pure fade animation (300ms)
 * Pages fade in and out smoothly
 * Minimal motion, works well for simple transitions
 */
export const fadeConfig: PageTransitionConfig = {
  name: "fade",
  enter: "animate-fade-in",
  exit: "animate-fade-out",
  duration: 300,
  exitDuration: 200,
  easing: "ease-out",
};

/**
 * Slide + Fade animation (300ms)
 * Pages slide in from right with fade
 * Creates sense of linear navigation progression
 */
export const slideConfig: PageTransitionConfig = {
  name: "slide",
  enter: "animate-slide-in",
  exit: "animate-slide-out",
  duration: 300,
  exitDuration: 200,
  easing: "cubic-bezier(0.16, 1, 0.3, 1)",
};

/**
 * Quick scale pop animation (300ms)
 * Pages scale up while fading in
 * More energetic than fade-and-scale, good for important pages
 */
export const scalePopConfig: PageTransitionConfig = {
  name: "scalePop",
  enter: "animate-scale-pop-in",
  exit: "animate-fade-out",
  duration: 300,
  exitDuration: 200,
  easing: "cubic-bezier(0.16, 1, 0.3, 1)",
};

/**
 * Blur reveal animation (300ms)
 * Pages come in blurred then sharpen
 * Creates depth perception
 */
export const blurRevealConfig: PageTransitionConfig = {
  name: "blurReveal",
  enter: "animate-blur-reveal-in",
  exit: "animate-fade-out",
  duration: 300,
  exitDuration: 200,
  easing: "ease-out",
};

/**
 * Configuration map for easy lookup by name
 */
export const transitionConfigs = {
  fadeAndScale: fadeAndScaleConfig,
  fade: fadeConfig,
  slide: slideConfig,
  scalePop: scalePopConfig,
  blurReveal: blurRevealConfig,
};

/**
 * Props for AnimatedPageWrapper component
 */
interface AnimatedPageWrapperProps {
  children: ReactNode;
  config?: PageTransitionConfig;
  className?: string;
  disableAnimationCheck?: boolean;
}

/**
 * AnimatedPageWrapper component
 *
 * Wraps page content with entrance animations.
 * Automatically disables animations if user has prefers-reduced-motion set.
 *
 * @example
 * export default function Page() {
 *   return (
 *     <AnimatedPageWrapper config={fadeAndScaleConfig}>
 *       <h1>Page Title</h1>
 *       <p>Your content here</p>
 *     </AnimatedPageWrapper>
 *   );
 * }
 */
export function AnimatedPageWrapper({
  children,
  config = fadeAndScaleConfig,
  className = "",
  disableAnimationCheck = false,
}: AnimatedPageWrapperProps) {
  const [isAnimating, setIsAnimating] = useState(true);
  const shouldReduceMotion = prefersReducedMotion();
  const animationDisabled = !disableAnimationCheck && shouldReduceMotion;

  // Skip animation on mount if reduced motion is preferred
  useEffect(() => {
    if (animationDisabled) {
      setIsAnimating(false);
    }
  }, [animationDisabled]);

  const animationClassName = [
    !animationDisabled && isAnimating ? config.enter : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={animationClassName}
      style={
        !animationDisabled && isAnimating
          ? {
              "--animation-duration": `${config.duration}ms`,
              "--animation-easing": config.easing,
            } as React.CSSProperties
          : undefined
      }
    >
      {children}
    </div>
  );
}

/**
 * Hook to detect route changes and apply exit animations
 * Useful for custom page wrapper implementations
 *
 * @param config - Animation configuration to use
 * @returns Object with isExiting state and animation classes
 *
 * @example
 * const { isExiting, animationClass } = usePageTransition(fadeAndScaleConfig);
 * return (
 *   <div className={isExiting ? fadeAndScaleConfig.exit : ""}>
 *     Your content
 *   </div>
 * );
 */
export function usePageTransition(config: PageTransitionConfig = fadeAndScaleConfig) {
  const [isExiting, setIsExiting] = useState(false);
  const shouldReduceMotion = prefersReducedMotion();

  return {
    isExiting,
    setIsExiting,
    animationClass: !shouldReduceMotion ? config.enter : "",
    exitAnimationClass: !shouldReduceMotion ? config.exit : "",
    shouldReduceMotion,
  };
}

/**
 * Utility to get CSS custom properties for animations
 * Useful when defining custom animation timings
 *
 * @param duration - Animation duration in milliseconds
 * @param easing - Easing function (CSS string)
 * @returns Object with CSS custom properties
 *
 * @example
 * const style = getAnimationStyles(300, "cubic-bezier(0.16, 1, 0.3, 1)");
 * return <div style={style}>Animated content</div>;
 */
export function getAnimationStyles(
  duration: number = 300,
  easing: string = "ease-out"
): React.CSSProperties {
  return {
    "--animation-duration": `${duration}ms`,
    "--animation-easing": easing,
  } as React.CSSProperties;
}

/**
 * Pre-defined animation speeds for consistency
 * Use these when creating custom configurations
 */
export const animationSpeeds = {
  instant: 0,
  fast: 150,
  normal: 300,
  slow: 500,
  slower: 800,
};

/**
 * Pre-defined easing functions following material design conventions
 * Use these when creating custom configurations
 */
export const easingFunctions = {
  linear: "linear",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  material: "cubic-bezier(0.4, 0, 0.2, 1)",
  sharp: "cubic-bezier(0.4, 0, 1, 1)",
  enteringScreen: "cubic-bezier(0, 0, 0.2, 1)",
  leavingScreen: "cubic-bezier(0.4, 0, 1, 1)",
  accelerate: "cubic-bezier(0.16, 1, 0.3, 1)", // Used in NEB platform
};

/**
 * Custom hook to create animated page transitions with lifecycle callbacks
 *
 * @param config - Animation configuration
 * @param onEnterStart - Callback when animation starts
 * @param onEnterComplete - Callback when animation completes
 * @returns Ref and animation state
 *
 * @example
 * const { ref, isAnimating } = useAnimatedPageWithCallbacks(
 *   fadeAndScaleConfig,
 *   () => console.log("Entering"),
 *   () => console.log("Entered")
 * );
 * return <div ref={ref}>Content</div>;
 */
export function useAnimatedPageWithCallbacks(
  config: PageTransitionConfig = fadeAndScaleConfig,
  onEnterStart?: () => void,
  onEnterComplete?: () => void
) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [isAnimating, setIsAnimating] = useState(true);
  const shouldReduceMotion = prefersReducedMotion();

  useEffect(() => {
    if (!shouldReduceMotion && ref.current) {
      onEnterStart?.();

      // Calculate delay based on exit animation + small gap
      const exitDuration = config.exitDuration || config.duration;
      const delayMs = exitDuration + 50;

      const timer = setTimeout(() => {
        onEnterComplete?.();
        setIsAnimating(false);
      }, delayMs + config.duration);

      return () => clearTimeout(timer);
    }
  }, [config, shouldReduceMotion, onEnterStart, onEnterComplete]);

  return {
    ref,
    isAnimating: !shouldReduceMotion && isAnimating,
    animationClass: !shouldReduceMotion && isAnimating ? config.enter : "",
  };
}


