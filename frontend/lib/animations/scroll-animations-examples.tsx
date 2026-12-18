"use client";

/**
 * Usage Examples for Scroll Animation Hooks
 * 
 * This file demonstrates how to use the scroll animation helpers
 * in your components. Copy patterns as needed.
 */

import type { CSSProperties } from "react";
import {
  useInView,
  useFadeIn,
  useParallax,
  useStaggerChildren,
  useScrollTrigger,
  useScrollProgress,
  getFadeInClass,
  getStaggerDelayStyle,
} from "./scroll-animations";

// ============================================================================
// Example 1: Simple Fade-In on Scroll
// ============================================================================
export function FadeInExample() {
  const { ref, className } = useFadeIn(600);

  return (
    <div ref={ref} className={className}>
      <h2>This content fades in as it scrolls into view</h2>
      <p>The animation respects prefers-reduced-motion preference</p>
    </div>
  );
}

// ============================================================================
// Example 2: Parallax Background Effect
// ============================================================================
export function ParallaxExample() {
  const { ref, style } = useParallax(0.5);

  return (
    <div ref={ref} style={style} className="relative h-96 bg-gradient-to-b from-blue-500 to-purple-500">
      <div className="relative z-10 p-8">
        <h2>Content on top (normal scroll speed)</h2>
      </div>
      <div style={{ transform: `translateY(${style.transform})` }} className="absolute inset-0 opacity-20">
        {/* Background parallax content */}
      </div>
    </div>
  );
}

// ============================================================================
// Example 3: Staggered List Item Fade-In
// ============================================================================
export function StaggeredListExample() {
  const { ref: containerRef, isInView } = useInView<HTMLUListElement>();
  const getItemAnimation = useStaggerChildren(isInView, 5, 50, 600);

  const items = ["Item 1", "Item 2", "Item 3", "Item 4", "Item 5"];

  return (
    <ul ref={containerRef} className="space-y-4">
      {items.map((item, index) => {
        const { className, style } = getItemAnimation(index);
        return (
          <li
            key={index}
            className={`${className} p-4 bg-card rounded-lg transition-opacity`}
            style={style}
          >
            {item}
          </li>
        );
      })}
    </ul>
  );
}

// ============================================================================
// Example 4: Scroll Trigger with Analytics
// ============================================================================
export function ScrollTriggerExample() {
  const triggerRef = useScrollTrigger(() => {
    console.log("User scrolled to this section");
    // Send analytics event, trigger animation, load data, etc.
  });

  return (
    <section ref={triggerRef} className="py-12">
      <h2>This section triggers an event when scrolled into view</h2>
    </section>
  );
}

// ============================================================================
// Example 5: Scroll Progress Indicator
// ============================================================================
export function ScrollProgressExample() {
  const { ref, progress } = useScrollProgress();

  return (
    <div ref={ref} className="relative">
      <div className="absolute top-0 left-0 h-1 bg-blue-500" style={{ width: `${progress * 100}%` }}>
        {/* Progress bar */}
      </div>
      <div className="p-8">
        <h2>Scroll Progress: {Math.round(progress * 100)}%</h2>
        <p>This indicator shows how much of this section you've scrolled through</p>
      </div>
    </div>
  );
}

