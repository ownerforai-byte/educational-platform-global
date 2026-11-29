# Responsive Design System — Breakpoints & Fluid Typography

## Overview

This document outlines the responsive design strategy for the platform, including breakpoints, fluid typography, and usage patterns.

## Breakpoints Strategy

The breakpoints are designed around real device dimensions and common viewport widths. They prioritize mobile-first development and smooth scaling across all device types.

| Breakpoint | Width | Device Type | Use Case |
|-----------|-------|-------------|----------|
| `xs` | 0px | Mobile (small) | Devices < 390px (watches, small phones) |
| `sm` | 390px | Mobile (standard) | Standard mobile devices (iPhone, Android) |
| `md` | 650px | Tablet (portrait) | Tablets in portrait mode, large phones |
| `lg` | 1024px | Desktop (small) | Desktop browsers, iPad landscape |
| `xl` | 1280px | Desktop (large) | Large monitors, 1080p+ displays |

### Mobile-First Approach

Build from `xs` upward. Use responsive modifiers in Tailwind:

```tsx
// Default: mobile style
// At sm: mobile style
// At md: tablet style
// At lg: desktop style
<div className="text-sm md:text-lg lg:text-xl">
  Responsive text
</div>
```

### Content Layout Guidance

- **xs (0–389px)**: Single column, full width
- **sm (390–649px)**: Single column with padding, optimized for touch
- **md (650–1023px)**: Two column layouts possible
- **lg (1024–1279px)**: Multi-column, sidebar layouts
- **xl (1280px+)**: Full-width layouts, optimal use of horizontal space

## Fluid Typography System

The platform uses **CSS `clamp()`** for smooth, responsive font sizes without media queries. Font sizes scale fluidly across the entire viewport range.

### Typography Scale

Each level has three values: minimum, preferred (responsive), and maximum.

```
clamp(minSize, preferredSize, maxSize)
```

#### Hierarchy

| Level | Min | Preferred | Max | Use Case |
|-------|-----|-----------|-----|----------|
| **H1** | 24px | 5vw | 48px | Main page titles |
| **H2** | 20px | 4vw | 36px | Section headings |
| **H3** | 18px | 3vw | 28px | Subsection headings |
| **H4** | 16px | 2.5vw | 24px | Smaller headings |
| **Body** | 14px | 2vw | 18px | Main content text |
| **Small** | 12px | 1.5vw | 16px | Secondary text |
| **Caption** | 11px | 1.2vw | 14px | Labels, notes |
| **Code** | 13px | 1.8vw | 15px | Code snippets |

### How Clamp Works

```
clamp(24px, 5vw, 48px)
```

- **On mobile (< 390px)**: Returns 24px (minimum)
- **On medium screens (650px)**: Returns ~32px (5% of 650px = 32.5px)
- **On large screens (> 1280px)**: Returns 48px (maximum)

The browser interpolates smoothly between these values, so text scales proportionally to viewport width without layout jumps or media query choppiness.

### Line Height Scaling

Line heights also use `clamp()` for proportion:

```
fontSize: clamp(24px, 5vw, 48px)
lineHeight: clamp(32px, 5.5vw, 56px)
```

This maintains optimal readability at all sizes. The ratio stays proportional (1.33–1.4) across the entire scale.

## Usage in Components

### Method 1: Tailwind Classes

Use the `text-fluid-*` or `prose-fluid-*` classes:

```tsx
import React from 'react';

export function PageTitle() {
  return (
    <>
      {/* Using simple font-size utilities */}
      <h1 className="text-fluid-h1">Main Title</h1>
      
      {/* Using prose-* for complete styling (font size + line height) */}
      <h2 className="prose-fluid-h2">Section Title</h2>
      <p className="prose-fluid-body">Body text here</p>
    </>
  );
}
```

### Method 2: Programmatic Access

Use the typography helper functions:

```tsx
import { getFluidTypography, getFluidFontSize } from '@/lib/responsive/typography';

// Get all properties
const h1Styles = getFluidTypography('h1');
// Returns: { fontSize: "clamp(24px, 5vw, 48px)", lineHeight: "clamp(...)", ... }

// Get just font size
const fontSize = getFluidFontSize('h1');
// Returns: "clamp(24px, 5vw, 48px)"
```

### Method 3: CSS-in-JS

Apply the styles directly:

```tsx
import { FLUID_TYPOGRAPHY } from '@/lib/responsive/typography';

export function CustomHeading() {
  return (
    <h1 style={FLUID_TYPOGRAPHY.h1}>
      My Title
    </h1>
  );
}
```

## Responsive Containers

The container utility supports responsive padding:

```tsx
<div className="container">
  {/* Default: 1rem padding */}
  {/* sm: 1.5rem padding */}
  {/* lg: 2rem padding */}
  {/* xl: 3rem padding */}
</div>
```

## Media Query Helpers

For custom media queries, use the exported constants:

```tsx
import { MEDIA_QUERIES } from '@/lib/responsive/typography';

const styles = `
  ${MEDIA_QUERIES.xs} {
    /* Mobile-first styles */
  }
  ${MEDIA_QUERIES.md} {
    /* Tablet styles */
  }
  ${MEDIA_QUERIES.lg} {
    /* Desktop styles */
  }
