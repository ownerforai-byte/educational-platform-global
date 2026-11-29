/**
 * Example Component: Responsive Typography
 *
 * This file demonstrates various ways to use the fluid typography system
 * in React components.
 */

import React from 'react';
import { getFluidTypography, FLUID_TYPOGRAPHY, BREAKPOINTS } from './typography';

/**
 * Example 1: Using Tailwind classes (recommended)
 */
export function TypographyExample1() {
  return (
    <div className="p-8">
      <h1 className="prose-fluid-h1 mb-4">Main Title (H1)</h1>
      <h2 className="prose-fluid-h2 mb-3">Section Heading (H2)</h2>
      <h3 className="prose-fluid-h3 mb-2">Subsection (H3)</h3>
      <p className="prose-fluid-body mb-4">
        This is body text that scales fluidly from 14px on mobile to 18px on desktop.
      </p>
      <p className="prose-fluid-small text-gray-600">
        This is small text, often used for secondary content or metadata.
      </p>
      <code className="prose-fluid-code bg-gray-100 px-2 py-1 rounded">
        const example = "code";
      </code>
    </div>
  );
}

/**
 * Example 2: Using simple font-size utilities
 */
export function TypographyExample2() {
  return (
    <div className="p-8">
      <h1 className="text-fluid-h1">Heading with text-fluid-h1</h1>
      <p className="text-fluid-body">Body text with text-fluid-body</p>
    </div>
  );
}

/**
 * Example 3: Programmatic access with getFluidTypography
 */
export function TypographyExample3() {
  const h1Styles = getFluidTypography('h1');
  
  return (
    <div className="p-8">
      <h1 style={h1Styles}>
        Using inline styles with getFluidTypography
      </h1>
    </div>
  );
}

/**
 * Example 4: Responsive Article Layout
 */
export function ResponsiveArticleLayout() {
  return (
    <article className="container mx-auto px-4 py-8">
      {/* Header Section */}
      <header className="mb-8">
        <h1 className="prose-fluid-h1 mb-2">Understanding Fluid Typography</h1>
        <div className="flex gap-4 prose-fluid-small text-gray-600">
          <span>By Author Name</span>
          <span>Published: Today</span>
        </div>
      </header>

      {/* Main Content */}
      <section className="prose-fluid-body space-y-4 max-w-3xl">
        <p>
          Fluid typography uses CSS clamp() to scale font sizes smoothly across all viewport sizes.
          This approach provides better readability and a more professional appearance than fixed font sizes.
        </p>

        <h2 className="prose-fluid-h2 mt-6 pt-6 border-t">Benefits</h2>
        <ul className="list-disc list-inside space-y-2">
          <li>Smooth scaling without media query jumps</li>
          <li>Better readability at all screen sizes</li>
          <li>Reduced CSS and JavaScript overhead</li>
          <li>Improved user experience</li>
        </ul>

        <h2 className="prose-fluid-h2 mt-6 pt-6 border-t">How It Works</h2>
        <p>
          The clamp() function takes three values: minimum, preferred, and maximum.
          The browser selects the middle value of these three values.
        </p>

        <pre className="prose-fluid-code bg-gray-100 p-4 rounded overflow-x-auto">
          {`clamp(minSize, preferredSize, maxSize)
clamp(24px, 5vw, 48px)`}
        </pre>

        <h3 className="prose-fluid-h3 mt-4">Example Calculations</h3>
        <div className="bg-blue-50 p-4 rounded prose-fluid-small">
          <p>On a 390px mobile: clamp(24px, 5vw, 48px) = 24px (minimum)</p>
          <p>On a 650px tablet: clamp(24px, 5vw, 48px) ≈ 32.5px (5% of 650px)</p>
          <p>On a 1280px desktop: clamp(24px, 5vw, 48px) = 48px (maximum)</p>
        </div>
      </section>

      {/* Sidebar Example */}
      <aside className="mt-8 bg-gray-50 p-4 rounded prose-fluid-small">
        <h4 className="prose-fluid-h4 mb-2">Quick Reference</h4>
        <p>Mobile first, then enhance. Use prose-fluid-* classes for complete styling.</p>
      </aside>
    </article>
  );
}

