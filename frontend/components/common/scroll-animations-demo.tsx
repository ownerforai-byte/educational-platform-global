"use client";

/**
 * Scroll Animations Demo Component
 * 
 * This component demonstrates all scroll animation features in a real-world context.
 * It's used for testing and documentation purposes.
 */

import {
  useInView,
  useFadeIn,
  useParallax,
  useStaggerChildren,
  useScrollTrigger,
  useScrollProgress,
} from "@/lib/animations/scroll-animations";

export function ScrollAnimationsDemo() {
  return (
    <div className="space-y-32 py-12">
      {/* Header Section */}
      <section className="space-y-6">
        <h1 className="prose-fluid-h1">Scroll Animations Demo</h1>
        <p className="prose-fluid-body text-muted-foreground max-w-2xl">
          Scroll down to see various animation effects. All animations respect the
          <code className="mx-1 px-2 py-1 bg-muted rounded">prefers-reduced-motion</code>
          CSS media query for accessibility.
        </p>
      </section>

      {/* Fade-In Demo */}
      <FadeInDemo />

      {/* Parallax Demo */}
      <ParallaxDemo />

      {/* Staggered List Demo */}
      <StaggeredListDemo />

      {/* Scroll Progress Demo */}
      <ScrollProgressDemo />

      {/* Scroll Trigger Demo */}
      <ScrollTriggerDemo />

      {/* Complex Animation Demo */}
      <ComplexAnimationDemo />

      {/* Footer */}
      <section className="space-y-4 py-12 border-t border-border">
        <h2 className="prose-fluid-h2">End of Demo</h2>
        <p className="prose-fluid-body text-muted-foreground">
          Thank you for scrolling through the animation showcase!
        </p>
      </section>
    </div>
  );
}

function FadeInDemo() {
  const { ref: ref1, className: className1 } = useFadeIn(600);
  const { ref: ref2, className: className2 } = useFadeIn(800);
  const { ref: ref3, className: className3 } = useFadeIn(1000);

  return (
    <section className="space-y-8">
      <div>
        <h2 className="prose-fluid-h2 mb-4">Fade-In Animation</h2>
        <p className="prose-fluid-body text-muted-foreground mb-6">
          Elements fade in as they scroll into view. Each element has a different duration.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 600ms fade */}
        <div
          ref={ref1}
          className={`${className1} p-6 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg text-white transition-opacity`}
        >
          <div className="w-12 h-12 bg-blue-400 rounded-lg mb-4" />
          <h3 className="font-semibold mb-2">Fast (600ms)</h3>
          <p className="text-sm opacity-90">Quick fade-in effect</p>
        </div>

        {/* 800ms fade */}
        <div
          ref={ref2}
          className={`${className2} p-6 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg text-white transition-opacity`}
        >
          <div className="w-12 h-12 bg-purple-400 rounded-lg mb-4" />
          <h3 className="font-semibold mb-2">Medium (800ms)</h3>
          <p className="text-sm opacity-90">Balanced fade-in effect</p>
        </div>

        {/* 1000ms fade */}
        <div
          ref={ref3}
          className={`${className3} p-6 bg-gradient-to-br from-pink-500 to-pink-600 rounded-lg text-white transition-opacity`}
        >
          <div className="w-12 h-12 bg-pink-400 rounded-lg mb-4" />
          <h3 className="font-semibold mb-2">Slow (1000ms)</h3>
          <p className="text-sm opacity-90">Slow fade-in effect</p>
        </div>
      </div>
    </section>
  );
}

