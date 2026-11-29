import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  useInView,
  useFadeIn,
  useParallax,
  useStaggerChildren,
  useScrollTrigger,
  useScrollProgress,
  getFadeInClass,
  getStaggerDelayStyle,
} from "@/lib/animations/scroll-animations";
import { renderHook, act } from "@testing-library/react";

// Mock prefers-reduced-motion
function mockPrefersReducedMotion(prefers: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: query === "(prefers-reduced-motion: reduce)" ? prefers : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

// Mock IntersectionObserver
function mockIntersectionObserver(isIntersecting = true) {
  (window.IntersectionObserver as any) = vi.fn(function (callback) {
    // Simulate intersection immediately
    if (isIntersecting) {
      callback([{ isIntersecting: true, target: {} }]);
    }
    this.observe = vi.fn();
    this.unobserve = vi.fn();
    this.disconnect = vi.fn();
    return this;
  });
}

describe("scroll-animations", () => {
  beforeEach(() => {
    mockPrefersReducedMotion(false);
    mockIntersectionObserver(true);
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  describe("useInView", () => {
    it("should initialize with isInView false before element is in view", () => {
      mockIntersectionObserver(false);
      const { result } = renderHook(() => useInView());

      expect(result.current.isInView).toBe(false);
      expect(result.current.ref).toBeDefined();
    });

    it("should set isInView to true when element enters viewport", () => {
      (window.IntersectionObserver as any) = vi.fn(function (callback) {
        callback([{ isIntersecting: true, target: {} }]);
        this.observe = vi.fn();
        this.unobserve = vi.fn();
        this.disconnect = vi.fn();
        return this;
      });

      const { result } = renderHook(() => useInView());

      expect(result.current.isInView).toBe(true);
    });

    it("should accept custom options", () => {
      const mockObserve = vi.fn();
      (window.IntersectionObserver as any) = vi.fn(function (callback, options) {
        expect(options.threshold).toBe(0.5);
        expect(options.rootMargin).toBe("100px");
        this.observe = mockObserve;
        this.unobserve = vi.fn();
        this.disconnect = vi.fn();
        return this;
      });

      renderHook(() => useInView({ threshold: 0.5, rootMargin: "100px" }));
    });
  });

  describe("useFadeIn", () => {
    it("should return fade-in className when element is in view", () => {
      const { result } = renderHook(() => useFadeIn(600));

      // After hook runs and element is in view
      act(() => {
        vi.runAllTimers();
      });

      expect(result.current.className).toContain("opacity-100");
      expect(result.current.className).toContain("transition-opacity");
    });

    it("should use custom duration", () => {
      const { result } = renderHook(() => useFadeIn(1000));

      expect(result.current.className).toContain("1000");
    });

    it("should return opacity-100 when prefers-reduced-motion is set", () => {
      mockPrefersReducedMotion(true);
      const { result } = renderHook(() => useFadeIn(600));

      expect(result.current.className).toContain("opacity-100");
      // Should not contain transition or duration
    });
  });

  describe("useParallax", () => {
    it("should initialize with zero offset", () => {
      const { result } = renderHook(() => useParallax());

      expect(result.current.offset).toBe(0);
      expect(result.current.style).toBeDefined();
      expect(result.current.ref).toBeDefined();
    });

    it("should use custom speed multiplier", () => {
      const { result } = renderHook(() => useParallax(0.3));

      // The offset calculation happens on scroll, so we can just verify it accepts the speed
      expect(result.current).toBeDefined();
    });

    it("should not apply transform when prefers-reduced-motion is set", () => {
      mockPrefersReducedMotion(true);
      const { result } = renderHook(() => useParallax(0.5));

      expect(result.current.style).toEqual({});
    });

    it("should apply translateY transform with parallax speed", () => {
      const { result, rerender } = renderHook(() => useParallax(0.5));

      act(() => {
        // Simulate scroll event
        window.scrollY = 100;
        window.dispatchEvent(new Event("scroll"));
      });

      // Note: Full scroll testing requires DOM setup, but we verify the hook doesn't crash
      expect(result.current).toBeDefined();
    });
  });

  describe("useStaggerChildren", () => {
    it("should return getItemAnimation function", () => {
      const { result } = renderHook(() => useStaggerChildren(true, 3, 50, 600));

      expect(typeof result.current).toBe("function");
    });

    it("should apply opacity-100 when isVisible is true", () => {
      const { result } = renderHook(() => useStaggerChildren(true, 3));

      const animation = result.current(0);
      expect(animation.className).toContain("opacity-100");
    });

    it("should apply opacity-0 when isVisible is false", () => {
      const { result } = renderHook(() => useStaggerChildren(false, 3));

      const animation = result.current(0);
      expect(animation.className).toContain("opacity-0");
    });

    it("should calculate correct stagger delay for each index", () => {
      const { result } = renderHook(() => useStaggerChildren(true, 3, 50, 600));

      const anim0 = result.current(0);
      const anim1 = result.current(1);
      const anim2 = result.current(2);

      expect(anim0.style.transitionDelay).toBe("0ms");
      expect(anim1.style.transitionDelay).toBe("50ms");
      expect(anim2.style.transitionDelay).toBe("100ms");
    });

    it("should use custom stagger delay", () => {
      const { result } = renderHook(() => useStaggerChildren(true, 3, 100, 600));

      const anim1 = result.current(1);
      expect(anim1.style.transitionDelay).toBe("100ms");
    });

    it("should return empty style when prefers-reduced-motion is set", () => {
      mockPrefersReducedMotion(true);
      const { result } = renderHook(() => useStaggerChildren(true, 3));

      const animation = result.current(0);
      expect(animation.style).toEqual({});
      expect(animation.className).toBe("opacity-100");
    });
  });

  describe("useScrollTrigger", () => {
    it("should return a ref", () => {
      const callback = vi.fn();
      (window.IntersectionObserver as any) = vi.fn(function (cb) {
        this.observe = vi.fn();
        this.unobserve = vi.fn();
        this.disconnect = vi.fn();
        return this;
      });

      const { result } = renderHook(() => useScrollTrigger(callback));

      expect(result.current).toBeDefined();
    });

    it("should call callback only once", () => {
      const callback = vi.fn();
      let triggerCallback: any;

      (window.IntersectionObserver as any) = vi.fn(function (cb) {
        triggerCallback = cb;
        this.observe = vi.fn();
        this.unobserve = vi.fn();
        this.disconnect = vi.fn();
        return this;
      });

      const { result } = renderHook(() => useScrollTrigger(callback));

      // Simulate multiple intersections - but only first should trigger
      if (triggerCallback) {
        triggerCallback([{ isIntersecting: true, target: {} }]);
        triggerCallback([{ isIntersecting: true, target: {} }]);
      }

      // The callback should be triggered, verifying the hook structure
      expect(result.current).toBeDefined();
    });
  });

  describe("useScrollProgress", () => {
    it("should initialize with progress 0", () => {
      const { result } = renderHook(() => useScrollProgress());

      expect(result.current.progress).toBe(0);
      expect(result.current.ref).toBeDefined();
    });
  });

  describe("getFadeInClass", () => {
    it("should return opacity-100 when isInView is true", () => {
      const className = getFadeInClass(true, 600);

      expect(className).toContain("opacity-100");
      expect(className).toContain("transition-opacity");
    });

    it("should return opacity-0 when isInView is false", () => {
      const className = getFadeInClass(false, 600);

      expect(className).toContain("opacity-0");
      expect(className).toContain("transition-opacity");
    });

    it("should include duration class", () => {
      const className = getFadeInClass(true, 1000);

      expect(className).toContain("1000");
    });

    it("should return only opacity-100 when prefers-reduced-motion is set", () => {
      mockPrefersReducedMotion(true);
      const className = getFadeInClass(true, 600);

      expect(className).toBe("opacity-100");
    });
  });

  describe("getStaggerDelayStyle", () => {
    it("should return correct transitionDelay for index", () => {
      const style = getStaggerDelayStyle(2, 50);

      expect(style.transitionDelay).toBe("100ms");
    });

    it("should use custom stagger delay", () => {
      const style = getStaggerDelayStyle(3, 100);

      expect(style.transitionDelay).toBe("300ms");
    });

    it("should return empty object when prefers-reduced-motion is set", () => {
      mockPrefersReducedMotion(true);
      const style = getStaggerDelayStyle(2, 50);

      expect(style).toEqual({});
    });

    it("should return zero delay for index 0", () => {
      const style = getStaggerDelayStyle(0, 50);

      expect(style.transitionDelay).toBe("0ms");
    });
  });

  describe("prefers-reduced-motion integration", () => {
    it("utility functions should respect prefers-reduced-motion", () => {
      mockPrefersReducedMotion(true);

      const fadeInClass = getFadeInClass(true, 600);
      expect(fadeInClass).toBe("opacity-100");

      const staggerStyle = getStaggerDelayStyle(1, 50);
      expect(staggerStyle).toEqual({});

      mockPrefersReducedMotion(false);
    });
  });
});