`;
```

## Fluid Spacing Scale

For responsive spacing, use `clamp()` for padding, margins, and gaps:

```tsx
import { FLUID_SPACING } from '@/lib/responsive/typography';

<div style={{ padding: FLUID_SPACING.md }}>
  {/* Padding scales from 16px to 24px smoothly */}
</div>
```

| Level | Min | Preferred | Max | CSS |
|-------|-----|-----------|-----|-----|
| xs | 4px | 1vw | 8px | `clamp(0.25rem, 1vw, 0.5rem)` |
| sm | 8px | 1.5vw | 16px | `clamp(0.5rem, 1.5vw, 1rem)` |
| md | 16px | 2vw | 24px | `clamp(1rem, 2vw, 1.5rem)` |
| lg | 24px | 2.5vw | 40px | `clamp(1.5rem, 2.5vw, 2.5rem)` |
| xl | 32px | 3vw | 48px | `clamp(2rem, 3vw, 3rem)` |
| 2xl | 40px | 4vw | 64px | `clamp(2.5rem, 4vw, 4rem)` |
| 3xl | 48px | 5vw | 80px | `clamp(3rem, 5vw, 5rem)` |

## Best Practices

### ✅ Do

- Use `prose-fluid-*` classes for typography elements (includes font size, line height, weight)
- Build mobile-first, then enhance with breakpoints for larger screens
- Use `clamp()` for all responsive values (not just typography)
- Test on actual devices, not just browser developer tools
- Use `container` for page width constraints

### ❌ Don't

- Mix breakpoint approaches (don't combine media queries with `clamp()` unnecessarily)
- Create custom breakpoints outside the defined set
- Forget to test at the breakpoint boundaries
- Set fixed font sizes when fluid scaling is more appropriate
- Use `clamp()` with contradictory values (e.g., min > max)

## Performance Considerations

- **No JavaScript**: Clamp is native CSS, zero runtime overhead
- **No Layout Shift**: Font sizes scale smoothly, no FOUT (Flash of Unstyled Text)
- **CSS Size**: Tailwind configuration is minimal; utilities compile to <1KB of CSS
- **Browser Support**: `clamp()` supported in all modern browsers (97%+ global coverage)

## Accessibility

- **Minimum readability**: 12px minimum on small devices
- **Maximum readability**: 48px maximum prevents eye strain on large screens
- **Proportional scaling**: Line heights scale with font sizes
- **Zoom support**: Users can still zoom without breaking layouts
- **Contrast**: Use adequate color contrast ratios (WCAG AA: 4.5:1 for body text)

## Migration Guide

If you have existing fixed font sizes:

```tsx
// Before (fixed)
<h1 className="text-4xl">Title</h1>

// After (fluid)
<h1 className="prose-fluid-h1">Title</h1>
// Or
<h1 className="text-fluid-h1">Title</h1>
```

For responsive breakpoints:

```tsx
// Before (multiple media queries)
<div className="text-sm md:text-base lg:text-lg xl:text-xl">

// After (fluid + selective overrides)
<div className="prose-fluid-body">
```

## Testing Responsive Behavior

### Browser DevTools

1. Open Chrome DevTools (F12)
2. Click device toggle (mobile icon)
3. Select different devices or custom dimensions
4. Watch text scale smoothly as you resize

### Real Devices

Test on:
- Mobile: iPhone SE (375px), iPhone 14 Pro (393px), Pixel 7 (412px)
- Tablet: iPad (650px), iPad Pro (1024px)
- Desktop: 1366px, 1920px, 2560px

### Clamp Calculator

Verify your clamp values at: https://www.w3schools.com/css/func_clamp.asp

## Examples

### Responsive Article Layout

```tsx
export function Article() {
  return (
    <article className="container">
      <header className="mb-fluid-lg">
        <h1 className="prose-fluid-h1 mb-fluid-sm">Article Title</h1>
        <p className="prose-fluid-small text-muted-foreground">Published today</p>
      </header>

      <section className="prose-fluid-body space-y-fluid-md">
        <p>Introductory paragraph with fluid font size...</p>
        <h2 className="prose-fluid-h2 mt-fluid-lg">Section Heading</h2>
        <p>Content paragraph...</p>
      </section>
    </article>
  );
}
```

### Responsive Grid

```tsx
export function ResponsiveGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-fluid-md">
      {/* Cards scale fluid typography automatically */}
      {items.map(item => (
        <div key={item.id} className="p-fluid-md border rounded">
          <h3 className="prose-fluid-h3 mb-fluid-sm">{item.title}</h3>
          <p className="prose-fluid-body">{item.description}</p>
        </div>
      ))}
    </div>
  );
}
```

## Resources

- [MDN: clamp() function](https://developer.mozilla.org/en-US/docs/Web/CSS/clamp)
- [Tailwind: Responsive Design](https://tailwindcss.com/docs/responsive-design)
- [Fluid Typography Techniques](https://www.smashingmagazine.com/2022/01/modern-fluid-typography-using-css-clamp/)
- [Device Breakpoints Reference](https://www.devicemetrics.io/)