// ============================================================================
// Example 6: Complex Animation with Multiple Effects
// ============================================================================
export function ComplexScrollAnimationExample() {
  const { ref: containerRef, isInView: containerInView } = useInView({ threshold: 0.3 });
  const { ref: parallaxRef, style: parallaxStyle } = useParallax(0.6);
  const getItemAnimation = useStaggerChildren(containerInView, 4, 60, 700);

  const cards = [
    { title: "Card 1", description: "First card" },
    { title: "Card 2", description: "Second card" },
    { title: "Card 3", description: "Third card" },
    { title: "Card 4", description: "Fourth card" },
  ];

  return (
    <section>
      {/* Parallax background */}
      <div ref={parallaxRef} style={parallaxStyle} className="relative h-64 bg-gradient-to-r from-purple-400 to-pink-400 -mx-4" />

      {/* Staggered cards */}
      <div ref={containerRef} className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8">
        {cards.map((card, index) => {
          const { className, style } = getItemAnimation(index);
          return (
            <div key={index} className={`${className} p-6 bg-card rounded-xl shadow-elev-2`} style={style}>
              <h3 className="font-semibold text-lg mb-2">{card.title}</h3>
              <p className="text-muted-foreground">{card.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// ============================================================================
// Example 7: Using Helper Functions (without hooks in component)
// ============================================================================
export function HelperFunctionExample() {
  const isInView = true; // Would come from useInView in real usage

  return (
    <div>
      {/* Using getFadeInClass */}
      <div className={`${getFadeInClass(isInView, 600)} p-4`}>
        Content with fade-in class
      </div>

      {/* Using getStaggerDelayStyle with list */}
      <ul>
        {[0, 1, 2].map((index) => (
          <li
            key={index}
            className="opacity-0 transition-opacity duration-600"
            style={getStaggerDelayStyle(index, 50)}
          >
            Item {index + 1}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ============================================================================
// Example 8: Multiple Elements with Fade-In
// ============================================================================
export function MultipleElementsExample() {
  const elements = [
    { id: 1, label: "Section A" },
    { id: 2, label: "Section B" },
    { id: 3, label: "Section C" },
  ];

  return (
    <div className="space-y-12">
      {elements.map((element) => (
        <FadeInSection key={element.id} label={element.label} />
      ))}
    </div>
  );
}

function FadeInSection({ label }: { label: string }) {
  const { ref, className } = useFadeIn(600);

  return (
    <div ref={ref} className={`${className} p-8 bg-card rounded-lg`}>
      <h2>{label}</h2>
      <p>This section fades in independently as it scrolls into view</p>
    </div>
  );
}

// ============================================================================
// Example 9: Image Gallery with Staggered Parallax
// ============================================================================
function ParallaxGalleryItem({
  alt,
  className,
  style,
}: {
  alt: string;
  className: string;
  style: CSSProperties;
}) {
  const { ref: itemRef, style: parallaxStyle } = useParallax(0.3);

  return (
    <div
      ref={itemRef}
      className={`${className} rounded-lg overflow-hidden transition-opacity`}
      style={{ ...style, ...parallaxStyle }}
    >
      <div className="bg-gradient-to-br from-blue-400 to-purple-500 h-48" role="img" aria-label={alt} />
    </div>
  );
}

export function ImageGalleryExample() {
  const { ref: galleryRef, isInView } = useInView({ threshold: 0.2 });
  const getItemAnimation = useStaggerChildren(isInView, 6, 40, 500);

  const images = [
    { id: 1, alt: "Gallery image 1" },
    { id: 2, alt: "Gallery image 2" },
    { id: 3, alt: "Gallery image 3" },
    { id: 4, alt: "Gallery image 4" },
    { id: 5, alt: "Gallery image 5" },
    { id: 6, alt: "Gallery image 6" },
  ];

  return (
    <div ref={galleryRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {images.map((image, index) => {
        const { className, style } = getItemAnimation(index);
        return (
          <ParallaxGalleryItem
            key={image.id}
            alt={image.alt}
            className={className}
            style={style}
          />
        );
      })}
    </div>
  );
}

// ============================================================================
// Example 10: Responsive Sections with Staggered Animation
// ============================================================================
export function ResponsiveSectionExample() {
  const { ref: containerRef, isInView } = useInView({ threshold: 0.1 });
  const getItemAnimation = useStaggerChildren(isInView, 3, 50, 600);

  return (
    <div ref={containerRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
      {["Features", "Benefits", "Results"].map((title, index) => {
        const { className, style } = getItemAnimation(index);
        return (
          <div
            key={title}
            className={`${className} p-6 bg-gradient-to-br from-card to-card/50 rounded-xl transition-opacity`}
            style={style}
          >
            <h3 className="font-semibold text-lg mb-2">{title}</h3>
            <p className="text-sm text-muted-foreground">Content for {title}</p>
          </div>
        );
      })}
    </div>
  );
}