function ParallaxDemo() {
  const { ref, style } = useParallax(0.4);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="prose-fluid-h2 mb-2">Parallax Effect</h2>
        <p className="prose-fluid-body text-muted-foreground">
          Background moves slower than the scroll speed (40% speed multiplier)
        </p>
      </div>

      <div
        ref={ref}
        style={style}
        className="relative h-80 bg-gradient-to-b from-indigo-500 via-purple-500 to-pink-500 rounded-lg overflow-hidden"
      >
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-grid-pattern" />
        </div>
        <div className="relative z-10 h-full flex items-center justify-center">
          <div className="text-center text-white">
            <h3 className="text-3xl font-bold mb-2">Parallax Background</h3>
            <p className="text-lg opacity-90">Scroll to see the effect</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function StaggeredListDemo() {
  const { ref: containerRef, isInView } = useInView({ threshold: 0.2 });
  const getItemAnimation = useStaggerChildren(isInView, 6, 60, 600);

  const items = [
    { icon: "🎯", title: "Goal Setting", description: "Define clear objectives" },
    { icon: "📊", title: "Analytics", description: "Track your progress" },
    { icon: "🚀", title: "Performance", description: "Optimize efficiency" },
    { icon: "🎨", title: "Design", description: "Create beautiful UX" },
    { icon: "💡", title: "Innovation", description: "Think creatively" },
    { icon: "🌟", title: "Excellence", description: "Strive for quality" },
  ];

  return (
    <section className="space-y-6">
      <div>
        <h2 className="prose-fluid-h2 mb-2">Staggered List Animation</h2>
        <p className="prose-fluid-body text-muted-foreground">
          Items fade in one after another with 60ms stagger delay
        </p>
      </div>

      <div ref={containerRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item, index) => {
          const { className, style } = getItemAnimation(index);
          return (
            <div
              key={index}
              className={`${className} p-4 bg-card border border-border rounded-lg hover-shadow-and-scale transition-opacity`}
              style={style}
            >
              <div className="text-3xl mb-2">{item.icon}</div>
              <h3 className="font-semibold mb-1">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ScrollProgressDemo() {
  const { ref, progress } = useScrollProgress();

  return (
    <section className="space-y-6">
      <div>
        <h2 className="prose-fluid-h2 mb-2">Scroll Progress Indicator</h2>
        <p className="prose-fluid-body text-muted-foreground">
          The progress bar shows how much of this section you've scrolled through
        </p>
      </div>

      <div
        ref={ref}
        className="relative p-8 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-200 rounded-lg overflow-hidden"
      >
        {/* Progress bar */}
        <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-200" style={{ width: `${progress * 100}%` }} />

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Progress: {Math.round(progress * 100)}%</h3>
            <div className="flex gap-2">
              {[0.25, 0.5, 0.75, 1].map((mark) => (
                <div
                  key={mark}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    progress >= mark ? "bg-blue-500" : "bg-muted"
                  }`}
                />
              ))}
            </div>
          </div>

          <p className="prose-fluid-small text-muted-foreground">
            {progress < 0.25
              ? "Just started scrolling..."
              : progress < 0.5
                ? "Halfway through..."
                : progress < 0.75
                  ? "Almost done..."
                  : "Completed!"}
          </p>
        </div>
      </div>
    </section>
  );
}

function ScrollTriggerDemo() {
  const ref = useScrollTrigger(() => {
    console.log("✓ Scroll trigger activated!");
  });

  return (
    <section className="space-y-6">
      <div>
        <h2 className="prose-fluid-h2 mb-2">Scroll Trigger</h2>
        <p className="prose-fluid-body text-muted-foreground">
          A callback fires once when this section comes into view (check the console)
        </p>
      </div>

      <div
        ref={ref}
        className="p-8 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-200 rounded-lg"
      >
        <div className="flex items-start gap-4">
          <div className="text-3xl">✓</div>
          <div>
            <h3 className="font-semibold mb-1">Trigger Activated</h3>
            <p className="text-sm text-muted-foreground">
              This section entered the viewport and triggered a callback event.
              <br />
              Check your browser console to see the message!
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function ComplexAnimationDemo() {
  const { ref: containerRef, isInView } = useInView({ threshold: 0.2 });
  const { ref: parallaxRef, style: parallaxStyle } = useParallax(0.5);
  const getItemAnimation = useStaggerChildren(isInView, 4, 80, 700);

  const cards = [
    { number: "01", title: "Design", description: "Beautiful interfaces" },
    { number: "02", title: "Develop", description: "Robust code" },
    { number: "03", title: "Deploy", description: "Live production" },
    { number: "04", title: "Monitor", description: "Performance tracking" },
  ];

  return (
    <section className="space-y-6">
      <div>
        <h2 className="prose-fluid-h2 mb-2">Complex Animation</h2>
        <p className="prose-fluid-body text-muted-foreground">
          Combining parallax background with staggered card animations
        </p>
      </div>

      {/* Parallax background */}
      <div
        ref={parallaxRef}
        style={parallaxStyle}
        className="relative h-48 bg-gradient-to-r from-orange-400 to-red-500 rounded-lg overflow-hidden transition-transform"
      >
        <div className="absolute inset-0 opacity-30 bg-pattern" />
      </div>

      {/* Staggered cards */}
      <div ref={containerRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 -mt-20 relative z-10">
        {cards.map((card, index) => {
          const { className, style } = getItemAnimation(index);
          return (
            <div
              key={index}
              className={`${className} p-6 bg-card border border-border rounded-lg shadow-elev-3 transition-opacity`}
              style={style}
            >
              <div className="text-3xl font-bold text-primary mb-2 opacity-20">{card.number}</div>
              <h3 className="font-semibold mb-1">{card.title}</h3>
              <p className="text-sm text-muted-foreground">{card.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
