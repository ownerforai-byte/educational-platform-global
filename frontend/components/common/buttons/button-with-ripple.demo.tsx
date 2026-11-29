'use client';

import { ButtonWithRipple } from './button-with-ripple';

export function ButtonWithRippleDemo() {
  return (
    <div className="p-8 space-y-8 bg-background min-h-screen">
      <div>
        <h1 className="text-3xl font-bold mb-4">Button with Ripple Effect</h1>
        <p className="text-muted-foreground mb-6">
          Click on buttons to see ripple effects, press animations, and hover effects on desktop.
        </p>
      </div>

      {/* Variants Section */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Variants</h2>
        <div className="flex gap-4 flex-wrap">
          <ButtonWithRipple variant="default">Default</ButtonWithRipple>
          <ButtonWithRipple variant="outline">Outline</ButtonWithRipple>
          <ButtonWithRipple variant="ghost">Ghost</ButtonWithRipple>
          <ButtonWithRipple variant="destructive">Destructive</ButtonWithRipple>
        </div>
      </section>

      {/* Sizes Section */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Sizes</h2>
        <div className="flex gap-4 flex-wrap items-center">
          <ButtonWithRipple size="default">Default Size</ButtonWithRipple>
          <ButtonWithRipple size="sm">Small</ButtonWithRipple>
          <ButtonWithRipple size="icon">+</ButtonWithRipple>
          <ButtonWithRipple size="icon-sm">✓</ButtonWithRipple>
        </div>
      </section>

      {/* States Section */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">States</h2>
        <div className="flex gap-4 flex-wrap">
          <ButtonWithRipple>Active</ButtonWithRipple>
          <ButtonWithRipple disabled>Disabled</ButtonWithRipple>
        </div>
      </section>

      {/* Custom Styling */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Custom Styling</h2>
        <div className="flex gap-4 flex-wrap">
          <ButtonWithRipple className="w-full md:w-auto">Full Width</ButtonWithRipple>
          <ButtonWithRipple variant="outline" className="border-2">
            Thicker Border
          </ButtonWithRipple>
        </div>
      </section>

      {/* Features List */}
      <section className="space-y-4 mt-12">
        <h2 className="text-2xl font-semibold">Features</h2>
        <ul className="space-y-2 text-sm">
          <li className="flex items-start gap-2">
            <span className="text-primary">✓</span>
            <span>
              <strong>Ripple effect:</strong> Circular wave expanding from click point (300ms)
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">✓</span>
            <span>
              <strong>Press animation:</strong> Button scales down to 0.95 on click
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">✓</span>
            <span>
              <strong>Hover effect:</strong> Desktop hover with shadow lift and color transition (100ms)
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">✓</span>
            <span>
              <strong>Disabled state:</strong> Opacity 0.5 with no pointer events
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">✓</span>
            <span>
              <strong>Motion preferences:</strong> Respects prefers-reduced-motion
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">✓</span>
            <span>
              <strong>Accessibility:</strong> Focus visible ring, keyboard support
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">✓</span>
            <span>
              <strong>Performance:</strong> GSAP-driven animations, no layout thrashing
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}