/**
 * Example 5: Responsive Grid with Fluid Typography
 */
export function ResponsiveGridExample() {
  const cards = [
    { id: 1, title: 'Card One', description: 'First card with fluid typography' },
    { id: 2, title: 'Card Two', description: 'Second card scales smoothly' },
    { id: 3, title: 'Card Three', description: 'Third card maintains readability' },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="prose-fluid-h2 mb-6">Responsive Grid</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(card => (
          <div key={card.id} className="border rounded-lg p-4 hover:shadow-lg transition">
            <h3 className="prose-fluid-h3 mb-2">{card.title}</h3>
            <p className="prose-fluid-body text-gray-600">{card.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Example 6: Breakpoint Information Display
 */
export function BreakpointInfo() {
  return (
    <div className="p-8 bg-gray-50">
      <h2 className="prose-fluid-h2 mb-4">Responsive Breakpoints</h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {Object.entries(BREAKPOINTS).map(([name, width]) => (
          <div key={name} className="border rounded p-3 bg-white">
            <div className="prose-fluid-caption font-semibold text-gray-700 mb-1">
              {name.toUpperCase()}
            </div>
            <div className="prose-fluid-body text-blue-600">
              {width}px
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Example 7: Typography Scale Reference
 */
export function TypographyScaleReference() {
  const scales = [
    { level: 'h1', name: 'Heading 1' },
    { level: 'h2', name: 'Heading 2' },
    { level: 'h3', name: 'Heading 3' },
    { level: 'h4', name: 'Heading 4' },
    { level: 'body', name: 'Body Text' },
    { level: 'small', name: 'Small Text' },
    { level: 'caption', name: 'Caption' },
    { level: 'code', name: 'Code' },
  ] as const;

  return (
    <div className="p-8 max-w-2xl">
      <h2 className="prose-fluid-h2 mb-6">Typography Scale Reference</h2>
      <div className="space-y-4">
        {scales.map(({ level, name }) => {
          const styles = FLUID_TYPOGRAPHY[level];
          return (
            <div key={level} className="border rounded p-4 bg-gray-50">
              <div className="prose-fluid-caption text-gray-600 mb-2">{name}</div>
              <div style={styles} className="mb-2">
                Example text at {level} level
              </div>
              <code className="prose-fluid-caption bg-white px-2 py-1 rounded text-gray-600">
                {styles.fontSize}
              </code>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Example 8: Combining with Responsive Modifiers
 */
export function ResponsiveModifiers() {
  return (
    <div className="p-8">
      <h1 className="prose-fluid-h1 mb-4">Combining with Responsive Modifiers</h1>
      
      <div className="mb-6">
        <h2 className="prose-fluid-h2 mb-2">Text Alignment</h2>
        <p className="text-left sm:text-center md:text-right prose-fluid-body">
          This text is left-aligned on mobile, centered on tablet, and right-aligned on desktop.
        </p>
      </div>

      <div className="mb-6">
        <h2 className="prose-fluid-h2 mb-2">Spacing</h2>
        <div className="p-2 sm:p-4 md:p-8 bg-blue-50 prose-fluid-body">
          Padding scales with screen size using responsive modifiers
        </div>
      </div>

      <div className="mb-6">
        <h2 className="prose-fluid-h2 mb-2">Columns</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-green-50 p-4 prose-fluid-body">
              Column {i}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Export all examples for storybook or demo pages
 */
export const TypographyExamples = {
  TypographyExample1,
  TypographyExample2,
  TypographyExample3,
  ResponsiveArticleLayout,
  ResponsiveGridExample,
  BreakpointInfo,
  TypographyScaleReference,
  ResponsiveModifiers,
};
