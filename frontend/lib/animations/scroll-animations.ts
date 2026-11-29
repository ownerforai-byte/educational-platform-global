"use client";

import { useEffect, useRef, useState, useCallback } from "react";

/**
 * Detects if user prefers reduced motion
 */
function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * useInView hook - Detects when element enters viewport using Intersection Observer
 *
 * @param options - Intersection Observer options (threshold, rootMargin, etc.)
 * @returns Object with ref and isInView state
 *
 * @example
 * const { ref, isInView } = useInView();
 * return <div ref={ref} className={isInView ? "opacity-100" : "opacity-0"}>;
 */
export function useInView<T extends HTMLElement = HTMLDivElement>(options: IntersectionObserverInit = {}) {
  const ref = useRef<T>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsInView(true);
        // Optionally unobserve after first intersection for performance
        // observer.unobserve(entry.target);
      }
    }, {
      threshold: 0.1,
      rootMargin: "0px",
      ...options,
    });

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [options]);

  return { ref, isInView };
}

/**
 * useFadeIn hook - Fade in animation when element scrolls into view
 *
 * @param duration - Animation duration in milliseconds (default: 600ms)
 * @param options - Intersection Observer options
 * @returns Object with ref and className to apply
 *
 * @example
 * const { ref, className } = useFadeIn();
 * return <div ref={ref} className={className}>Content fades in on scroll</div>;
 */
export function useFadeIn(
  duration = 600,
  options: IntersectionObserverInit = {}
) {
  const { ref, isInView } = useInView(options);
  const reducedMotion = prefersReducedMotion();

  const className = `transition-opacity ${
    reducedMotion ? "opacity-100" : "duration-[" + duration + "ms]"
  } ${isInView ? "opacity-100" : "opacity-0"}`;

  return { ref, className, isInView };
}

/**
 * useParallax hook - Parallax background effect (background moves at 0.5x scroll speed)
 *
 * @param speed - Scroll speed multiplier (default: 0.5 for 50% of scroll speed)
 * @returns Object with ref and style to apply
 *
 * @example
 * const { ref, style } = useParallax(0.5);
 * return (
 *   <div ref={ref} style={style}>
 *     Background parallax effect
 *   </div>
 * );
 */
export function useParallax(speed = 0.5) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      return;
    }

    const handleScroll = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        const elementTop = rect.top;
        const windowHeight = window.innerHeight;

        // Only calculate offset if element is in viewport
        if (elementTop < windowHeight && elementTop + rect.height > 0) {
          // Calculate parallax offset based on scroll position
          const scrolled = window.scrollY;
          const elementScrollOffset = scrolled - (elementTop + window.scrollY - windowHeight);
          setOffset(elementScrollOffset * speed);
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [speed]);

  const style = prefersReducedMotion()
    ? {}
    : {
        transform: `translateY(${offset}px)`,
      };

  return { ref, style, offset };
}

/**
 * useStaggerChildren hook - Stagger fade-in animations for list items
 *
 * @param isVisible - Parent visibility state
 * @param itemCount - Number of items to stagger
 * @param staggerDelay - Delay between each item in milliseconds (default: 50ms)
 * @param duration - Animation duration in milliseconds (default: 600ms)
 * @returns Function that returns className and style for each index
 *
 * @example
 * const getItemAnimation = useStaggerChildren(isParentInView, items.length);
 * return (
 *   <ul>
 *     {items.map((item, i) => (
 *       <li key={i} {...getItemAnimation(i)}>
 *         {item}
 *       </li>
 *     ))}
 *   </ul>
 * );
 */
export function useStaggerChildren(
  isVisible: boolean,
  itemCount: number,
  staggerDelay = 50,
  duration = 600
) {
  const reducedMotion = prefersReducedMotion();

  const getItemAnimation = useCallback(
    (index: number) => {
      if (reducedMotion) {
        return {
          className: "opacity-100",
          style: {},
        };
      }

      const delay = index * staggerDelay;
      return {
        className: `transition-opacity duration-[${duration}ms] ${
          isVisible ? "opacity-100" : "opacity-0"
        }`,
        style: {
          transitionDelay: isVisible ? `${delay}ms` : "0ms",
          opacity: isVisible ? 1 : 0,
        } as React.CSSProperties,
      };
    },
    [isVisible, staggerDelay, duration, reducedMotion]
  );

  return getItemAnimation;
}

/**
 * useScrollTrigger hook - Trigger callback when element enters viewport
 *
 * @param callback - Function to call when element enters viewport
 * @param options - Intersection Observer options
 *
 * @example
 * useScrollTrigger(() => {
 *   console.log("Element entered viewport");
 * }, { threshold: 0.5 });
 */
export function useScrollTrigger(
  callback: () => void,
  options: IntersectionObserverInit = {}
) {
  const ref = useRef<HTMLDivElement>(null);
  const hasTriggered = useRef(false);

  useEffect(() => {
    if (hasTriggered.current) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !hasTriggered.current) {
        hasTriggered.current = true;
        callback();
        observer.unobserve(entry.target);
      }
    }, {
      threshold: 0.1,
      ...options,
    });

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [callback, options]);

  return ref;
}

/**
 * useScrollProgress hook - Get scroll progress (0-1) relative to element
 *
 * @returns Object with ref and progress (0-1)
 *
 * @example
 * const { ref, progress } = useScrollProgress();
 * return (
 *   <div ref={ref}>
 *     Progress: {Math.round(progress * 100)}%
 *   </div>
 * );
 */
export function useScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        const elementTop = rect.top;
        const elementBottom = rect.bottom;
        const windowHeight = window.innerHeight;

        if (elementBottom > 0 && elementTop < windowHeight) {
          const totalHeight = elementBottom - elementTop;
          const visibleHeight = Math.min(elementBottom, windowHeight) - Math.max(elementTop, 0);
          const newProgress = Math.max(0, Math.min(1, visibleHeight / totalHeight));
          setProgress(newProgress);
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return { ref, progress };
}

/**
 * CSS class helper - Apply fade-in CSS class with Tailwind
 *
 * @param isInView - Whether element is in view
 * @param duration - Duration in milliseconds (must be predefined in Tailwind config)
 * @returns Tailwind class string
 *
 * @example
 * const className = `${getFadeInClass(isInView, 600)} bg-blue-500`;
 */
export function getFadeInClass(isInView: boolean, duration = 600): string {
  if (prefersReducedMotion()) {
    return "opacity-100";
  }

  // Map duration to Tailwind duration class
  const durationClass = `duration-[${duration}ms]`;
  return `transition-opacity ${durationClass} ${isInView ? "opacity-100" : "opacity-0"}`;
}

/**
 * CSS class helper - Apply stagger delay class
 *
 * @param index - Item index
 * @param staggerDelay - Delay per item in milliseconds
 * @returns CSS style object for delay
 *
 * @example
 * const style = getStaggerDelayStyle(2, 50);
 * // { transitionDelay: "100ms" }
 */
export function getStaggerDelayStyle(index: number, staggerDelay = 50): React.CSSProperties {
  if (prefersReducedMotion()) {
    return {};
  }

  return {
    transitionDelay: `${index * staggerDelay}ms`,
  };
}

/**
 * Utility to create a scroll observer for performance monitoring
 * Returns a function that checks if scroll-triggered animations should run
 */
export function createScrollObserver() {
  let ticking = false;

  const handleScroll = () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        // Animation frame tick
        ticking = false;
      });
      ticking = true;
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("scroll", handleScroll, { passive: true });
  }

  return () => {
    if (typeof window !== "undefined") {
      window.removeEventListener("scroll", handleScroll);
    }
  };
}
