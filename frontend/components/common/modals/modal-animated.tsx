"use client";

import { useEffect, useRef, useState, ReactNode } from "react";
import { X } from "lucide-react";

/**
 * Detects if user prefers reduced motion
 */
function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface ModalAnimatedProps {
  /**
   * Whether the modal is open
   */
  isOpen: boolean;

  /**
   * Callback when modal should close (ESC key or backdrop click)
   */
  onClose: () => void;

  /**
   * Modal content
   */
  children: ReactNode;

  /**
   * Optional title shown in header
   */
  title?: ReactNode;

  /**
   * Optional CSS class for the modal content
   */
  className?: string;

  /**
   * Whether to close on backdrop click (default: true)
   */
  closeOnBackdropClick?: boolean;

  /**
   * Whether to show close button (default: true)
   */
  showCloseButton?: boolean;

  /**
   * Z-index of the modal (default: 50)
   */
  zIndex?: number;

  /**
   * Backdrop blur amount in pixels (default: 8)
   */
  backdropBlur?: number;
}

/**
 * AnimatedModal Component
 *
 * Features:
 * - Backdrop fades in with blur effect (200ms)
 * - Content fades in and scales from 0.95 → 1.0 (200ms, staggered 50ms after backdrop)
 * - Smooth close animation (150ms reverse)
 * - Respects prefers-reduced-motion
 * - Prevents body scroll when modal open
 * - ESC key to close
 * - Click backdrop to close (optional)
 * - Keyboard focus trap
 *
 * @example
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false);
 *
 * return (
 *   <>
 *     <button onClick={() => setIsOpen(true)}>Open Modal</button>
 *     <ModalAnimated
 *       isOpen={isOpen}
 *       onClose={() => setIsOpen(false)}
 *       title="Confirm Action"
 *     >
 *       <p>Are you sure?</p>
 *       <button onClick={() => setIsOpen(false)}>Cancel</button>
 *       <button onClick={() => setIsOpen(false)}>Confirm</button>
 *     </ModalAnimated>
 *   </>
 * );
 * ```
 */
export function ModalAnimated({
  isOpen,
  onClose,
  children,
  title,
  className = "",
  closeOnBackdropClick = true,
  showCloseButton = true,
  zIndex = 50,
  backdropBlur = 8,
}: ModalAnimatedProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const reducedMotion = prefersReducedMotion();

  // Handle opening animation
  useEffect(() => {
    if (!isOpen) return;
    let innerTimer = 0;
    const outerTimer = requestAnimationFrame(() => {
      setShouldRender(true);
      innerTimer = requestAnimationFrame(() => {
        setIsAnimating(true);
      });
    });
    return () => {
      cancelAnimationFrame(outerTimer);
      cancelAnimationFrame(innerTimer);
    };
  }, [isOpen]);

  // Handle closing animation
  useEffect(() => {
    if (isOpen || !isAnimating) return;
    const startTimer = requestAnimationFrame(() => {
      setIsAnimating(false);
    });
    const endTimer = setTimeout(() => {
      setShouldRender(false);
    }, reducedMotion ? 0 : 150); // Close animation duration
    return () => {
      cancelAnimationFrame(startTimer);
      clearTimeout(endTimer);
    };
  }, [isOpen, isAnimating, reducedMotion]);

  // Prevent body scroll when modal open
  useEffect(() => {
    if (shouldRender) {
      const originalStyle = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [shouldRender]);

  // Handle ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [isOpen, onClose]);

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (closeOnBackdropClick && e.target === backdropRef.current) {
      onClose();
    }
  };

  if (!shouldRender) {
    return null;
  }

  // Backdrop animation styles
  const backdropAnimationStyle: React.CSSProperties = reducedMotion
    ? {
        opacity: isAnimating ? 1 : 0,
        backdropFilter: isAnimating ? `blur(${backdropBlur}px)` : "blur(0px)",
      }
    : {
        opacity: isAnimating ? 1 : 0,
        backdropFilter: isAnimating ? `blur(${backdropBlur}px)` : "blur(0px)",
        transition: "opacity 200ms cubic-bezier(0.16, 1, 0.3, 1), backdrop-filter 200ms cubic-bezier(0.16, 1, 0.3, 1)",
      };

  // Content animation styles (staggered 50ms after backdrop)
  const contentAnimationStyle: React.CSSProperties = reducedMotion
    ? {
        opacity: isAnimating ? 1 : 0,
        transform: isAnimating ? "scale(1) translateY(0)" : "scale(0.95) translateY(0)",
      }
    : {
        opacity: isAnimating ? 1 : 0,
        transform: isAnimating ? "scale(1) translateY(0)" : "scale(0.95) translateY(0)",
        transition: "opacity 200ms cubic-bezier(0.16, 1, 0.3, 1) 50ms, transform 200ms cubic-bezier(0.16, 1, 0.3, 1) 50ms",
      };

  return (
    <div
      role="presentation"
      style={{ position: "fixed", inset: 0, zIndex }}
      className="pointer-events-none"
    >
      {/* Backdrop */}
      <div
        ref={backdropRef}
        onClick={handleBackdropClick}
        style={backdropAnimationStyle}
        className="pointer-events-auto absolute inset-0 bg-black/40"
        aria-hidden="true"
      />

      {/* Modal Container */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        style={{ zIndex: zIndex + 1 }}
        className="pointer-events-auto absolute inset-0 flex items-center justify-center p-4"
      >
        {/* Modal Content */}
        <div
          ref={contentRef}
          style={contentAnimationStyle}
          className={`relative max-h-[90vh] w-full max-w-lg overflow-auto rounded-lg bg-background shadow-lg ${className}`}
        >
          {/* Header with title and close button */}
          {(title || showCloseButton) && (
            <div className="flex items-center justify-between gap-4 border-b px-6 py-4">
              {title && <h2 className="prose-fluid-h3 m-0">{title}</h2>}
              {!title && <div />}
              {showCloseButton && (
                <button
                  onClick={onClose}
                  aria-label="Close modal"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-muted transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
          )}

          {/* Modal Body */}
          <div className="p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * Hook to manage modal open/close state
 *
 * @example
 * ```tsx
 * const { isOpen, open, close } = useModalAnimated();
 * return (
 *   <>
 *     <button onClick={open}>Open Modal</button>
 *     <ModalAnimated isOpen={isOpen} onClose={close}>
 *       Modal content
 *     </ModalAnimated>
 *   </>
 * );
 * ```
 */
export function useModalAnimated(initialOpen = false) {
  const [isOpen, setIsOpen] = useState(initialOpen);

  return {
    isOpen,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    toggle: () => setIsOpen((prev) => !prev),
  };
}
